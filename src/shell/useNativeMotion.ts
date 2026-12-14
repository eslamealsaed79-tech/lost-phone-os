import { useLayoutEffect, useRef } from 'react';
import type { PointerEvent, RefObject } from 'react';
import type { AppId } from '../content';
import { Motion, project, reducedMotion, rest, rubberBand } from './motion';
import type { Pose } from './motion';

type Panel = 'none' | 'control' | 'notifications' | 'switcher' | 'search' | 'help';
type View = { current: AppId | null; panel: Panel; folder: string | null; page: number; pages: number; locked: boolean; pass: boolean; blocked: boolean; ar: boolean; recent: AppId[] };
type Actions = { panel: (panel: Exclude<Panel, 'none'>) => void; close: () => void; folder: () => void; page: (page: number) => void; pass: (pass: boolean) => void; home: () => void; back: () => void; open: (id: AppId) => void; dismiss: (id: AppId) => void };
type Kind = 'top' | 'panel' | 'home' | 'unlock' | 'page' | 'back' | 'folder' | 'card' | 'search';
type Drag = { id: number; x: number; y: number; lastX: number; lastY: number; time: number; start: number; vx: number; vy: number; width: number; height: number; kind: Kind; active: boolean; node?: HTMLElement; origin: Pose; panel?: Exclude<Panel, 'none'>; card?: AppId; dx: number; dy: number; view: View };

// Clones are visual exit surfaces only. They never participate in focus or app state.
function ghost(node: HTMLElement, screen: HTMLElement) {
  const clone = node.cloneNode(true) as HTMLElement;
  clone.removeAttribute('hidden'); clone.removeAttribute('id');
  if (clone.classList.contains('app-view')) {
    // Keep CSS styling, while selectors and AT still identify one live app.
    clone.hidden = true;
    for (const name of [...clone.classList]) if (name.startsWith('app-') && name !== 'app-view') clone.classList.remove(name);
  }
  clone.querySelectorAll('[id]').forEach(child => child.removeAttribute('id'));
  clone.setAttribute('aria-hidden', 'true'); clone.inert = true;
  clone.dataset.motionGhost = ''; clone.style.pointerEvents = 'none';
  clone.querySelectorAll('video,audio,iframe').forEach(child => child.remove());
  // Never duplicate a live form control's browser focus or native selection.
  clone.querySelectorAll('input,textarea').forEach(child => child.setAttribute('tabindex', '-1'));
  screen.append(clone); return clone;
}
function routeKey(node: HTMLElement | null) {
  if (!node) return '';
  return (node.dataset.motionRoute??'')+[...node.querySelectorAll<HTMLElement>('[data-app-back],.inline-back')]
    .filter(button => button.getClientRects().length)
    .map(button => `${button.dataset.appBack}:${button.textContent}:${button.parentElement?.className}`).join('|');
}

export function useNativeMotion(screenRef: RefObject<HTMLElement | null>, view: View, actions: Actions) {
  const latest = useRef({ view, actions });
  useLayoutEffect(() => { latest.current = { view, actions }; });
  const motion = useRef<Motion | null>(null);
  const drag = useRef<Drag | null>(null);
  const previous = useRef(view);
  const iconRects = useRef(new Map<AppId, DOMRect>());
  const folderTargets = useRef(new Map<AppId, DOMRect>());
  const lastLock = useRef<HTMLElement | null>(null);
  const folderRect = useRef<DOMRect | null>(null);
  const clickBlock = useRef<{ until: number; target: EventTarget | null } | null>(null);
  const drawFrame = useRef(0);
  const cleanups = useRef(new Set<() => void>());
  const appExits = useRef(new Map<AppId, { node: HTMLElement; remove: () => void }>());
  const backDirection = useRef(false);
  const press = useRef<HTMLElement | null>(null);

  function animate(node: HTMLElement | null | undefined, from: Pose, to = rest, done?: () => void) {
    if (node) motion.current?.to(node, to, { from, done });
  }
  function exit(node: HTMLElement, to: Pose, appId?: AppId) {
    const screen = screenRef.current; if (!screen || reducedMotion()) return;
    const clone = ghost(node, screen);
    // The clone starts exactly where an interrupted or interactive surface was.
    const from = motion.current?.read(node) ?? rest;
    const remove = () => { motion.current?.reset(clone); clone.remove(); cleanups.current.delete(remove); if(appId)appExits.current.delete(appId); };
    if(appId)appExits.current.set(appId,{node:clone,remove});
    cleanups.current.add(remove); animate(clone, from, to, remove);
  }
  function rememberIcon(id: AppId, source?: HTMLElement) {
    const screen = screenRef.current;
    const button = source ?? screen?.querySelector<HTMLElement>(`[data-launch-app="${id}"]:not([inert])`);
    const icon = button?.querySelector<HTMLElement>('.app-icon') ?? button;
    if (icon && icon.getClientRects().length) iconRects.current.set(id, icon.getBoundingClientRect());
    if(source?.closest('.folder-sheet')&&folderRect.current)folderTargets.current.set(id,folderRect.current);
  }
  function iconPose(id: AppId, app: HTMLElement, returningHome = false): Pose {
    const screen = screenRef.current!; const r = screen.getBoundingClientRect();
    const homeIcon = [...screen.querySelectorAll<HTMLElement>(`.home-screen [data-launch-app="${id}"]`)]
      .find(button => !button.closest('[inert]'))?.querySelector<HTMLElement>('.app-icon');
    const rect = homeIcon?.getClientRects().length ? homeIcon.getBoundingClientRect() : returningHome ? folderTargets.current.get(id)??iconRects.current.get(id) : iconRects.current.get(id);
    if (!rect) return { ...rest, y: r.height * .12, sx: .85, sy: .85 };
    return { ...rest, x: rect.left - r.left, y: rect.top - r.top, sx: rect.width / (app.offsetWidth || r.width), sy: rect.height / (app.offsetHeight || r.height) };
  }
  function prepareBack() { backDirection.current = true; }
  function abortGesture() {
    const screen=screenRef.current; const g=drag.current; drag.current=null;
    cancelAnimationFrame(drawFrame.current); drawFrame.current=0; clickBlock.current=null; releasePress();
    if(screen){delete screen.dataset.gesture;if(g&&screen.hasPointerCapture(g.id))screen.releasePointerCapture(g.id);}
    if(g?.node)motion.current?.reset(g.node);
  }

  useLayoutEffect(() => {
    const screen = screenRef.current!; const controller = new Motion(screen); motion.current = controller;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clear = () => {
      const openingPanel=drag.current?.active&&['top','search'].includes(drag.current.kind);
      abortGesture();
      if(openingPanel)latest.current.actions.close();
      controller.dispose(); cleanups.current.forEach(clean => clean()); cleanups.current.clear();
      screen.querySelectorAll<HTMLElement>('[data-press]').forEach(node => delete node.dataset.press);
    };
    const visibility = () => { if (document.hidden) clear(); };
    // A held pointer belongs to its starting geometry. Rotation, keyboard
    // resizing and fullscreen cannot carry that pointer into the next layout.
    let width=screen.clientWidth, height=screen.clientHeight;
    const sizeObserver=new ResizeObserver(()=>{
      if(width===screen.clientWidth&&height===screen.clientHeight)return;
      width=screen.clientWidth;height=screen.clientHeight;
      clear();iconRects.current.clear();folderTargets.current.clear();folderRect.current=null;
    });
    sizeObserver.observe(screen);
    window.addEventListener('blur', clear); document.addEventListener('visibilitychange', visibility); media.addEventListener('change', clear);
    // App-local Back actions also use the shell's directional transition.
    const click = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>('button,a');
      if (target?.matches('[data-app-back],.inline-back')) prepareBack();
    };
    screen.addEventListener('click', click, true);
    let route = routeKey(screen.querySelector('.app-view:not([hidden]) .app-content'));
    const observer = new MutationObserver(() => {
      const current = latest.current.view;
      const content = screen.querySelector<HTMLElement>(`.app-${current.current} .app-content`);
      const key = routeKey(content);
      if (key !== route && content && current.current === previous.current.current && !current.blocked && current.panel === 'none') {
        if (!drag.current?.active) animate(content, { ...rest, x: (backDirection.current ? -.22 : 1) * screen.clientWidth * (current.ar ? -1 : 1) });
        backDirection.current = false;
      }
      route = key;
    });
    observer.observe(screen.querySelector('.device-workspace')!, { childList: true, subtree: true, attributes:true, attributeFilter:['data-motion-route'] });
    return () => { observer.disconnect(); sizeObserver.disconnect(); screen.removeEventListener('click', click, true); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', visibility); media.removeEventListener('change', clear); cancelAnimationFrame(drawFrame.current); clear(); motion.current = null; };
  }, [screenRef]);

  useLayoutEffect(() => {
    const screen = screenRef.current!; const prev = previous.current; previous.current = view;
    const current = view.current && screen.querySelector<HTMLElement>(`.app-${view.current}`);
    const held=drag.current;
    // External navigation/calls cannot leave an old pointer in charge of a new view.
    // Mounting the panel requested by the held gesture is the sole internal exception.
    if(held&&(view.blocked||view.current!==held.view.current||view.folder!==held.view.folder||view.page!==held.view.page||view.locked!==held.view.locked||view.pass!==held.view.pass||(view.panel!==held.view.panel&&view.panel!==held.panel)))abortGesture();
    // Cache icon geometry before React hides Home, including apps opened by links/search.
    if (!view.current) screen.querySelectorAll<HTMLElement>('.home-screen [data-launch-app]').forEach(button=>{
      if(!button.closest('.home-page-grid[inert]'))rememberIcon(button.dataset.launchApp as AppId,button);
    });
    // Clear protected visual copies as soon as the device locks or a call takes over.
    if (view.locked&&!prev.locked || view.blocked&&!prev.blocked) { cleanups.current.forEach(clean => clean()); motion.current?.dispose(); }
    if(prev.locked&&!view.locked&&lastLock.current)exit(lastLock.current,{...rest,y:-screen.clientHeight});
    lastLock.current=screen.querySelector<HTMLElement>('.lock-screen:not([data-motion-ghost])');
    if (prev.current !== view.current && !view.locked) {
      const reversing=view.current&&appExits.current.get(view.current);
      const from=reversing?motion.current?.read(reversing.node):undefined;
      appExits.current.forEach(exit=>exit.remove());
      const old = prev.current && screen.querySelector<HTMLElement>(`.app-${prev.current}`);
      if (old) {
        exit(old, !view.current ? iconPose(prev.current!, old,true) : { ...rest, x: -screen.clientWidth * .25 },prev.current!);
        motion.current?.reset(old);
      }
      if (current) animate(current, from??iconPose(view.current!, current));
    }
    if (prev.page !== view.page) {
      const track = screen.querySelector<HTMLElement>('.home-page-track');
      if (track) {
        const pose = motion.current?.read(track) ?? rest;
        motion.current?.hold(track);
        motion.current?.draw(track, { ...pose, x: pose.x + (view.page - prev.page) * track.clientWidth * (view.ar ? -1 : 1) });
        motion.current?.to(track);
      }
    }
    if (prev.panel !== view.panel && view.panel !== 'none') {
      const overlay = screen.querySelector<HTMLElement>(`.${view.panel}-overlay`);
      const interactive = drag.current?.active && (drag.current.kind === 'top' || drag.current.kind === 'search' || drag.current.kind === 'home');
      if (!interactive) animate(overlay, { ...rest, y: view.panel === 'switcher' ? screen.clientHeight * .55 : -screen.clientHeight });
    }
    if (prev.folder !== view.folder && view.folder) {
      const sheet = screen.querySelector<HTMLElement>('.folder-sheet');
      if (sheet) { const r = sheet.getBoundingClientRect(), from = folderRect.current; animate(sheet, { ...rest, x: from ? from.left - r.left : 0, y: from ? from.top - r.top : 40, sx: .2, sy: .2 }); }
    }
    if (view.locked && prev.pass !== view.pass) {
      const lock = screen.querySelector<HTMLElement>('.lock-screen:not([data-motion-ghost])'); if (lock) motion.current?.reset(lock);
      animate(screen.querySelector<HTMLElement>(view.pass ? '.passcode' : '.lock-bottom'), { ...rest, y: view.pass ? screen.clientHeight * .4 : -70 });
    }
  });

  function closePanel() {
    const screen = screenRef.current!; const node = screen.querySelector<HTMLElement>('.overlay:not([data-motion-ghost])');
    if (node) { exit(node, { ...rest, y: latest.current.view.panel === 'switcher' ? screen.clientHeight : -screen.clientHeight }); motion.current?.reset(node); }
    latest.current.actions.close();
  }
  function closeFolder() {
    const screen = screenRef.current!;
    const node = screen.querySelector<HTMLElement>('.folder-scrim:not([data-motion-ghost])');
    const sheet = node?.querySelector<HTMLElement>('.folder-sheet');
    if (node && sheet && !reducedMotion()) {
      const rect=sheet.getBoundingClientRect(), source=folderRect.current;
      const clone=ghost(node,screen), copy=clone.querySelector<HTMLElement>('.folder-sheet')!;
      const remove=()=>{motion.current?.reset(clone);motion.current?.reset(copy);clone.remove();cleanups.current.delete(remove);};
      cleanups.current.add(remove);
      animate(copy,motion.current?.read(sheet)??rest,{...rest,x:source?source.left-rect.left:0,y:source?source.top-rect.top:30,sx:source?source.width/rect.width:.2,sy:source?source.height/rect.height:.2},remove);
      animate(clone,rest,{...rest,opacity:0});
      motion.current?.reset(sheet);
    }
    latest.current.actions.folder();
  }
  function dismissCard(node: HTMLElement, id: AppId, velocity: number) {
    const screen=screenRef.current!;
    if(!reducedMotion()){
      const pose=motion.current?.read(node)??rest, rect=node.getBoundingClientRect(), bounds=screen.getBoundingClientRect();
      const clone=ghost(node,screen);
      Object.assign(clone.style,{left:`${rect.left-bounds.left-pose.x}px`,top:`${rect.top-bounds.top-pose.y}px`,width:`${rect.width}px`,height:`${rect.height}px`});
      const remove=()=>{motion.current?.reset(clone);clone.remove();cleanups.current.delete(remove);};
      cleanups.current.add(remove);
      motion.current?.to(clone,{...rest,y:-screen.clientHeight,opacity:0},{from:pose,velocity:{y:velocity*1000},done:remove});
    }
    motion.current?.reset(node);latest.current.actions.dismiss(id);
  }
  function releasePress() { if (press.current) { delete press.current.dataset.press; press.current = null; } }
  function start(event: PointerEvent<HTMLElement>) {
    const { view: v } = latest.current; const screen = screenRef.current!;
    if (!event.isPrimary || event.button !== 0) { if (drag.current) cancel(); return; }
    clickBlock.current = null;
    const target = event.target as HTMLElement;
    if (target.closest('[data-motion-ghost]')) return;
    press.current = target.closest<HTMLElement>('button:not(:disabled),a[href]');
    if (press.current) press.current.dataset.press = '';
    if (v.blocked || target.closest('input,textarea,select,[contenteditable="true"],audio,video,[role="slider"]')) return;
    const r = screen.getBoundingClientRect(), x = event.clientX-r.left, y = event.clientY-r.top;
    // Read the actual controls so safe-area insets, browser bars and rotation
    // use the same coordinate space as the player's finger.
    const status=screen.querySelector('.status-bar')?.getBoundingClientRect();
    const navigation=screen.querySelector('.home-indicator')?.getBoundingClientRect();
    const content=screen.querySelector('.app-view:not([hidden]) .app-content')?.getBoundingClientRect();
    const topEnd=status?status.bottom-r.top+3:47;
    const homeStart=navigation?navigation.top-r.top-4:r.height-34;
    let kind: Kind | undefined; let node: HTMLElement | null = null;
    if (v.locked && !v.pass) { kind = 'unlock'; node = screen.querySelector('.lock-screen'); }
    else if (v.panel !== 'none') {
      const card = target.closest<HTMLElement>('.switcher-card');
      if (card) { kind = 'card'; node = card; }
      else if (target.closest('.cc-head') || (y < topEnd+43 && !target.closest('button,input'))) { kind = 'panel'; node = screen.querySelector('.overlay'); }
    } else if (v.folder) { if (target.closest('.folder-sheet h2') || target.classList.contains('folder-scrim')) { kind = 'folder'; node = screen.querySelector('.folder-sheet'); } }
    else if (y < topEnd) kind = 'top';
    else if (y > homeStart) { kind = 'home'; node = screen.querySelector(v.current ? `.app-${v.current}` : '.home-page-track'); }
    else if (v.current && (v.ar ? x > (content?content.right-r.left:r.width) - 18 : x < (content?content.left-r.left:0) + 18)) { kind = 'back'; node = screen.querySelector(`.app-${v.current} .app-content`); }
    else if (!v.current) { kind = 'page'; node = screen.querySelector('.home-page-track'); }
    if (!kind) return;
    drag.current = { id: event.pointerId, x, y, lastX: event.clientX, lastY: event.clientY, time: event.timeStamp, start: event.timeStamp, vx: 0, vy: 0, width: r.width, height: r.height, kind, active: false, node: node ?? undefined, origin: node ? motion.current?.read(node) ?? rest : rest, card: node?.dataset.appId as AppId, dx: 0, dy: 0, view: v };
  }
  function draw() {
    drawFrame.current = 0; const g = drag.current; if (!g?.active) return;
    const screen = screenRef.current!, { view: v } = latest.current;
    let node = g.node; let pose: Pose = { ...g.origin };
    if (g.kind === 'top' || g.kind === 'search') {
      node = screen.querySelector<HTMLElement>('.overlay:not([data-motion-ghost])') ?? undefined;
      pose.y = -g.height + Math.max(0, Math.min(g.height, g.dy));
    } else if (g.kind === 'panel') pose.y = Math.min(0, g.origin.y + g.dy);
    else if (g.kind === 'page') {
      const direction = v.ar ? -1 : 1, next = v.page + (g.dx * direction < 0 ? 1 : -1);
      pose.x = g.origin.x + (next < 0 || next >= v.pages ? rubberBand(g.dx, g.width) : g.dx);
    } else if (g.kind === 'back') pose.x = g.origin.x + (v.ar ? -1 : 1) * Math.max(0, g.dx * (v.ar ? -1 : 1));
    else if (g.kind === 'unlock') pose.y = g.origin.y + Math.min(0, g.dy) * .7;
    else if (g.kind === 'home') { const progress = Math.min(.6, Math.max(0, -g.dy/g.height)); pose = { ...g.origin, x: g.origin.x + g.dx * .35, y: g.origin.y + Math.min(0, g.dy) * .65, sx: g.origin.sx*(1-progress*.5), sy: g.origin.sy*(1-progress*.5) }; }
    else if (g.kind === 'card') { pose.y = g.origin.y + Math.min(0, g.dy); pose.opacity = Math.max(.3, g.origin.opacity+g.dy/g.height); }
    else if (g.kind === 'folder') { pose.y = g.origin.y + g.dy; const scale=Math.max(.8,1-Math.abs(g.dy)/g.height*.3);pose.sx=g.origin.sx*scale;pose.sy=g.origin.sy*scale; }
    if (node) { g.node = node; motion.current?.hold(node); motion.current?.draw(node, pose); }
  }
  function move(event: PointerEvent<HTMLElement>) {
    const g = drag.current; if (!g || g.id !== event.pointerId) return;
    const { actions: a } = latest.current;
    const dx = event.clientX-g.lastX, dy = event.clientY-g.lastY, dt = Math.max(1, event.timeStamp-g.time);
    // Recent samples determine fling direction; a reversal never inherits stale velocity.
    g.vx = dx/dt; g.vy = dy/dt; g.time = event.timeStamp; g.lastX=event.clientX; g.lastY=event.clientY;
    g.dx += dx; g.dy += dy;
    if (!g.active && Math.hypot(g.dx,g.dy)>8) {
      releasePress();
      if (g.kind === 'page' && Math.abs(g.dy) > Math.abs(g.dx)) {
        if (g.dy>0 && screenRef.current!.querySelector('.home-screen')!.scrollHeight <= g.height+1) g.kind='search';
        else { drag.current=null; return; }
      }
      if ((g.kind === 'top' && g.dy<=0) || (g.kind === 'card' && Math.abs(g.dx)>Math.abs(g.dy)) || (g.kind === 'back' && Math.abs(g.dy)>Math.abs(g.dx))) { drag.current=null; return; }
      g.active = true; screenRef.current!.dataset.gesture = g.kind;
      if (g.node) g.origin=motion.current?.hold(g.node) ?? rest;
      // Synthetic regression streams have no browser-owned pointer to capture.
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* real pointers still capture */ }
      if (g.kind === 'top' || g.kind === 'search') { g.panel = g.kind === 'search' ? 'search' : g.x > g.width*.7 ? 'control' : 'notifications'; a.panel(g.panel); }
      // A new drag owns the click sequence until pointerup/cancel, including very slow swipes.
      clickBlock.current = { until: Infinity, target: event.target };
    }
    if (g.active) { event.preventDefault(); if (!drawFrame.current) drawFrame.current=requestAnimationFrame(draw); }
  }
  function finish(event?: PointerEvent<HTMLElement>, cancelled = false) {
    releasePress(); const g=drag.current; if (!g || (event && event.pointerId!==g.id)) return;
    if (drawFrame.current) { cancelAnimationFrame(drawFrame.current); draw(); }
    drag.current=null; delete screenRef.current!.dataset.gesture;
    const screen=screenRef.current!;
    if (screen.hasPointerCapture(g.id)) screen.releasePointerCapture(g.id);
    if (!g.active) return;
    clickBlock.current = { until: performance.now()+500, target: event?.target ?? null };
    const { view: v, actions: a } = latest.current;
    // A stationary release after a hold has no fling velocity.
    const vx = event && event.timeStamp-g.time<90 ? g.vx : 0, vy = event && event.timeStamp-g.time<90 ? g.vy : 0;
    let committed=false;
    if (!cancelled) {
      if (g.kind==='top'||g.kind==='search') {
        if (project(g.dy,vy,g.height,.22)) committed=true; else { closePanel(); committed=true; }
      } else if (g.kind==='panel' && project(-g.dy,-vy,g.height,.22)) { closePanel(); committed=true; }
      else if (g.kind==='unlock' && project(-g.dy,-vy,g.height,.16)) { a.pass(true); committed=true; }
      else if (g.kind==='folder' && project(Math.abs(g.dy),Math.abs(vy),g.height,.18)) { closeFolder(); committed=true; }
      else if (g.kind==='card' && g.card && g.node && project(-g.dy,-vy,g.height,.16)) { dismissCard(g.node,g.card,vy); committed=true; }
      else if (g.kind==='page') {
        const direction = v.ar ? -1 : 1;
        if (project(Math.abs(g.dx),Math.sign(g.dx)*vx,g.width,.23)) { const next=Math.max(0,Math.min(v.pages-1,v.page+(g.dx*direction<0?1:-1))); if (next!==v.page) { a.page(next); committed=true; } }
      } else if (g.kind==='back' && project(g.dx*(v.ar?-1:1),vx*(v.ar?-1:1),g.width,.3)) { prepareBack(); a.back(); committed=true; }
      else if (g.kind==='home') {
        if (Math.abs(g.dx)>55 && Math.abs(g.dy)<40) { const i=v.recent.indexOf(v.current!); const next=v.recent[(i+(g.dx<0?1:-1)+v.recent.length)%v.recent.length]; if(next){a.open(next);committed=true;} }
        else if (project(-g.dy,-vy,g.height,.12)) { if ((event?.timeStamp ?? g.time)-g.start>420 && Math.abs(vy)<.5) a.panel('switcher'); else a.home(); committed=true; }
      }
    }
    if (cancelled && (g.kind==='top'||g.kind==='search')) { closePanel(); committed=true; }
    if (g.node && (!committed || ['top','search','home','unlock','back'].includes(g.kind))) {
      if (committed && ['back','unlock'].includes(g.kind)) motion.current?.reset(g.node);
      else motion.current?.to(g.node, rest, { velocity: { x: vx*1000, y: vy*1000 } });
    }
  }
  function cancel(event?: PointerEvent<HTMLElement>) { finish(event, true); }
  function captureClick(event: React.MouseEvent<HTMLElement>) {
    const block=clickBlock.current;
    if (block && event.detail!==0 && performance.now()<block.until) { event.preventDefault(); event.stopPropagation(); clickBlock.current=null; }
  }
  return { start, move, end: (event: PointerEvent<HTMLElement>)=>finish(event), cancel, captureClick, rememberIcon, prepareBack, closePanel, closeFolder,
    rememberFolder: (source: HTMLElement)=>{ folderRect.current=(source.querySelector('.app-folder')??source).getBoundingClientRect(); } };
}

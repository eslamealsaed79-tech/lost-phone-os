import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Motion, project, rest, rubberBand } from './motion';

let now: number;
let frames: Map<number, FrameRequestCallback>;
let nextId: number;
let reduce: boolean;
let screen: HTMLElement;
let motion: Motion;
beforeEach(() => {
  now = 0; frames = new Map(); nextId = 1; reduce = false;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { const id = nextId++; frames.set(id, callback); return id; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal('matchMedia', () => ({ matches: reduce }));
  screen = document.createElement('main'); document.body.append(screen); motion = new Motion(screen);
});
afterEach(() => { motion.dispose(); screen.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const node = () => { const element = document.createElement('section'); screen.append(element); return element; };
function step(ms = 16) { now += ms; const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback(now)); }
function settle() { for (let i = 0; frames.size && i < 250; i++) step(); expect(frames.size).toBe(0); }

it('uses recent velocity to accept a short fling and reject a reversing long swipe', () => {
  expect(project(20, .8, 390)).toBe(true);
  expect(project(160, -.8, 390)).toBe(false);
  expect(project(-100, -.8, 390)).toBe(false);
  expect(project(100, 1, 0)).toBe(false);
  expect(rubberBand(100, 390)).toBeGreaterThan(0);
  expect(rubberBand(100, 390)).toBeLessThan(100);
  expect(rubberBand(-100, 390)).toBe(-rubberBand(100, 390));
  expect(rubberBand(10, 0)).toBe(0);
});

it('starts at the supplied icon pose and releases presentation styles at rest', () => {
  const app = node(), done = vi.fn(); const from = { ...rest, x: 32, y: 180, sx: .15, sy: .07 };
  motion.to(app, rest, { from, done });
  expect(motion.read(app)).toEqual(from); expect(screen.dataset.motionCount).toBe('1');
  step(); expect(motion.read(app).y).toBeLessThan(from.y); expect(motion.read(app).sy).toBeGreaterThan(from.sy);
  settle(); expect(motion.read(app)).toEqual(rest); expect(app.style.transform).toBe('');
  expect(app.style.willChange).toBe(''); expect(screen.dataset.motionCount).toBe('0'); expect(done).toHaveBeenCalledOnce();
});

it('retargets from the exact current pose and velocity without invoking a cancelled completion', () => {
  const uninterrupted = node(), interrupted = node(), cancelled = vi.fn(), done = vi.fn();
  const from = { ...rest, x: 250, sx: .3 };
  motion.to(uninterrupted, rest, { from }); motion.to(interrupted, rest, { from, done: cancelled });
  step(); step(); step(); const current = motion.read(interrupted);
  motion.to(interrupted, rest, { from: { ...rest, x: -500 }, done });
  expect(motion.read(interrupted)).toEqual(current);
  for (let i = 0; i < 5; i++) { step(); expect(motion.read(interrupted)).toEqual(motion.read(uninterrupted)); }
  settle(); expect(cancelled).not.toHaveBeenCalled(); expect(done).toHaveBeenCalledOnce();
});

it('retains momentum across a hold and resume, with explicit velocity taking precedence', () => {
  const baseline = node(), resumed = node(), overridden = node(); const from = { ...rest, x: 200 };
  for (const element of [baseline, resumed, overridden]) motion.to(element, rest, { from });
  step(); step(); motion.hold(resumed); motion.hold(overridden);
  motion.to(resumed); motion.to(overridden, rest, { velocity: { x: 0 } });
  step(); expect(motion.read(resumed)).toEqual(motion.read(baseline));
  expect(motion.read(overridden).x).toBeGreaterThan(motion.read(baseline).x);
  settle();
});

it('settles to an exact non-rest destination and snapshots targets against caller mutation', () => {
  const surface = node(); const target = { ...rest, x: 200, y: -90, sx: .8, sy: .8, opacity: .6 }; const expected = { ...target };
  motion.to(surface, target); target.x = -500; settle();
  expect(motion.read(surface)).toEqual(expected); expect(surface.style.opacity).toBe('0.6');
  expect(surface.style.willChange).toBe('');
  motion.reset(surface); expect(motion.read(surface)).toEqual(rest); expect(surface.style.transform).toBe('');
});

it('honors reduced motion synchronously while keeping the requested final destination', () => {
  reduce = true; const surface = node(), done = vi.fn(); const target = { ...rest, y: -844 };
  motion.to(surface, target, { from: { ...rest, y: -100 }, done });
  expect(motion.read(surface)).toEqual(target); expect(frames.size).toBe(0); expect(done).toHaveBeenCalledOnce();
  expect(surface.style.willChange).toBe('');
  motion.to(surface); expect(surface.style.transform).toBe(''); expect(motion.read(surface)).toEqual(rest);
});

it('supports rapid reversals without leaving frames or obsolete callbacks behind', () => {
  const surface = node(), obsolete = vi.fn(), done = vi.fn();
  for (let i = 0; i < 12; i++) { motion.to(surface, { ...rest, x: i % 2 ? -300 : 300 }, { done: obsolete }); step(); }
  motion.to(surface, rest, { done }); settle();
  expect(obsolete).not.toHaveBeenCalled(); expect(done).toHaveBeenCalledOnce(); expect(motion.read(surface)).toEqual(rest);
  expect(screen.dataset.motionCount).toBe('0');
});

it('cancels detached surfaces and disposes active and held frames without completing navigation', () => {
  const removed = node(), held = node(), active = node(), done = vi.fn();
  for (const element of [removed, held, active]) motion.to(element, rest, { from: { ...rest, y: 300 }, done });
  motion.hold(held); removed.remove(); step(); expect(motion.read(removed)).toEqual(rest);
  motion.dispose(); expect(frames.size).toBe(0); expect(screen.dataset.motionCount).toBe('0');
  for (const element of [removed, held, active]) { expect(element.style.transform).toBe(''); expect(element.style.willChange).toBe(''); }
  expect(done).not.toHaveBeenCalled();
});

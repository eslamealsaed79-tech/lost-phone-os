import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoContent } from '../../content';
import { enhanceDemoContent } from '../../content/phase-1-5-fixture';
import { useDevice } from '../../core/device';
import { deviceEvents } from '../../core/events';
import type { DeviceEvent } from '../../core/events';
import SocialApp from './Social';
import { availableStories, postAccessible, profileCounts, socialPosts, socialProfiles } from './model';
import { changeSocialPost, deleteSocialComment, markStoryDisplayed, socialDm, toggleSocialFollow } from './actions';

let root: Root;
let host: HTMLDivElement;
let actions: DeviceEvent[];
let unsubscribe: () => void;
let observers: { callback: IntersectionObserverCallback; targets: Element[]; active: boolean }[];
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear();
  useDevice.getState().reset();
  useDevice.getState().loadPackage(enhanceDemoContent(demoContent));
  useDevice.getState().setSetting('language', 'en');
  useDevice.getState().openApp('social');
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  observers = [];
  vi.stubGlobal('IntersectionObserver', class {
    record: typeof observers[number];
    constructor(callback: IntersectionObserverCallback) { this.record = { callback, targets: [], active: true }; observers.push(this.record); }
    observe(target: Element) { this.record.targets.push(target); }
    unobserve() {}
    disconnect() { this.record.active = false; }
  });
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  actions = []; unsubscribe = deviceEvents.subscribe(event => actions.push(event));
});
afterEach(async () => { await act(async () => root.unmount()); unsubscribe(); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const mount = () => act(async () => root.render(<SocialApp language="en"/>));
const click = (target: HTMLElement) => act(async () => target.click());
const label = (value: string) => host.querySelector<HTMLButtonElement>(`button[aria-label="${value}"]`)!;
const emitVisible = async (target: Element) => {
  const observer = observers.find(item => item.active && item.targets.includes(target))!;
  await act(async () => observer.callback([{ target, isIntersecting: true, intersectionRatio: .9 } as IntersectionObserverEntry], {} as IntersectionObserver));
};

describe('Midan privacy and independent content', () => {
  it('isolates owner archive, private posts, private stories and protected search results', () => {
    const content = structuredClone(useDevice.getState().content);
    const owner = content.socialProfiles!.find(item => item.id === content.owner.id)!;
    owner.followingIds = owner.followingIds.filter(id => id !== 'omar');
    const omar = content.socialPosts.find(post => post.authorId === 'omar')!;
    expect(postAccessible(content, omar)).toBe(false);
    expect(socialPosts(content, { query: 'final_final' })).toEqual([]);
    expect(socialPosts(content).some(post => post.archived)).toBe(false);
    expect(socialPosts(content, { mode: 'archive' }).map(post => post.id)).toEqual(['post-9']);
    content.socialPosts.push({ ...omar, id: 'private-archive', archived: true });
    expect(socialPosts(content, { mode: 'archive' }).map(post => post.id)).toEqual(['post-9']);
    content.socialStories!.push({ ...content.socialStories![0], id: 'private-story', authorId: 'omar' });
    expect(availableStories(content, content.system.startedAt).some(story => story.id === 'private-story')).toBe(false);
  });

  it('expires live stories but preserves explicitly authored profile highlights', () => {
    const content = useDevice.getState().content;
    expect(availableStories(content, '2025-04-18T10:00:00Z')).toHaveLength(0);
    expect(availableStories(content, '2025-04-18T10:00:00Z', true).map(story => story.id)).toEqual(['story-maya-1']);
    expect(availableStories(content, '2025-04-01T10:00:00Z', true)).toEqual([]);
  });

  it('derives follow counts, persists public follows and never grants private follow access', () => {
    const content = useDevice.getState().content;
    const sara = socialProfiles(content).find(item => item.id === 'sara')!;
    const original = profileCounts(content, sara).followers;
    expect(toggleSocialFollow('sara')).toBe(true);
    expect(profileCounts(useDevice.getState().content, sara).followers).toBe(original - 1);
    expect(toggleSocialFollow('sara')).toBe(true);
    expect(profileCounts(useDevice.getState().content, sara).followers).toBe(original);
    expect(toggleSocialFollow('omar')).toBe(false);
    expect(socialDm(useDevice.getState().content, 'laila')).toBe('dm-laila');
    expect(socialDm(useDevice.getState().content, 'sara')).toBeUndefined();
  });
});

describe('Midan committed actions and actual visibility', () => {
  it('denies stale-route and hidden-tab story callbacks without changing viewed state', () => {
    expect(markStoryDisplayed('story-laila-1')).toBe(false);
    useDevice.getState().setAppValue('social', 'story', 'story-laila-1');
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    expect(markStoryDisplayed('story-laila-1')).toBe(false);
    expect(useDevice.getState().content.socialStories!.find(story => story.id === 'story-laila-1')?.viewed).not.toBe(true);
    expect(actions.filter(event => event.type === 'STORY_VIEWED')).toHaveLength(0);
  });

  it('toggles likes once, adds/deletes only owner comments, and restores the owner archive', () => {
    const initial = useDevice.getState().content.socialPosts.find(post => post.id === 'post-1')!.likes;
    expect(changeSocialPost('post-1', 'LIKE')).toBe(true);
    expect(useDevice.getState().content.socialPosts.find(post => post.id === 'post-1')!.likes).toBe(initial + 1);
    expect(changeSocialPost('post-1', 'LIKE')).toBe(true);
    expect(useDevice.getState().content.socialPosts.find(post => post.id === 'post-1')!.likes).toBe(initial);
    expect(changeSocialPost('post-1', 'COMMENT', 'A private local comment')).toBe(true);
    const comment = useDevice.getState().content.socialPosts.find(post => post.id === 'post-1')!.comments.at(-1)!;
    expect(deleteSocialComment('post-1', 'c2')).toBe(false);
    expect(deleteSocialComment('post-1', comment.id)).toBe(true);
    expect(changeSocialPost('post-1', 'ARCHIVE')).toBe(false);
    expect(changeSocialPost('post-9', 'RESTORE')).toBe(true);
    expect(socialPosts(useDevice.getState().content).some(post => post.id === 'post-9')).toBe(true);
    expect(JSON.stringify(useDevice.getState().journal)).not.toContain('A private local comment');
  });

  it('records an independent story only after actual decoded display and once per foreground entry', async () => {
    useDevice.getState().setAppValue('social', 'story', 'story-laila-1');
    await mount();
    expect(actions.filter(event => event.type === 'STORY_VIEWED')).toHaveLength(0);
    await act(async () => host.querySelector('.midan-story-media img')!.dispatchEvent(new Event('load')));
    expect(actions.filter(event => event.type === 'STORY_VIEWED')).toHaveLength(1);
    expect(useDevice.getState().content.socialStories!.find(item => item.id === 'story-laila-1')!.viewed).toBe(true);
    await click(label('Pause story'));
    expect(actions.filter(event => event.type === 'STORY_VIEWED')).toHaveLength(1);
    await act(async () => useDevice.getState().openApp('notes'));
    await act(async () => useDevice.getState().openApp('social'));
    expect(actions.filter(event => event.type === 'STORY_VIEWED')).toHaveLength(2);
  });

  it('does not report failed, locked, hidden or expired story media as viewed', async () => {
    useDevice.getState().setAppValue('social', 'story', 'story-laila-1');
    await mount();
    await act(async () => host.querySelector('.midan-story-media img')!.dispatchEvent(new Event('error')));
    expect(host.textContent).toContain('This image could not be opened');
    expect(actions.filter(event => event.type === 'STORY_VIEWED')).toHaveLength(0);
    await click([...host.querySelectorAll('button')].find(button => button.textContent === 'Retry')!);
    await act(async () => useDevice.getState().lock());
    await act(async () => host.querySelector('.midan-story-media img')!.dispatchEvent(new Event('load')));
    expect(markStoryDisplayed('story-laila-1')).toBe(false);
    expect(actions.filter(event => event.type === 'STORY_VIEWED')).toHaveLength(0);
    await act(async () => useDevice.getState().unlock(useDevice.getState().settings.fictionalPasscode!));
    expect(actions.filter(event => event.type === 'STORY_VIEWED')).toHaveLength(1);
    await act(async () => useDevice.getState().setNow('2025-04-18T10:00:00Z'));
    expect(host.textContent).toContain('This story is no longer available');
    expect(markStoryDisplayed('story-laila-1')).toBe(false);
  });

  it('emits feed visibility after intersection, dedupes the same view, and stops while suspended', async () => {
    await mount();
    const post = host.querySelector('[data-social-post]')!;
    expect(actions.filter(event => event.type === 'SOCIAL_POST_VIEWED')).toHaveLength(0);
    await emitVisible(post); await emitVisible(post);
    expect(actions.filter(event => event.type === 'SOCIAL_POST_VIEWED')).toHaveLength(1);
    await act(async () => useDevice.getState().openApp('notes'));
    expect(observers.filter(item => item.active)).toHaveLength(0);
  });

  it('opens and sends in an independent Midan channel without opening SMS', async () => {
    useDevice.getState().setAppValue('social', 'section', 'inbox');
    await mount();
    expect(host.querySelectorAll('.midan-inbox-row')).toHaveLength(2);
    await click(host.querySelector<HTMLElement>('.midan-inbox-row')!);
    expect(useDevice.getState().current).toBe('social');
    expect(useDevice.getState().appState.social?.dm).toBe('dm-laila');
    expect(host.querySelector('[aria-label="Message text"]')).not.toBeNull();
    const textarea = host.querySelector<HTMLTextAreaElement>('textarea')!;
    await act(async () => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(textarea, 'سلام يا ليلى'); textarea.dispatchEvent(new Event('input', { bubbles: true })); });
    await click(label('Send message'));
    const message = useDevice.getState().content.messages.at(-1)!;
    expect(message.conversationId).toBe('dm-laila');
    expect(message.text).toBe('سلام يا ليلى');
    expect(useDevice.getState().current).toBe('social');
    expect(useDevice.getState().appState.messages?.selected).not.toBe('dm-laila');
  });
});

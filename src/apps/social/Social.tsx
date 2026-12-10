import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Bookmark, Check, Clock3, Heart, LockKeyhole, MessageCircle, MoreHorizontal, Pause, Play, Search, Send, UserPlus, Users, X } from 'lucide-react';
import type { SocialPost } from '../../content';
import { useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { deviceEvents } from '../../core/events';
import { mediaUrl, registerMediaElement } from '../../core/media';
import Messages from '../messages/Messages';
import { availableStories, postAccessible, profileCounts, profileAccessible, socialPosts, socialProfiles } from './model';
import { changeSocialPost, deleteSocialComment, markStoryDisplayed, socialDm, toggleSocialFollow } from './actions';
import './social.css';

type Language = 'en' | 'ar';
type Props = { language?: Language };
const t = (lang: Language, en: string, ar: string) => lang === 'ar' ? ar : en;
const normalize = (text: string) => text.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').toLocaleLowerCase();
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
const dateLabel = (iso: string, lang: Language, zone: string) => new Date(iso).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', timeZone: zone });
const safeMedia = (src?: string) => { try { return src ? mediaUrl(src) : undefined; } catch { return undefined; } };
function usePageVisible() {
  const [visible, setVisible] = useState(document.visibilityState !== 'hidden');
  useEffect(() => { const update = () => setVisible(document.visibilityState !== 'hidden'); document.addEventListener('visibilitychange', update); return () => document.removeEventListener('visibilitychange', update); }, []);
  return visible;
}

function SearchText({ text, query = '' }: { text: string; query?: string }) {
  const needle = normalize(query.trim());
  if (!needle) return <>{text}</>;
  // Keep original Arabic diacritics in the displayed text while matching normalized letters.
  const positions: { start: number; end: number }[] = [];
  let normalized = '', offset = 0;
  for (const character of text) {
    const part = normalize(character);
    for (let index = 0; index < part.length; index++) positions.push({ start: offset, end: offset + character.length });
    normalized += part; offset += character.length;
  }
  const pieces: React.ReactNode[] = [];
  let from = 0, next = normalized.indexOf(needle);
  while (next >= 0) {
    const start = positions[next].start, end = positions[next + needle.length - 1].end;
    pieces.push(text.slice(from, start), <mark key={start}>{text.slice(start, end)}</mark>);
    from = end;
    next = normalized.indexOf(needle, next + needle.length);
  }
  pieces.push(text.slice(from));
  return <>{pieces}</>;
}

function SocialImage({ src, alt, className, language, onDisplayed }: { src: string; alt: string; className?: string; language: Language; onDisplayed?: () => void }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const url = safeMedia(src);
  if (!url || failed) return <div className="midan-media-error" role="status"><p>{t(language, 'This image could not be opened.', 'تعذر فتح الصورة.')}</p><button onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>{t(language, 'Retry', 'حاول تاني')}</button></div>;
  return <img key={`${src}:${attempt}`} className={className} src={url} alt={alt} loading="lazy" onLoad={onDisplayed} onError={() => setFailed(true)}/>;
}

function Avatar({ name, tint, src, size = '' }: { name: string; tint: string; src?: string; size?: string }) {
  return <span className={`midan-avatar ${size}`} style={{ backgroundColor: tint }}>{safeMedia(src) ? <img src={safeMedia(src)} alt=""/> : initials(name)}</span>;
}

function StoryViewer({ storyId, language, close, move }: { storyId: string; language: Language; close: () => void; move: (delta: number) => void }) {
  const content = useDevice(s => s.content);
  const now = useDevice(s => s.now);
  const foreground = useDevice(s => s.current === 'social' && !s.locked);
  const pageVisible = usePageVisible();
  const story = content.socialStories?.find(item => item.id === storyId);
  const profile = story && socialProfiles(content).find(item => item.id === story.authorId);
  const video = useRef<HTMLVideoElement>(null);
  const displayed = useRef(false);
  const [loaded, setLoaded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [failed, setFailed] = useState(false);
  const anchor = useRef<number | null>(null);
  const nextRef = useRef(move);
  useEffect(() => { nextRef.current = move; }, [move]);
  const storyDuration = story?.durationSeconds ?? 1;
  const storyMediaKind = story?.mediaKind;
  const storyCaption = story?.caption ?? '';
  const storyAvailable = !!story && availableStories(content, now, true).some(item => item.id === story.id);
  useEffect(() => {
    const visible = foreground && pageVisible;
    if (!visible) { displayed.current = false; anchor.current = null; }
    if (visible && loaded && storyAvailable && !displayed.current) {
      displayed.current = markStoryDisplayed(storyId);
    }
  }, [foreground, pageVisible, loaded, storyAvailable, storyId]);
  useEffect(() => {
    if (!foreground || !pageVisible || !loaded || paused || !storyAvailable || storyMediaKind === 'video') { anchor.current = null; return; }
    const current = Date.parse(now);
    if (anchor.current === null) { anchor.current = current - elapsed * 1000; return; }
    const seconds = Math.max(0, (current - anchor.current) / 1000);
    setElapsed(seconds);
    if (seconds >= storyDuration) { anchor.current = null; nextRef.current(1); }
  }, [now, foreground, pageVisible, loaded, paused, storyAvailable, storyId, storyMediaKind, storyDuration, elapsed]);
  useEffect(() => {
    const element = video.current;
    if (!element || storyMediaKind !== 'video' || !foreground || !pageVisible) { element?.pause(); return; }
    const cleanup = registerMediaElement(element, { id: `story:${storyId}`, title: storyCaption, kind: 'video' });
    return () => { element.pause(); cleanup(); };
  }, [storyId, storyMediaKind, storyCaption, foreground, pageVisible]);
  if (!story || !profile || !profileAccessible(content, profile.id)
      || !availableStories(content, now, true).some(item => item.id === story.id)) {
    return <section className="midan-empty"><p>{t(language, 'This story is no longer available.', 'القصة دي مش متاحة دلوقتي.')}</p><button className="midan-button inline-back" onClick={close}>{t(language, 'Back to Midan', 'العودة لميدان')}</button></section>;
  }
  const markViewed = () => setLoaded(true);
  let src: string | undefined;
  try { src = mediaUrl(story.mediaSrc); } catch { src = undefined; }
  return <section className="midan-story-view" aria-label={t(language, `${profile.name}'s story`, `قصة ${profile.name}`)}>
    <div className="midan-story-progress" role="progressbar" aria-label={t(language, 'Story progress', 'تقدم القصة')} aria-valuemin={0} aria-valuemax={story.durationSeconds} aria-valuenow={Math.min(story.durationSeconds, Math.round(elapsed))}><i style={{ width: `${Math.min(100, elapsed / story.durationSeconds * 100)}%` }}/></div>
    <header><button aria-label={t(language, 'Previous story', 'القصة السابقة')} onClick={() => move(-1)}><ArrowLeft/></button><Avatar name={profile.name} tint="#64777b" size="small"/><b>{profile.name}</b><time>{dateLabel(story.createdAt, language, content.system.timezone)}</time><button className="midan-story-close inline-back" aria-label={t(language, 'Close story', 'إغلاق القصة')} onClick={close}><X/></button></header>
    <div className="midan-story-media">{!src || failed ? <div className="midan-media-error" role="status"><p>{t(language, 'Story media is unavailable.', 'وسائط القصة غير متاحة.')}</p><button onClick={() => { setFailed(false); video.current?.load(); }}>{t(language, 'Retry', 'حاول تاني')}</button></div> : story.mediaKind === 'video' ? <video ref={video} src={src} controls playsInline preload="metadata" aria-label={t(language, 'Story video', 'فيديو القصة')} onLoadedData={markViewed} onPlaying={markViewed} onError={() => setFailed(true)} onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)} onEnded={() => move(1)}/> : <SocialImage key={story.id} src={story.mediaSrc} alt={story.caption} language={language} onDisplayed={markViewed}/>}</div>
    <div className="midan-story-caption"><p dir="auto">{story.caption}</p><small>{story.highlight ? t(language, 'Saved highlight', 'قصة مميزة محفوظة') : t(language, 'Temporary story', 'قصة مؤقتة')}</small></div>
    <footer className="midan-story-controls">{story.mediaKind === 'photo' && <button aria-pressed={paused} aria-label={t(language, paused ? 'Resume story' : 'Pause story', paused ? 'متابعة القصة' : 'إيقاف القصة')} onClick={() => setPaused(value => !value)}>{paused ? <Play size={20}/> : <Pause size={20}/>}</button>}<button aria-label={t(language, 'Next story', 'القصة التالية')} onClick={() => move(1)}><Play size={20}/></button></footer>
  </section>;
}

function PostCard({ post, language, onProfile, onComment, onMessage, compact = false, highlight = '' }: { post: SocialPost; language: Language; onProfile: () => void; onComment: () => void; onMessage: () => void; compact?: boolean; highlight?: string }) {
  const content = useDevice(s => s.content);
  const now = useDevice(s => s.now);
  const [menu, setMenu] = useState(false);
  const profile = socialProfiles(content).find(item => item.id === post.authorId);
  const photo = post.imageSrc ? content.photos.find(item => item.src === post.imageSrc || item.id === post.imageSrc || item.assetId === post.imageSrc) : undefined;
  const storyMedia = post.imageSrc && !photo ? post.imageSrc : photo?.src;
  const canArchive = post.authorId === content.owner.id;
  const tags = post.taggedIds?.map(tag => socialProfiles(content).find(item => item.id === tag)?.name).filter(Boolean) ?? [];
  const tagsLine = tags.length ? tags.join(', ') : '';
  const bookmarked = !!post.saved;
  return <article className="midan-post" data-social-post={post.id}>
    <header className="midan-post-head"><button className="midan-author" onClick={onProfile} aria-label={t(language, `Open ${post.authorName}'s profile`, `فتح صفحة ${post.authorName}`)}><Avatar name={post.authorName} tint={post.avatarColor} src={profile?.contactId ? content.contacts.find(item => item.id === profile.contactId)?.avatar : undefined}/><span><b>{post.authorName}</b><small>{post.authorHandle}</small></span></button><time dateTime={post.createdAt}>{dateLabel(post.createdAt, language, content.system.timezone)}</time>{canArchive && <button className="midan-icon-button" aria-label={t(language, 'Post options', 'خيارات المنشور')} onClick={() => setMenu(value => !value)}><MoreHorizontal/></button>}</header>
    {menu && <div className="midan-post-menu"><button onClick={() => { changeSocialPost(post.id, post.archived ? 'RESTORE' : 'ARCHIVE'); setMenu(false); }}>{post.archived ? t(language, 'Restore post', 'استرجاع المنشور') : t(language, 'Move to archive', 'نقل للأرشيف')}</button></div>}
    <p className="midan-caption" dir="auto"><SearchText text={post.caption} query={highlight}/></p>
    {tags.length > 0 && <p className="midan-tags"><Users size={14}/><span>{t(language, 'With', 'مع')} {tagsLine}</span></p>}
    {storyMedia && <SocialImage className={`midan-post-image ${compact ? 'compact' : ''}`} src={storyMedia} alt={post.caption} language={language}/>}
    {!post.archived && <div className="midan-actions"><button aria-label={t(language, 'Like post', 'إعجاب بالمنشور')} aria-pressed={!!post.liked} className={post.liked ? 'liked' : ''} onClick={() => changeSocialPost(post.id, 'LIKE')}><Heart fill={post.liked ? 'currentColor' : 'none'}/><span>{post.likes}</span></button><button aria-label={t(language, 'View comments', 'عرض التعليقات')} onClick={onComment}><MessageCircle/><span>{post.comments.length}</span></button><button aria-label={t(language, bookmarked ? 'Remove saved post' : 'Save post', bookmarked ? 'إزالة المنشور المحفوظ' : 'حفظ المنشور')} aria-pressed={bookmarked} onClick={() => changeSocialPost(post.id, 'SAVE')}><Bookmark fill={bookmarked ? 'currentColor' : 'none'}/></button>{!!socialDm(content, post.authorId) && <button aria-label={t(language, 'Message author', 'مراسلة صاحب المنشور')} onClick={onMessage}><Send/></button>}</div>}
    {post.comments.slice(-2).map(comment => <p className="midan-comment-preview" key={comment.id} dir="auto"><b>{comment.authorName}</b> {comment.text}</p>)}
    {!post.archived && <button className="midan-view-comments" onClick={onComment}>{post.comments.length ? t(language, `View all ${post.comments.length} comments`, `عرض كل التعليقات (${post.comments.length})`) : t(language, 'Start a conversation', 'ابدأ نقاشاً')}</button>}
    <small className="midan-quiet-time"><Clock3 size={12}/>{new Date(post.createdAt).toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: content.system.timezone })} · {Date.parse(post.createdAt) <= Date.parse(now) ? t(language, 'Midan', 'ميدان') : ''}</small>
  </article>;
}

export default function SocialApp({ language = 'en' }: Props) {
  const content = useDevice(s => s.content);
  const now = useDevice(s => s.now);
  const foreground = useDevice(s => s.current === 'social' && !s.locked);
  const [query, setQuery] = useAppState('social', 'query', '');
  const [section, setSection] = useAppState('social', 'section', 'feed');
  const [profileId, setProfileId] = useAppState<string | null>('social', 'profile', null);
  const [storyId, setStoryId] = useAppState<string | null>('social', 'story', null);
  const [selectedPostId, setSelectedPostId] = useAppState<string | null>('social', 'comments', null);
  const [dm, setDm] = useAppState<string | null>('social', 'dm', null);
  const [commentDraft, setCommentDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const profile = socialProfiles(content).find(item => item.id === profileId);
  const owner = socialProfiles(content).find(item => item.id === content.owner.id);
  const stories = availableStories(content, now);
  const liveStories = stories.filter(item => Date.parse(item.expiresAt) > Date.parse(now));
  const profileStories = availableStories(content, now, true).filter(item => item.authorId === profileId);
  const commentsPost = content.socialPosts.find(item => item.id === selectedPostId && postAccessible(content, item, section === 'archive'));
  const conversation = content.conversations.find(item => item.id === dm && item.channel === 'midan');
  const inboxThreads = content.conversations.filter(item => item.channel === 'midan');
  const setMode = (value: string) => { setSection(value); setProfileId(null); setStoryId(null); setSelectedPostId(null); setQuery(''); };
  const openProfile = (value: string) => { setProfileId(value); setStoryId(null); setSelectedPostId(null); setQuery(''); };
  const openPostComments = (value: string) => { setSelectedPostId(value); setCommentDraft(''); };
  const sendDm = (value: string) => { const threadId = socialDm(content, value); if (!threadId) return; setMode('inbox'); setDm(threadId); };
  const displayedPosts = useMemo(() => socialPosts(content, { profileId, mode: section, query }), [content, profileId, section, query]);
  const displayedPostIds = displayedPosts.map(post => post.id).join('|');
  useEffect(() => {
    const node = listRef.current;
    if (!node || !foreground || section !== 'feed') return;
    const seen = new Set<string>();
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= .6 && document.visibilityState !== 'hidden') {
        const postId = (entry.target as HTMLElement).dataset.socialPost;
        if (postId && !seen.has(postId)) { seen.add(postId); deviceEvents.emit({ type: 'SOCIAL_POST_VIEWED', resourceId: postId, at: useDevice.getState().now }); }
      }
    }), { root: node.closest('.app-content'), threshold: .6 });
    node.querySelectorAll<HTMLElement>('[data-social-post]').forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, [foreground, section, profileId, displayedPostIds]);

  if (section === 'inbox' || section === 'messages') {
    if (dm && conversation) return <div className="midan-dm"><button className="midan-back inline-back" onClick={() => setDm(null)}><ArrowLeft size={18}/>{t(language, 'Midan inbox', 'رسائل ميدان')}</button><Messages channel="midan"/></div>;
    return <div className="midan-inbox"><header className="midan-subhead"><button className="midan-back inline-back" onClick={() => setMode('feed')}><ArrowLeft size={18}/>{t(language, 'Midan', 'ميدان')}</button><h2>{t(language, 'Messages', 'الرسائل')}</h2></header><p className="midan-intro">{t(language, 'Messages from people you know.', 'رسائلك مع الناس القريبة منك.')}</p>{inboxThreads.map(thread => {
      const people = socialProfiles(content).filter(person => thread.participantIds.includes(person.contactId ?? person.id) && person.id !== content.owner.id);
      const latest = content.messages.filter(message => message.conversationId === thread.id).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
      const title = thread.title ?? (people.map(person => person.name).join(', ') || t(language, 'Midan chat', 'محادثة ميدان'));
      return <button className="midan-inbox-row" key={thread.id} onClick={() => setDm(thread.id)}><Avatar name={title} tint="#df8375"/><span><b>{title}</b><small dir="auto">{latest?.deletedAt ? t(language, 'Message deleted', 'تم حذف الرسالة') : latest?.textAr ?? latest?.text ?? t(language, 'Shared media', 'وسائط مشتركة')}</small></span><time>{latest && dateLabel(latest.createdAt, language, content.system.timezone)}</time>{!!thread.unreadCount && <i>{thread.unreadCount}</i>}</button>;
    })}{!inboxThreads.length && <p className="midan-empty">{t(language, 'No Midan conversations yet.', 'مفيش محادثات في ميدان لسه.')}</p>}</div>;
  }
  if (storyId) {
    const sequence = profileId ? profileStories : liveStories;
    const index = Math.max(0, sequence.findIndex(item => item.id === storyId));
    return <StoryViewer key={storyId} storyId={storyId} language={language} close={() => setStoryId(null)} move={offset => {
      const next = sequence[index + offset];
      if (next) setStoryId(next.id); else setStoryId(null);
    }}/>;
  }
  if (selectedPostId && commentsPost) return <section className="midan-comments-page"><button className="midan-back inline-back" onClick={() => setSelectedPostId(null)}><ArrowLeft size={18}/>{t(language, 'Back to posts', 'العودة للمنشورات')}</button><PostCard post={commentsPost} language={language} onProfile={() => openProfile(commentsPost.authorId)} onComment={() => {}} onMessage={() => sendDm(commentsPost.authorId)}/><div className="midan-comments-list"><h2>{t(language, 'Comments', 'التعليقات')} · {commentsPost.comments.length}</h2>{commentsPost.comments.map(comment => <article className="midan-comment" key={comment.id}><Avatar name={comment.authorName} tint="#829196" size="small"/><div><b>{comment.authorName}</b><p dir="auto">{comment.text}</p></div>{comment.authorName === content.owner.displayName && <button aria-label={t(language, 'Delete your comment', 'حذف تعليقك')} onClick={() => deleteSocialComment(commentsPost.id, comment.id)}><X size={18}/></button>}</article>)}{!commentsPost.comments.length && <p className="midan-empty">{t(language, 'No replies yet. Add the first one.', 'لسه مفيش ردود. اكتب أول تعليق.')}</p>}<form className="midan-comment-form" onSubmit={event => { event.preventDefault(); if (!changeSocialPost(commentsPost.id, 'COMMENT', commentDraft)) return; setCommentDraft(''); }}><Avatar name={content.owner.displayName} tint="#417985" size="small"/><input aria-label={t(language, 'Write a comment', 'اكتب تعليقاً')} maxLength={2000} value={commentDraft} onChange={event => setCommentDraft(event.target.value)} placeholder={t(language, 'Add a comment…', 'اكتب تعليقاً…')}/><button disabled={!commentDraft.trim()} aria-label={t(language, 'Post comment', 'نشر التعليق')}><Check/></button></form></div></section>;
  if (profile) {
    const accessible = profileAccessible(content, profile.id);
    const counts = profileCounts(content, profile);
    const following = !!owner?.followingIds.includes(profile.id);
    const dmAvailable = !!socialDm(content, profile.id);
    const items = socialPosts(content, { profileId, mode: section === 'tagged' ? 'tagged' : 'profile' });
    return <section className="midan-profile-view"><header className="midan-subhead"><button className="midan-back inline-back" onClick={() => setMode('feed')}><ArrowLeft size={18}/>{t(language, 'Midan', 'ميدان')}</button><div><b>{profile.name}</b><small>{profile.handle}</small></div><button className="midan-icon-button" aria-label={t(language, 'Profile options', 'خيارات الصفحة')} onClick={() => setSection(section === 'tagged' ? 'profile' : 'tagged')}><MoreHorizontal/></button></header><div className="midan-profile-hero"><Avatar name={profile.name} tint="#617c7c" size="large" src={profile.contactId ? content.contacts.find(item => item.id === profile.contactId)?.avatar : undefined}/><div className="midan-profile-numbers"><span><b>{counts.posts}</b><small>{t(language, 'posts', 'منشور')}</small></span><span><b>{counts.followers}</b><small>{t(language, 'followers', 'متابعون')}</small></span><span><b>{counts.following}</b><small>{t(language, 'following', 'يتابع')}</small></span></div><p dir="auto">{profile.bio || t(language, 'No profile bio.', 'لا توجد نبذة.')}</p><small>{profile.handle}</small></div><div className="midan-profile-actions">{profile.id !== content.owner.id && <button className="midan-button" disabled={!!profile.private} aria-pressed={following} onClick={() => toggleSocialFollow(profile.id)}><UserPlus size={17}/>{following ? t(language, 'Following', 'تتابعه') : profile.private ? t(language, 'Private profile', 'حساب خاص') : t(language, 'Follow', 'متابعة')}</button>}{profile.private && !following && <span className="midan-private-note"><LockKeyhole size={16}/>{t(language, 'Private profile', 'حساب خاص')}</span>}{dmAvailable && profile.id !== content.owner.id && <button className="midan-button secondary" onClick={() => sendDm(profile.id)}><Send size={16}/>{t(language, 'Message', 'رسالة')}</button>}</div>{profileStories.length > 0 && <div className="midan-highlights"><b>{t(language, 'Highlights', 'قصص مميزة')}</b>{profileStories.map(story => <button key={story.id} onClick={() => setStoryId(story.id)}><span>{story.mediaKind === 'video' ? <Play size={21}/> : <Clock3 size={21}/>}</span><small>{story.caption.slice(0, 22)}</small></button>)}</div>}{accessible ? <><nav className="midan-profile-tabs" aria-label={t(language, 'Profile posts', 'منشورات الحساب')}><button className={section !== 'tagged' ? 'active' : ''} onClick={() => setSection('profile')}>{t(language, 'Posts', 'المنشورات')}</button><button className={section === 'tagged' ? 'active' : ''} onClick={() => setSection('tagged')}>{t(language, 'Tagged', 'الإشارات')}</button>{profile.id === content.owner.id && <button onClick={() => setMode('archive')}>{t(language, 'Archive', 'الأرشيف')}</button>}</nav>{items.map(post => <PostCard key={post.id} post={post} compact language={language} onProfile={() => openProfile(post.authorId)} onComment={() => openPostComments(post.id)} onMessage={() => sendDm(post.authorId)}/>)}</> : <div className="midan-private-state"><LockKeyhole size={30}/><b>{t(language, 'This account is private', 'الحساب ده خاص')}</b><p>{t(language, 'Posts and tagged photos are visible only after an accepted follow.', 'المنشورات والصور المشار إليها تظهر بعد قبول المتابعة.')}</p></div>}</section>;
  }

  const ownerPosts = section === 'archive' ? socialPosts(content, { mode: 'archive', query }) : displayedPosts;
  const profiles = socialProfiles(content);
  const searchMatches = normalize(query) ? profiles.filter(item => normalize(`${item.name} ${item.handle} ${item.bio}`).includes(normalize(query)) && profileAccessible(content, item.id)) : [];
  const storyAuthors = profiles.filter(person => liveStories.some(story => story.authorId === person.id));
  return <div className="midan-view">
    <header className="midan-appbar"><div className="midan-wordmark"><span aria-hidden="true">م</span><b>Midan</b><small>مساحة الناس القريبين</small></div><button className="midan-icon-button" aria-label={t(language, 'Open messages', 'فتح الرسائل')} onClick={() => setMode('inbox')}><Send size={20}/>{inboxThreads.some(item => !!item.unreadCount) && <i className="midan-unread-dot"/>}</button></header>
    <nav className="midan-tabs" aria-label={t(language, 'Midan sections', 'أقسام ميدان')}>
      {(['feed', 'search', 'saved', 'inbox', 'profile'] as const).map(key => <button key={key} className={section === key ? 'active' : ''} aria-current={section === key ? 'page' : undefined} onClick={() => key === 'profile' ? openProfile(content.owner.id) : setMode(key)}>{key === 'feed' ? t(language, 'For you', 'لك') : key === 'search' ? t(language, 'Explore', 'استكشاف') : key === 'saved' ? t(language, 'Saved', 'المحفوظات') : key === 'inbox' ? t(language, 'Inbox', 'الرسائل') : t(language, 'Profile', 'صفحتي')}</button>)}
    </nav>
    {(section === 'feed' || section === 'search') && <><label className="midan-search"><Search size={17}/><input aria-label={t(language, 'Search people and posts', 'بحث عن أشخاص ومنشورات')} placeholder={t(language, 'Search people or posts', 'ابحث عن شخص أو منشور')} value={query} onChange={event => setQuery(event.target.value)}/>{query && <button type="button" aria-label={t(language, 'Clear search', 'مسح البحث')} onClick={() => setQuery('')}><X size={16}/></button>}</label>{storyAuthors.length > 0 ? <section className="midan-story-strip" aria-label={t(language, 'Stories', 'القصص')}>{storyAuthors.map(person => { const story = liveStories.find(item => item.authorId === person.id)!; return <button key={person.id} className={`midan-story-chip ${story.viewed ? 'viewed' : ''}`} onClick={() => { setProfileId(null); setStoryId(story.id); }}><Avatar name={person.name} tint="#cf746c" size="story"/><small>{person.id === content.owner.id ? t(language, 'Your story', 'قصتك') : person.name.split(' ')[0]}</small></button>; })}</section> : <p className="midan-stories-empty">{t(language, 'No active stories. Highlights remain on profiles.', 'لا توجد قصص حالية. القصص المميزة محفوظة في الصفحات.')}</p>}{searchMatches.length > 0 && <section className="midan-people-results"><h2>{t(language, 'People', 'أشخاص')}</h2>{searchMatches.map(person => <button className="midan-inbox-row" key={person.id} onClick={() => openProfile(person.id)}><Avatar name={person.name} tint="#657b7b"/><span><b>{person.name}</b><small>{person.handle}</small></span>{person.private && <LockKeyhole size={16}/>}</button>)}</section>}</>}
    {section === 'saved' && <header className="midan-section-head"><Bookmark size={19}/><h2>{t(language, 'Saved posts', 'المنشورات المحفوظة')}</h2></header>}
    {section === 'archive' && <header className="midan-section-head"><button className="midan-back inline-back" onClick={() => openProfile(content.owner.id)}><ArrowLeft size={18}/>{t(language, 'Profile', 'صفحتي')}</button><h2>{t(language, 'Archive', 'الأرشيف')}</h2></header>}
    {section === 'feed' || section === 'search' || section === 'saved' || section === 'archive' ? <div className="midan-post-list" ref={listRef}>{ownerPosts.map(post => <PostCard key={post.id} post={post} language={language} highlight={query} onProfile={() => openProfile(post.authorId)} onComment={() => openPostComments(post.id)} onMessage={() => sendDm(post.authorId)}/>)}{!ownerPosts.length && <div className="midan-empty"><p>{section === 'saved' ? t(language, 'Nothing saved yet. Save a post to keep it here.', 'مفيش منشورات محفوظة لسه.') : section === 'archive' ? t(language, 'Your archive is empty.', 'الأرشيف فاضي.') : query ? t(language, 'No public posts or profiles match.', 'لا توجد منشورات عامة أو حسابات مطابقة.') : t(language, 'Nothing has been shared yet.', 'مفيش منشورات لسه.')}</p></div>}</div> : section === 'profile' ? <button className="midan-inbox-row" onClick={() => openProfile(content.owner.id)}><Avatar name={content.owner.displayName} tint="#417985"/><span><b>{content.owner.displayName}</b><small>{t(language, 'View your profile, tagged posts and archive', 'عرض صفحتك والمنشورات المشار إليك فيها')}</small></span></button> : null}
    {selectedPostId && <button className="midan-scrim" aria-label={t(language, 'Close comments', 'إغلاق التعليقات')} onClick={() => setSelectedPostId(null)}/>}
  </div>;
}

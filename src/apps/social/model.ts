import type { DeviceContentPackage, SocialPost } from '../../content';
import { normalizeSearch } from '../../core/communications';

export type SocialProfile = NonNullable<DeviceContentPackage['socialProfiles']>[number];
export type SocialStory = NonNullable<DeviceContentPackage['socialStories']>[number];

/** Legacy packages have a feed, but never acquire invented stories or DM channels. */
export function socialProfiles(content: DeviceContentPackage): SocialProfile[] {
  if (content.socialProfiles) return content.socialProfiles;
  const profiles = new Map<string, SocialProfile>();
  for (const post of content.socialPosts) if (!profiles.has(post.authorId)) profiles.set(post.authorId, {
    id: post.authorId, contactId: content.contacts.some(contact => contact.id === post.authorId) ? post.authorId : undefined,
    name: post.authorName, handle: post.authorHandle, bio: '', followingIds: [],
  });
  if (!profiles.has(content.owner.id)) profiles.set(content.owner.id, {
    id: content.owner.id, name: content.owner.displayName, handle: '@maya', bio: '', followingIds: [],
  });
  return [...profiles.values()];
}

export function profileAccessible(content: DeviceContentPackage, id: string): boolean {
  const profiles = socialProfiles(content);
  const profile = profiles.find(item => item.id === id);
  if (!profile) return false;
  return id === content.owner.id || !profile.private || !!profiles.find(item => item.id === content.owner.id)?.followingIds.includes(id);
}

export function postAccessible(content: DeviceContentPackage, post: SocialPost, archive = false): boolean {
  if (post.archived) return archive && post.authorId === content.owner.id;
  if (archive || !profileAccessible(content, post.authorId)) return false;
  return post.visibility !== 'private' || post.authorId === content.owner.id
    || !!socialProfiles(content).find(profile => profile.id === content.owner.id)?.followingIds.includes(post.authorId);
}

export function socialPosts(content: DeviceContentPackage, options: { profileId?: string | null; mode?: string; query?: string } = {}): SocialPost[] {
  const query = normalizeSearch(options.query ?? '');
  return content.socialPosts.filter(post => postAccessible(content, post, options.mode === 'archive')
    && (!options.profileId || (options.mode === 'tagged' ? post.taggedIds?.includes(options.profileId) : post.authorId === options.profileId))
    && (options.mode !== 'saved' || post.saved)
    && normalizeSearch(`${post.authorName} ${post.authorHandle} ${post.caption}`).includes(query))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

/** Highlights are available on profiles, never used to revive an expired live story. */
export function availableStories(content: DeviceContentPackage, now: string, highlights = false): SocialStory[] {
  const time = Date.parse(now);
  return (content.socialStories ?? []).filter(story => profileAccessible(content, story.authorId)
    && Date.parse(story.createdAt) <= time && (Date.parse(story.expiresAt) > time || (highlights && story.highlight)))
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
}

export function profileCounts(content: DeviceContentPackage, profile: SocialProfile) {
  const profiles = socialProfiles(content);
  const ids = new Set(profiles.map(item => item.id));
  return {
    followers: profiles.filter(item => item.followingIds.includes(profile.id)).length,
    following: new Set(profile.followingIds.filter(id => ids.has(id))).size,
    posts: socialPosts(content, { profileId: profile.id }).length,
  };
}

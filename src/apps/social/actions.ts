import { runtimeTransaction, useDevice } from '../../core/device';
import type { DeviceContentPackage } from '../../content';
import { availableStories, postAccessible, socialProfiles } from './model';

type Action = 'LIKE' | 'SAVE' | 'COMMENT' | 'ARCHIVE' | 'RESTORE';
export function changeSocialPost(id: string, action: Action, text = ''): boolean {
  const s = useDevice.getState();
  if (s.current !== 'social' || s.locked || document.visibilityState === 'hidden') return false;
  return runtimeTransaction({ kind: `SOCIAL_${action}`, sessionId: s.sessionId,
    events: [{ type: 'RUNTIME_ACTION', action: `SOCIAL_${action}`, resourceId: id, at: s.now }],
    update(draft) {
      const post = draft.content.socialPosts.find(item => item.id === id);
      if (!post || !postAccessible(draft.content, post, action === 'RESTORE')) return false;
      if (action === 'ARCHIVE' || action === 'RESTORE') {
        if (post.authorId !== draft.content.owner.id) return false;
        post.archived = action === 'ARCHIVE';
      } else if (action === 'LIKE') { post.likes = Math.max(0, post.likes + (post.liked ? -1 : 1)); post.liked = !post.liked; }
      else if (action === 'SAVE') post.saved = !post.saved;
      else {
        const value = text.trim();
        if (!value || value.length > 2000) return false;
        post.comments.push({ id: crypto.randomUUID(), authorName: draft.content.owner.displayName, text: value });
      }
    },
  });
}

export function deleteSocialComment(postId: string, commentId: string): boolean {
  const s = useDevice.getState();
  if (s.current !== 'social' || s.locked) return false;
  return runtimeTransaction({ kind: 'SOCIAL_DELETE_COMMENT', sessionId: s.sessionId,
    events: [{ type: 'RUNTIME_ACTION', action: 'SOCIAL_DELETE_COMMENT', resourceId: commentId, at: s.now }],
    update(draft) {
      const post = draft.content.socialPosts.find(item => item.id === postId);
      const comment = post?.comments.find(item => item.id === commentId);
      // Legacy comments have display names only; deletion is deliberately restricted to newly authored owner-name comments.
      if (!post || !postAccessible(draft.content, post) || comment?.authorName !== draft.content.owner.displayName) return false;
      post.comments = post.comments.filter(item => item.id !== commentId);
    },
  });
}

export function toggleSocialFollow(profileId: string): boolean {
  const s = useDevice.getState();
  if (s.current !== 'social' || s.locked) return false;
  return runtimeTransaction({ kind: 'SOCIAL_FOLLOW', sessionId: s.sessionId,
    events: [{ type: 'RUNTIME_ACTION', action: 'SOCIAL_FOLLOW', resourceId: profileId, at: s.now }],
    update(draft) {
      const profiles = socialProfiles(draft.content);
      const profile = profiles.find(item => item.id === profileId);
      const owner = profiles.find(item => item.id === draft.content.owner.id);
      // Private relationships are authored approvals. A Follow click cannot grant access.
      if (!profile || !owner || profile.id === owner.id || profile.private) return false;
      owner.followingIds = owner.followingIds.includes(profileId) ? owner.followingIds.filter(id => id !== profileId) : [...owner.followingIds, profileId];
      draft.content.socialProfiles = profiles;
    },
  });
}

export function markStoryDisplayed(id: string): boolean {
  const s = useDevice.getState();
  if (s.current !== 'social' || s.locked || document.visibilityState === 'hidden' || s.appState.social?.story !== id) return false;
  return runtimeTransaction({ kind: 'STORY_DISPLAYED', sessionId: s.sessionId,
    events: [{ type: 'STORY_VIEWED', resourceId: id, at: s.now }],
    update(draft) {
      if (!availableStories(draft.content, draft.now, true).some(story => story.id === id)) return false;
      const story = draft.content.socialStories?.find(item => item.id === id);
      if (!story) return false;
      story.viewed = true;
    },
  });
}

export function socialDm(content: DeviceContentPackage, profileId: string): string | undefined {
  const profile = socialProfiles(content).find(item => item.id === profileId);
  if (!profile?.contactId) return;
  return content.conversations.find(thread => thread.channel === 'midan' && thread.participantIds.includes(profile.contactId!)
    && thread.participantIds.includes(content.owner.id) && thread.participantIds.length === 2)?.id;
}


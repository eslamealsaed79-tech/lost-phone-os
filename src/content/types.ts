/**
 * Data contracts for a fictional device. The shell and apps consume a
 * ContentPackage, so a second phone can be loaded without changing UI code.
 */

export type AppId =
  | 'messages' | 'photos' | 'notes' | 'files' | 'phone' | 'contacts'
  | 'mail' | 'browser' | 'social' | 'maps' | 'voice-memos' | 'calendar'
  | 'clock' | 'calculator' | 'settings';

export interface LocalizedText {
  en: string;
  ar?: string;
}

export interface PhoneOwner {
  id: string;
  displayName: string;
  displayNameAr: string;
  initials: string;
  phoneNumber: string;
  email: string;
  city: string;
  avatar?: string;
}

export interface AppearanceConfig {
  wallpaper: string;
  accent: string;
  defaultMode: 'light' | 'dark' | 'system';
  lockScreenWallpaper?: string;
}

export interface DeviceSettings {
  language: 'en' | 'ar';
  brightness: number;
  volume: number;
  wifi: boolean;
  bluetooth: boolean;
  airplaneMode: boolean;
  doNotDisturb: boolean;
  rotationLock: boolean;
  flashlight: boolean;
  virtualBattery: number;
  fictionalPasscode?: string;
}

export interface AppDefinition {
  id: AppId;
  label: LocalizedText;
  shortLabel?: LocalizedText;
  icon: string;
  tint: string;
  badge?: number;
  hidden?: boolean;
}

export interface HomeScreenItem {
  type: 'app' | 'folder' | 'widget';
  appId?: AppId;
  folderId?: string;
  title?: LocalizedText;
  widgetKind?: 'calendar' | 'weather' | 'clock';
}

export interface HomeScreenPage {
  id: string;
  items: HomeScreenItem[];
}

export interface HomeScreenFolder {
  id: string;
  title: LocalizedText;
  appIds: AppId[];
}

export interface Contact {
  id: string;
  name: string;
  nameAr: string;
  relationship: 'family' | 'friend' | 'university' | 'work' | 'service';
  phone: string;
  email?: string;
  avatarColor: string;
  initials: string;
  favorite?: boolean;
  online?: boolean;
  note?: string;
  avatar?: string;
  nickname?: string;
}

export type MessageStatus = 'queued' | 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface MessageAttachment {
  id: string;
  kind: 'image' | 'audio' | 'document' | 'video' | 'link' | 'location' | 'story';
  name: string;
  src?: string;
  sizeLabel?: string;
  durationSeconds?: number;
  fileId?: string;
  photoId?: string;
  pageId?: string;
  placeId?: string;
  storyId?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text?: string;
  textAr?: string;
  createdAt: string;
  status: MessageStatus;
  replyToId?: string;
  reactions?: string[];
  attachments?: MessageAttachment[];
  deletedAt?: string;
  editedAt?: string;
  forwardedFromId?: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  title?: string;
  titleAr?: string;
  messageIds: string[];
  muted?: boolean;
  pinned?: boolean;
  unreadCount?: number;
  typing?: boolean;
  predefinedReplies?: string[];
  channel?: 'messages' | 'midan';
}

export interface PhotoAsset {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  capturedAt: string;
  location?: string;
  albumIds: string[];
  favorite?: boolean;
  deleted?: boolean;
  width: number;
  height: number;
  kind?: 'photo' | 'video';
  posterSrc?: string;
  durationSeconds?: number;
  placeId?: string;
  category?: 'camera' | 'screenshot' | 'inspiration';
  assetId?: string;
}

export interface PhotoAlbum {
  id: string;
  title: string;
  titleAr?: string;
  photoIds: string[];
  kind: 'album' | 'favorites' | 'recently-deleted';
}

export interface ChecklistItem {
  id: string;
  label: string;
  complete: boolean;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  folderId?: string;
  pinned?: boolean;
  locked?: boolean;
  lockedPasscode?: string;
  checklist?: ChecklistItem[];
  deletedAt?: string;
  attachments?: { id: string; name: string; fileId?: string; photoId?: string }[];
}

export interface NoteFolder {
  id: string;
  name: string;
  nameAr?: string;
}

export interface FileEntry {
  id: string;
  name: string;
  kind: 'folder' | 'pdf' | 'document' | 'image' | 'text' | 'audio' | 'video';
  parentId?: string;
  sizeLabel?: string;
  modifiedAt: string;
  preview?: string;
  src?: string;
  locked?: boolean;
  lockedPasscode?: string;
  previewPages?: string[];
}

export interface EmailAttachment {
  id: string;
  name: string;
  kind: 'pdf' | 'image' | 'document';
  sizeLabel: string;
  src?: string;
}

export interface EmailMessage {
  id: string;
  threadId: string;
  senderName: string;
  senderEmail: string;
  recipientName: string;
  recipientEmail: string;
  subject: string;
  body: string;
  sentAt: string;
  folder: 'inbox' | 'sent' | 'drafts' | 'archive' | 'trash';
  unread?: boolean;
  attachments?: EmailAttachment[];
}

export interface BrowserPage {
  id: string;
  url: string;
  title: string;
  host: string;
  summary: string;
  body: string;
  accent: string;
  layout?: 'transit' | 'cafe' | 'campus' | 'news' | 'shop' | 'forum';
  sections?: { title: string; body: string; rows?: string[] }[];
  links?: { label: string; pageId?: string; fileId?: string; placeId?: string }[];
}

export interface BrowserBookmark {
  id: string;
  pageId: string;
  title: string;
}

export interface BrowserHistoryEntry {
  id: string;
  pageId: string;
  visitedAt: string;
}

export interface SocialPost {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  avatarColor: string;
  caption: string;
  createdAt: string;
  imageSrc?: string;
  likes: number;
  liked?: boolean;
  saved?: boolean;
  comments: { id: string; authorName: string; text: string }[];
  taggedIds?: string[];
  archived?: boolean;
  visibility?: 'public' | 'private';
}

export interface MapPlace {
  id: string;
  name: string;
  category: string;
  address: string;
  x: number;
  y: number;
  favorite?: boolean;
}

export interface VoiceMemo {
  id: string;
  title: string;
  createdAt: string;
  durationSeconds: number;
  waveform: number[];
  src?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  location?: string;
  startsAt: string;
  endsAt: string;
  calendar: 'personal' | 'university' | 'work';
  color: string;
  notes?: string;
  placeId?: string;
  reminderMinutes?: number;
  status?: 'scheduled' | 'cancelled';
  previousStartsAt?: string;
  allDay?: boolean;
}

export interface CallRecord {
  id: string;
  contactId: string;
  direction: 'incoming' | 'outgoing' | 'missed';
  startedAt: string;
  durationSeconds: number;
  outcome?: string;
}

export interface NotificationRecord {
  id: string;
  appId: AppId;
  title: string;
  body: string;
  createdAt: string;
  read?: boolean;
  conversationId?: string;
  resourceId?: string;
}

export interface DeviceContentPackage {
  schemaVersion: 1;
  id: string;
  name: string;
  owner: PhoneOwner;
  system: {
    startedAt: string;
    locale: 'en-EG' | 'ar-EG';
    timezone: string;
  };
  appearance: AppearanceConfig;
  settings: DeviceSettings;
  apps: AppDefinition[];
  homeScreen: { pages: HomeScreenPage[]; dock: AppId[]; folders?: HomeScreenFolder[] };
  contacts: Contact[];
  conversations: Conversation[];
  messages: Message[];
  photos: PhotoAsset[];
  albums: PhotoAlbum[];
  notes: Note[];
  noteFolders: NoteFolder[];
  files: FileEntry[];
  emails: EmailMessage[];
  browserPages: BrowserPage[];
  browserBookmarks: BrowserBookmark[];
  browserHistory: BrowserHistoryEntry[];
  socialPosts: SocialPost[];
  mapPlaces: MapPlace[];
  voiceMemos: VoiceMemo[];
  calendarEvents: CalendarEvent[];
  callHistory: CallRecord[];
  notifications: NotificationRecord[];
  socialProfiles?: { id: string; contactId?: string; name: string; handle: string; bio: string; followingIds: string[]; private?: boolean }[];
  socialStories?: { id: string; authorId: string; mediaSrc: string; mediaKind: 'photo' | 'video'; caption: string; createdAt: string; expiresAt: string; durationSeconds: number; viewed?: boolean; highlight?: boolean }[];
  mapRoutes?: { id: string; fromPlaceId: string; toPlaceId: string; mode: 'walk' | 'shuttle'; durationMinutes: number; distanceKm: number; points: { x: number; y: number }[] }[];
  mapVisits?: { id: string; placeId: string; arrivedAt: string; departedAt: string }[];
  pendingAssets?: { id: string; kind: 'image' | 'audio' | 'video'; status: 'blocked' | 'requested'; expectedFile: string; reason: string }[];
}

export interface ContentValidationResult {
  valid: boolean;
  errors: string[];
}

const duplicateIds = (values: { id: string }[], label: string, errors: string[]) => {
  const seen = new Set<string>();
  values.forEach((value) => {
    if (seen.has(value.id)) errors.push(`${label} contains duplicate id: ${value.id}`);
    seen.add(value.id);
  });
};

const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);

function validTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 40) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?(?:Z|[+-](\d{2}):(\d{2}))$/.exec(value);
  if (!match || !Number.isFinite(Date.parse(value))) return false;
  const [, year, month, day, hour, minute, second, offsetHour, offsetMinute] = match;
  const days = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
  return Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= days
    && Number(hour) < 24 && Number(minute) < 60 && Number(second ?? 0) < 60 && Number(offsetHour ?? 0) < 24 && Number(offsetMinute ?? 0) < 60;
}

function localAsset(value: unknown): boolean {
  if (typeof value !== 'string' || !value || value.length > 2048) return false;
  let path: string;
  try { path = decodeURIComponent(value); } catch { return false; }
  return !/^[a-z][a-z\d+.-]*:|^\/|\\/i.test(path) && ![...path].some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)
    && !path.split(/[/?#]/).some(part => part === '.' || part === '..');
}

/** Optional Phase 1.5 data is validated as unknown before any view can consume it. */
function validatePhase15Extensions(content: DeviceContentPackage, errors: string[], runtime: boolean): void {
  const text = (value: unknown, label: string, max = 30000, required = true): value is string => {
    if (value === undefined && !required) return true;
    if (typeof value !== 'string' || value.length > max || required && !value.trim()) { errors.push(`${label} must be text of at most ${max} characters`); return false; }
    return true;
  };
  const boolean = (value: unknown, label: string) => { if (value !== undefined && typeof value !== 'boolean') errors.push(`${label} must be boolean`); };
  const color = (value: unknown, label: string) => { if (typeof value !== 'string' || !/^(?:#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8}|[a-z]{1,20})$/i.test(value)) errors.push(`${label} must be a color`); };
  const body = (value: unknown, label: string, max = 30000) => {
    if (typeof value !== 'string') errors.push(`${label} must be text`); else text(value, label, max, false);
  };
  const number = (value: unknown, label: string, min: number, max: number, integer = false) => {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || integer && !Number.isInteger(value)) errors.push(`${label} must be ${integer ? 'an integer' : 'a number'} between ${min} and ${max}`);
  };
  const list = (value: unknown, label: string, max = 5000): unknown[] => {
    if (value === undefined) return [];
    if (!Array.isArray(value) || value.length > max) { errors.push(`${label} must be an array of at most ${max} entries`); return []; }
    return value;
  };
  const records = (value: unknown, label: string, max = 5000, identified = true): Record<string, unknown>[] => {
    const values = list(value, label, max);
    const result: Record<string, unknown>[] = [];
    const seen = new Set<string>();
    for (const item of values) {
      if (!isRecord(item)) { errors.push(`${label} must contain records`); continue; }
      if (identified && !text(item.id, `${label} id`, 256)) continue;
      if (identified && typeof item.id === 'string') {
        if (seen.has(item.id)) errors.push(`${label} contains duplicate id: ${item.id}`);
        seen.add(item.id);
      }
      result.push(item);
    }
    return result;
  };
  const asset = (value: unknown, label: string, required = false) => { if ((required || value !== undefined) && !localAsset(value)) errors.push(`${label} must use a local relative asset path`); };
  const date = (value: unknown, label: string) => { if (!validTimestamp(value)) errors.push(`${label} must be a valid timestamp with timezone`); };
  const past = (value: unknown, label: string) => { date(value, label); if (!runtime && typeof value === 'string' && Date.parse(value) > Date.parse(content.system.startedAt)) errors.push(`${label} occurs after the initial device clock`); };
  const ref = (value: unknown, label: string, ids: ReadonlySet<string>, required = false) => {
    if (value === undefined && !required) return;
    if (typeof value !== 'string' || !ids.has(value)) errors.push(`${label} references missing resource: ${typeof value === 'string' ? value.slice(0, 256) : typeof value}`);
  };
  const refs = (value: unknown, label: string, ids: ReadonlySet<string>, required = false) => {
    if (value === undefined && required) errors.push(`${label} must be an array of ids`);
    const values = list(value, label); const seen = new Set<string>();
    for (const item of values) {
      ref(item, label, ids, true);
      if (typeof item === 'string') { if (seen.has(item)) errors.push(`${label} contains duplicate reference: ${item}`); seen.add(item); }
    }
  };
  const contacts = new Set([content.owner.id, ...content.contacts.map(item => item.id)]);
  const files = new Set(content.files.map(item => item.id));
  const photos = new Set(content.photos.map(item => item.id));
  const places = new Set(content.mapPlaces.map(item => item.id));
  const pages = new Set(content.browserPages.map(item => item.id));
  const messages = new Set(content.messages.map(item => item.id));
  const profiles = records(content.socialProfiles, 'socialProfiles');
  const profileIds = new Set(profiles.flatMap(item => typeof item.id === 'string' ? [item.id] : []));
  const socialIds = profileIds.size ? profileIds : contacts;
  const handles = new Set<string>();
  for (const profile of profiles) {
    text(profile.name, `Profile ${profile.id} name`, 200); body(profile.bio, `Profile ${profile.id} bio`, 10000);
    if (text(profile.handle, `Profile ${profile.id} handle`, 100)) {
      const handle = profile.handle.toLowerCase(); if (handles.has(handle)) errors.push(`socialProfiles contains duplicate handle: ${handle}`); handles.add(handle);
    }
    ref(profile.contactId, `Profile ${profile.id} contact`, contacts); refs(profile.followingIds, `Profile ${profile.id} following`, profileIds, true); boolean(profile.private, `Profile ${profile.id} private`);
  }
  const stories = records(content.socialStories, 'socialStories');
  const storyIds = new Set(stories.flatMap(item => typeof item.id === 'string' ? [item.id] : []));
  for (const story of stories) {
    ref(story.authorId, `Story ${story.id} author`, socialIds, true); asset(story.mediaSrc, `Story ${story.id} media`, true);
    if (typeof story.mediaKind !== 'string' || !['photo', 'video'].includes(story.mediaKind)) errors.push(`Story ${story.id} has invalid media kind`);
    body(story.caption, `Story ${story.id} caption`); past(story.createdAt, `Story ${story.id} creation`); date(story.expiresAt, `Story ${story.id} expiry`);
    if (typeof story.createdAt === 'string' && typeof story.expiresAt === 'string' && Date.parse(story.expiresAt) <= Date.parse(story.createdAt)) errors.push(`Story ${story.id} expires before creation`);
    number(story.durationSeconds, `Story ${story.id} duration`, .01, 3600); boolean(story.viewed, `Story ${story.id} viewed`); boolean(story.highlight, `Story ${story.id} highlight`);
  }
  for (const post of content.socialPosts) {
    past(post.createdAt, `Post ${post.id} creation`); number(post.likes, `Post ${post.id} likes`, 0, 1e9, true);
    for (const key of ['liked', 'saved', 'archived'] as const) boolean(post[key], `Post ${post.id} ${key}`);
    if (post.visibility !== undefined && !['public', 'private'].includes(post.visibility)) errors.push(`Post ${post.id} has invalid visibility`);
    refs(post.taggedIds, `Post ${post.id} tags`, socialIds);
    for (const comment of records(post.comments, `Post ${post.id} comments`, 5000)) { text(comment.authorName, `Comment ${comment.id} author`, 200); text(comment.text, `Comment ${comment.id} text`); }
  }
  const point = (value: unknown, label: string): value is { x: number; y: number } => {
    if (!isRecord(value)) { errors.push(`${label} must be a point`); return false; }
    number(value.x, `${label} x`, 0, 100); number(value.y, `${label} y`, 0, 100);
    return typeof value.x === 'number' && typeof value.y === 'number' && Number.isFinite(value.x) && Number.isFinite(value.y);
  };
  for (const place of content.mapPlaces) { point(place, `Place ${place.id}`); boolean(place.favorite, `Place ${place.id} favorite`); }
  for (const route of records(content.mapRoutes, 'mapRoutes')) {
    ref(route.fromPlaceId, `Route ${route.id} origin`, places, true); ref(route.toPlaceId, `Route ${route.id} destination`, places, true);
    if (typeof route.mode !== 'string' || !['walk', 'shuttle'].includes(route.mode)) errors.push(`Route ${route.id} has invalid mode`);
    number(route.durationMinutes, `Route ${route.id} duration`, .01, 525600); number(route.distanceKm, `Route ${route.id} distance`, .001, 100000);
    const points = list(route.points, `Route ${route.id} points`, 10000);
    if (points.length < 2) errors.push(`Route ${route.id} needs at least two points`);
    points.forEach((item, index) => point(item, `Route ${route.id} point ${index}`));
    for (const [id, index] of [[route.fromPlaceId, 0], [route.toPlaceId, points.length - 1]] as const) {
      const endpoint = content.mapPlaces.find(item => item.id === id); const p = points[index];
      if (endpoint && isRecord(p) && (Math.abs(Number(p.x) - endpoint.x) > .001 || Math.abs(Number(p.y) - endpoint.y) > .001)) errors.push(`Route ${route.id} endpoint does not match its place`);
    }
  }
  for (const visit of records(content.mapVisits, 'mapVisits')) {
    ref(visit.placeId, `Visit ${visit.id} place`, places, true); past(visit.arrivedAt, `Visit ${visit.id} arrival`); past(visit.departedAt, `Visit ${visit.id} departure`);
    if (typeof visit.arrivedAt === 'string' && typeof visit.departedAt === 'string' && Date.parse(visit.departedAt) <= Date.parse(visit.arrivedAt)) errors.push(`Visit ${visit.id} departs before arrival`);
  }
  for (const page of content.browserPages) {
    text(page.url, `Page ${page.id} URL`, 2048); text(page.host, `Page ${page.id} host`, 253);
    color(page.accent, `Page ${page.id} accent`);
    try {
      const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(page.url) ? page.url : `https://${page.url}`);
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port || url.hostname.toLowerCase() !== page.host.toLowerCase()
        || !/\.(?:example|test|invalid|local)$|^example\.(?:com|org|net)$/i.test(url.hostname) || /^\//.test(page.url) || /\\/.test(page.url)
        || [...page.url].some(character => character.charCodeAt(0) <= 32 || character.charCodeAt(0) === 127)) throw new Error('unsafe');
    } catch { errors.push(`Page ${page.id} needs a local fictional URL and matching host`); }
    if (page.layout !== undefined && !['transit', 'cafe', 'campus', 'news', 'shop', 'forum'].includes(page.layout)) errors.push(`Page ${page.id} has invalid layout`);
    for (const section of records(page.sections, `Page ${page.id} sections`, 100, false)) {
      text(section.title, `Page ${page.id} section title`, 500); body(section.body, `Page ${page.id} section body`, 100000);
      list(section.rows, `Page ${page.id} rows`, 500).forEach(row => text(row, `Page ${page.id} row`, 10000));
    }
    for (const link of records(page.links, `Page ${page.id} links`, 500, false)) {
      text(link.label, `Page ${page.id} link label`, 500);
      ref(link.pageId, `Page ${page.id} link page`, pages); ref(link.fileId, `Page ${page.id} link file`, files); ref(link.placeId, `Page ${page.id} link place`, places);
      if ([link.pageId, link.fileId, link.placeId].filter(value => value !== undefined).length !== 1) errors.push(`Page ${page.id} link needs exactly one registered target`);
    }
  }
  for (const message of content.messages) {
    text(message.text, `Message ${message.id} text`, 100000, false); text(message.textAr, `Message ${message.id} Arabic text`, 100000, false);
    ref(message.forwardedFromId, `Message ${message.id} forward`, messages);
    if (message.editedAt !== undefined) date(message.editedAt, `Message ${message.id} edit`);
    if (message.deletedAt !== undefined) date(message.deletedAt, `Message ${message.id} deletion`);
    list(message.reactions, `Message ${message.id} reactions`, 100).forEach(value => text(value, `Message ${message.id} reaction`, 100));
    for (const attachment of records(message.attachments, `Message ${message.id} attachments`, 100)) {
      text(attachment.name, `Attachment ${attachment.id} name`, 1000); asset(attachment.src, `Attachment ${attachment.id}`);
      text(attachment.sizeLabel, `Attachment ${attachment.id} size`, 100, false);
      if (typeof attachment.kind !== 'string' || !['image', 'audio', 'document', 'video', 'link', 'location', 'story'].includes(attachment.kind)) errors.push(`Attachment ${attachment.id} has invalid kind`);
      ref(attachment.fileId, `Attachment ${attachment.id} file`, files); ref(attachment.photoId, `Attachment ${attachment.id} photo`, photos);
      ref(attachment.pageId, `Attachment ${attachment.id} page`, pages, attachment.kind === 'link'); ref(attachment.placeId, `Attachment ${attachment.id} place`, places, attachment.kind === 'location'); ref(attachment.storyId, `Attachment ${attachment.id} story`, storyIds, attachment.kind === 'story');
      if (attachment.durationSeconds !== undefined) number(attachment.durationSeconds, `Attachment ${attachment.id} duration`, .001, 86400);
      const referenced = attachment.fileId !== undefined ? content.files.find(item => item.id === attachment.fileId)
        : attachment.photoId !== undefined ? content.photos.find(item => item.id === attachment.photoId) : undefined;
      if (attachment.src !== undefined && referenced?.src !== undefined && attachment.src !== referenced.src) errors.push(`Attachment ${attachment.id} source does not match its resource`);
    }
  }
  for (const conversation of content.conversations) {
    if (conversation.channel !== undefined && !['messages', 'midan'].includes(conversation.channel)) errors.push(`Conversation ${conversation.id} has invalid channel`);
    for (const key of ['muted', 'pinned', 'typing'] as const) boolean(conversation[key], `Conversation ${conversation.id} ${key}`);
  }
  for (const email of content.emails) {
    boolean(email.unread, `Email ${email.id} unread`);
    for (const attachment of records(email.attachments, `Email ${email.id} attachments`, 100)) {
      text(attachment.name, `Email attachment ${attachment.id} name`, 1000); body(attachment.sizeLabel, `Email attachment ${attachment.id} size`, 100); asset(attachment.src, `Email attachment ${attachment.id}`);
      if (typeof attachment.kind !== 'string' || !['pdf', 'image', 'document'].includes(attachment.kind)) errors.push(`Email attachment ${attachment.id} has invalid kind`);
      if (typeof attachment.id === 'string' && attachment.id.startsWith('file:')) {
        const id = attachment.id.slice(5); ref(id, `Email attachment ${attachment.id} file`, files, true);
        const file = content.files.find(item => item.id === id);
        if (attachment.src !== undefined && file?.src !== undefined && attachment.src !== file.src) errors.push(`Email attachment ${attachment.id} source does not match its resource`);
      }
    }
  }
  for (const note of content.notes) for (const attachment of records(note.attachments, `Note ${note.id} attachments`, 100)) {
    text(attachment.name, `Note attachment ${attachment.id} name`, 1000); ref(attachment.fileId, `Note attachment ${attachment.id} file`, files); ref(attachment.photoId, `Note attachment ${attachment.id} photo`, photos);
    if ([attachment.fileId, attachment.photoId].filter(value => value !== undefined).length !== 1) errors.push(`Note attachment ${attachment.id} needs exactly one target`);
  }
  for (const file of content.files) list(file.previewPages, `File ${file.id} preview pages`, 500).forEach(src => asset(src, `File ${file.id} preview page`, true));
  for (const photo of content.photos) {
    ref(photo.placeId, `Photo ${photo.id} place`, places); number(photo.width, `Photo ${photo.id} width`, 1, 200000, true); number(photo.height, `Photo ${photo.id} height`, 1, 200000, true);
    if (photo.category !== undefined && !['camera', 'screenshot', 'inspiration'].includes(photo.category)) errors.push(`Photo ${photo.id} has invalid category`);
  }
  for (const event of content.calendarEvents) {
    ref(event.placeId, `Event ${event.id} place`, places); boolean(event.allDay, `Event ${event.id} allDay`);
    text(event.location, `Event ${event.id} location`, 1000, false); text(event.notes, `Event ${event.id} notes`, 30000, false); color(event.color, `Event ${event.id} color`);
    if (event.status !== undefined && !['scheduled', 'cancelled'].includes(event.status)) errors.push(`Event ${event.id} has invalid status`);
    if (!['personal', 'university', 'work'].includes(event.calendar)) errors.push(`Event ${event.id} has invalid calendar`);
    if (event.previousStartsAt !== undefined) date(event.previousStartsAt, `Event ${event.id} previous start`);
    if (event.reminderMinutes !== undefined) number(event.reminderMinutes, `Event ${event.id} reminder`, 0, 525600, true);
  }
  for (const pending of records(content.pendingAssets, 'pendingAssets')) {
    if (typeof pending.kind !== 'string' || !['image', 'audio', 'video'].includes(pending.kind) || typeof pending.status !== 'string' || !['blocked', 'requested'].includes(pending.status)) errors.push(`Pending asset ${pending.id} has invalid kind/status`);
    asset(pending.expectedFile, `Pending asset ${pending.id} expected file`, true); text(pending.reason, `Pending asset ${pending.id} reason`, 10000);
    if (pending.src !== undefined || pending.file !== undefined) errors.push(`Pending asset ${pending.id} cannot expose a runtime source`);
  }
  asset(content.owner.avatar, 'Owner avatar'); content.contacts.forEach(contact => asset(contact.avatar, `Contact ${contact.id} avatar`));
}

/** Validate an untrusted JSON package and its cross-app references before mounting it. */
export function validateContentPackage(input: unknown, options: { runtime?: boolean } = {}): ContentValidationResult {
  const errors: string[] = [];
  const result = () => ({ valid: errors.length === 0, errors });
  if (!isRecord(input)) return { valid: false, errors: ['Content package must be an object'] };
  if (input.schemaVersion !== 1) errors.push('Unsupported content schema version');
  if (typeof input.id !== 'string' || !input.id.trim() || input.id.length > 256) errors.push('Content package needs a stable id');
  const sections = ['apps', 'contacts', 'conversations', 'messages', 'photos', 'albums', 'notes', 'noteFolders', 'files', 'emails', 'browserPages', 'browserBookmarks', 'browserHistory', 'socialPosts', 'mapPlaces', 'voiceMemos', 'calendarEvents', 'callHistory', 'notifications'] as const;
  for (const section of sections) {
    const records = input[section];
    if (!Array.isArray(records) || records.length > 50000 || records.some(value => !isRecord(value) || typeof value.id !== 'string' || !value.id.trim() || value.id.length > 256)) errors.push(`${section} must contain at most 50000 records with stable ids`);
  }
  for (const section of ['owner', 'system', 'appearance', 'settings', 'homeScreen']) {
    if (!isRecord(input[section])) errors.push(`${section} must be an object`);
  }
  if (errors.length) return result();
  const content = input as unknown as DeviceContentPackage;
  for (const section of sections) duplicateIds(content[section], section, errors);
  const structuralErrorCount = errors.length;
  const requiredStrings: Partial<Record<typeof sections[number], string[]>> = {
    contacts: ['name', 'nameAr', 'phone', 'initials', 'avatarColor'], conversations: [],
    messages: ['conversationId', 'senderId', 'createdAt', 'status'], photos: ['src', 'alt', 'capturedAt'],
    albums: ['title', 'kind'], notes: ['title', 'body', 'createdAt', 'updatedAt'], noteFolders: ['name'],
    files: ['name', 'kind', 'modifiedAt'], emails: ['threadId', 'senderName', 'senderEmail', 'recipientName', 'recipientEmail', 'subject', 'body', 'sentAt', 'folder'],
    browserPages: ['url', 'title', 'host', 'summary', 'body', 'accent'], browserBookmarks: ['pageId', 'title'], browserHistory: ['pageId', 'visitedAt'],
    socialPosts: ['authorId', 'authorName', 'authorHandle', 'avatarColor', 'caption', 'createdAt'], mapPlaces: ['name', 'category', 'address'],
    voiceMemos: ['title', 'createdAt'], calendarEvents: ['title', 'startsAt', 'endsAt', 'calendar', 'color'], callHistory: ['contactId', 'direction', 'startedAt'], notifications: ['appId', 'title', 'body', 'createdAt'],
  };
  for (const section of sections) {
    for (const value of input[section] as Record<string, unknown>[]) {
      for (const key of requiredStrings[section] ?? []) if (typeof value[key] !== 'string') errors.push(`${section} ${value.id} needs text field ${key}`);
    }
  }
  for (const key of ['id', 'displayName', 'displayNameAr', 'initials', 'phoneNumber', 'email', 'city']) if (typeof (input.owner as Record<string, unknown>)[key] !== 'string') errors.push(`Owner needs text field ${key}`);
  if (typeof content.system.timezone !== 'string' || !content.system.timezone) errors.push('System needs a timezone');
  if (typeof content.appearance.wallpaper !== 'string' || !content.appearance.wallpaper) errors.push('Appearance needs a wallpaper');
  for (const app of content.apps) if (!isRecord(app.label) || typeof app.label.en !== 'string') errors.push(`App ${app.id} needs a label`);
  if (errors.length > structuralErrorCount) return result();
  const references = (value: unknown, label: string): string[] => {
    if (!Array.isArray(value) || value.some(id => typeof id !== 'string')) { errors.push(`${label} must be an array of ids`); return []; }
    return value;
  };
  const date = (value: unknown, label: string) => { if (!validTimestamp(value)) errors.push(`${label} must be a valid timestamp`); };
  const asset = (value: unknown, label: string) => {
    if (value === undefined) return;
    if (!localAsset(value)) errors.push(`${label} must use a local relative asset path`);
  };
  if (typeof content.owner.id !== 'string' || !content.owner.id) errors.push('Owner needs a stable id');
  date(content.system.startedAt, 'System start');
  try { new Intl.DateTimeFormat('en', { timeZone: content.system.timezone }).format(); } catch { errors.push('System timezone is invalid'); }
  for (const key of ['brightness', 'volume'] as const) {
    if (!Number.isFinite(content.settings[key]) || content.settings[key] < 0 || content.settings[key] > 1) errors.push(`Setting ${key} must be between 0 and 1`);
  }
  if (!Number.isFinite(content.settings.virtualBattery) || content.settings.virtualBattery < 0 || content.settings.virtualBattery > 100) errors.push('Battery must be between 0 and 100');
  if (content.settings.fictionalPasscode && !/^\d{4,8}$/.test(content.settings.fictionalPasscode)) errors.push('Fictional device passcode must contain 4 to 8 digits');
  asset(content.appearance.wallpaper, 'Wallpaper');
  asset(content.appearance.lockScreenWallpaper, 'Lock wallpaper');

  const appIds = new Set(content.apps.map((app) => app.id));
  references(content.homeScreen.dock, 'Dock').forEach((appId) => {
    if (!appIds.has(appId as AppId)) errors.push(`Dock references missing app: ${appId}`);
  });
  const pages = content.homeScreen.pages;
  if (!Array.isArray(pages) || pages.some(page => !isRecord(page) || !Array.isArray(page.items) || page.items.some(item => !isRecord(item)))) { errors.push('Home screen pages must contain item arrays'); return result(); }
  duplicateIds(pages, 'homeScreen.pages', errors);
  const folders = content.homeScreen.folders ?? [];
  if (!Array.isArray(folders) || folders.some(folder => !isRecord(folder) || typeof folder.id !== 'string')) { errors.push('Home folders must contain records with stable ids'); return result(); }
  duplicateIds(folders, 'homeScreen.folders', errors);
  const folderIds = new Set(folders.map(folder => folder.id));
  folders.forEach(folder => references(folder.appIds, `Home folder ${folder.id}`).forEach(appId => { if (!appIds.has(appId as AppId)) errors.push(`Home folder ${folder.id} references missing app: ${appId}`); }));
  pages.flatMap((page) => page.items).forEach((item) => {
    if (item.appId && !appIds.has(item.appId)) errors.push(`Home screen references missing app: ${item.appId}`);
    if (item.type === 'folder' && !folderIds.has(item.folderId ?? '')) errors.push(`Home screen references missing folder: ${item.folderId}`);
    if (item.type === 'app' && !item.appId) errors.push('Home app item needs an app id');
  });

  const contactIds = new Set(content.contacts.map((contact) => contact.id));
  const messageIds = new Set(content.messages.map((message) => message.id));
  const conversationIds = new Set(content.conversations.map((conversation) => conversation.id));
  content.conversations.forEach((conversation) => {
    references(conversation.participantIds, `Conversation ${conversation.id} participants`).forEach((id) => {
      if (!contactIds.has(id) && id !== content.owner.id) errors.push(`Conversation ${conversation.id} references missing contact: ${id}`);
    });
    references(conversation.messageIds, `Conversation ${conversation.id} messages`).forEach((id) => {
      if (!messageIds.has(id)) errors.push(`Conversation ${conversation.id} references missing message: ${id}`);
      else if (content.messages.find(message => message.id === id)?.conversationId !== conversation.id) errors.push(`Conversation ${conversation.id} includes a message from another conversation: ${id}`);
    });
  });
  content.messages.forEach((message) => {
    if (!['queued', 'sending', 'sent', 'delivered', 'read', 'failed'].includes(message.status)) errors.push(`Message ${message.id} has an invalid status`);
    if (!conversationIds.has(message.conversationId)) errors.push(`Message ${message.id} references missing conversation: ${message.conversationId}`);
    if (!contactIds.has(message.senderId) && message.senderId !== content.owner.id) errors.push(`Message ${message.id} references missing sender: ${message.senderId}`);
    const conversation = content.conversations.find(item => item.id === message.conversationId);
    if (conversation && Array.isArray(conversation.participantIds) && !conversation.participantIds.includes(message.senderId)) errors.push(`Message ${message.id} sender is not a conversation participant`);
    if (conversation && Array.isArray(conversation.messageIds) && !conversation.messageIds.includes(message.id)) errors.push(`Message ${message.id} is absent from its conversation index`);
    if (message.replyToId && content.messages.find(item => item.id === message.replyToId)?.conversationId !== message.conversationId) errors.push(`Message ${message.id} references a missing or unrelated reply`);
    date(message.createdAt, `Message ${message.id}`);
    if (!options.runtime && Date.parse(message.createdAt) > Date.parse(content.system.startedAt)) errors.push(`Message ${message.id} occurs after the initial device clock`);
    if (message.attachments !== undefined && !Array.isArray(message.attachments)) errors.push(`Message ${message.id} attachments must be an array`);
    else message.attachments?.forEach(attachment => { if (!isRecord(attachment)) errors.push(`Message ${message.id} has an invalid attachment`); else asset(attachment.src, `Attachment ${attachment.id}`); });
  });

  const photoIds = new Set(content.photos.map(photo => photo.id));
  const albumIds = new Set(content.albums.map(album => album.id));
  content.photos.forEach(photo => {
    asset(photo.src, `Photo ${photo.id}`); date(photo.capturedAt, `Photo ${photo.id}`);
    asset(photo.posterSrc, `Poster ${photo.id}`);
    if (photo.kind !== undefined && !['photo', 'video'].includes(photo.kind)) errors.push(`Photo ${photo.id} has an invalid media kind`);
    if (photo.kind === 'video' && !(Number.isFinite(photo.durationSeconds) && photo.durationSeconds! > 0)) errors.push(`Video ${photo.id} needs a measured duration`);
    if (!(photo.width > 0 && photo.height > 0)) errors.push(`Photo ${photo.id} needs positive dimensions`);
    references(photo.albumIds, `Photo ${photo.id} albums`).forEach(id => { if (!albumIds.has(id)) errors.push(`Photo ${photo.id} references missing album: ${id}`); });
  });
  content.albums.forEach(album => references(album.photoIds, `Album ${album.id} photos`).forEach(id => { if (!photoIds.has(id)) errors.push(`Album ${album.id} references missing photo: ${id}`); }));
  const noteFolderIds = new Set(content.noteFolders.map(folder => folder.id));
  content.notes.forEach(note => {
    if (note.folderId && !noteFolderIds.has(note.folderId)) errors.push(`Note ${note.id} references missing folder: ${note.folderId}`);
    date(note.createdAt, `Note ${note.id} creation`); date(note.updatedAt, `Note ${note.id} update`);
    if (note.checklist !== undefined && (!Array.isArray(note.checklist) || note.checklist.some(item => !isRecord(item) || typeof item.id !== 'string' || typeof item.label !== 'string' || typeof item.complete !== 'boolean'))) errors.push(`Note ${note.id} has an invalid checklist`);
  });
  const fileMap = new Map(content.files.map(file => [file.id, file]));
  content.files.forEach(file => {
    if (!['folder', 'pdf', 'document', 'image', 'text', 'audio', 'video'].includes(file.kind)) errors.push(`File ${file.id} has an invalid kind`);
    if (file.parentId && fileMap.get(file.parentId)?.kind !== 'folder') errors.push(`File ${file.id} references missing parent folder: ${file.parentId}`);
    const visited = new Set([file.id]);
    let parentId = file.parentId;
    while (parentId && fileMap.has(parentId)) {
      if (visited.has(parentId)) { errors.push(`File ${file.id} has a cyclic folder hierarchy`); break; }
      visited.add(parentId); parentId = fileMap.get(parentId)?.parentId;
    }
    asset(file.src, `File ${file.id}`); date(file.modifiedAt, `File ${file.id}`);
  });
  const pageIds = new Set(content.browserPages.map(page => page.id));
  [...content.browserBookmarks, ...content.browserHistory].forEach(item => { if (!pageIds.has(item.pageId)) errors.push(`Browser entry ${item.id} references missing page: ${item.pageId}`); });
  content.emails.forEach(email => {
    date(email.sentAt, `Email ${email.id}`);
    if (!['inbox', 'sent', 'drafts', 'archive', 'trash'].includes(email.folder)) errors.push(`Email ${email.id} has an invalid folder`);
    if (email.attachments !== undefined && !Array.isArray(email.attachments)) errors.push(`Email ${email.id} attachments must be an array`);
    else email.attachments?.forEach(attachment => { if (!isRecord(attachment)) errors.push(`Email ${email.id} has an invalid attachment`); else asset(attachment.src, `Email attachment ${attachment.id}`); });
  });
  content.socialPosts.forEach(post => { if (!contactIds.has(post.authorId) && post.authorId !== content.owner.id) errors.push(`Post ${post.id} references missing author: ${post.authorId}`); asset(post.imageSrc, `Post ${post.id}`); if (!Array.isArray(post.comments) || post.comments.some(comment => !isRecord(comment) || typeof comment.id !== 'string' || typeof comment.authorName !== 'string' || typeof comment.text !== 'string')) errors.push(`Post ${post.id} has invalid comments`); });
  content.voiceMemos.forEach(memo => { asset(memo.src, `Memo ${memo.id}`); if (!(memo.durationSeconds > 0)) errors.push(`Memo ${memo.id} needs a positive duration`); if (!Array.isArray(memo.waveform) || memo.waveform.some(value => !Number.isFinite(value) || value < 0 || value > 1)) errors.push(`Memo ${memo.id} has an invalid waveform`); });
  content.calendarEvents.forEach(event => { date(event.startsAt, `Event ${event.id} start`); date(event.endsAt, `Event ${event.id} end`); if (Date.parse(event.endsAt) <= Date.parse(event.startsAt)) errors.push(`Event ${event.id} ends before it starts`); });
  content.callHistory.forEach(call => { if (!contactIds.has(call.contactId)) errors.push(`Call ${call.id} references missing contact: ${call.contactId}`); });
  content.notifications.forEach(notification => {
    if (!appIds.has(notification.appId)) errors.push(`Notification ${notification.id} references missing app: ${notification.appId}`);
    if (notification.conversationId && !conversationIds.has(notification.conversationId)) errors.push(`Notification ${notification.id} references missing conversation: ${notification.conversationId}`);
  });
  validatePhase15Extensions(content, errors, !!options.runtime);
  return result();
}

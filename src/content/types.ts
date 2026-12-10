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
}

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface MessageAttachment {
  id: string;
  kind: 'image' | 'audio' | 'document';
  name: string;
  src?: string;
  sizeLabel?: string;
  durationSeconds?: number;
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
}

export interface NoteFolder {
  id: string;
  name: string;
  nameAr?: string;
}

export interface FileEntry {
  id: string;
  name: string;
  kind: 'folder' | 'pdf' | 'document' | 'image' | 'text';
  parentId?: string;
  sizeLabel?: string;
  modifiedAt: string;
  preview?: string;
  src?: string;
  locked?: boolean;
  lockedPasscode?: string;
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
}

export interface CallRecord {
  id: string;
  contactId: string;
  direction: 'incoming' | 'outgoing' | 'missed';
  startedAt: string;
  durationSeconds: number;
}

export interface NotificationRecord {
  id: string;
  appId: AppId;
  title: string;
  body: string;
  createdAt: string;
  read?: boolean;
  conversationId?: string;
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

/** Validate an untrusted JSON package and its cross-app references before mounting it. */
export function validateContentPackage(input: unknown, options: { runtime?: boolean } = {}): ContentValidationResult {
  const errors: string[] = [];
  const result = () => ({ valid: errors.length === 0, errors });
  if (!isRecord(input)) return { valid: false, errors: ['Content package must be an object'] };
  if (input.schemaVersion !== 1) errors.push('Unsupported content schema version');
  if (typeof input.id !== 'string' || !input.id.trim()) errors.push('Content package needs a stable id');
  const sections = ['apps', 'contacts', 'conversations', 'messages', 'photos', 'albums', 'notes', 'noteFolders', 'files', 'emails', 'browserPages', 'browserBookmarks', 'browserHistory', 'socialPosts', 'mapPlaces', 'voiceMemos', 'calendarEvents', 'callHistory', 'notifications'] as const;
  for (const section of sections) {
    const records = input[section];
    if (!Array.isArray(records) || records.some(value => !isRecord(value) || typeof value.id !== 'string' || !value.id.trim())) errors.push(`${section} must contain records with stable ids`);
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
  const date = (value: unknown, label: string) => { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(value) || !Number.isFinite(Date.parse(value))) errors.push(`${label} must be a valid timestamp`); };
  const asset = (value: unknown, label: string) => {
    if (value === undefined) return;
    if (typeof value !== 'string' || !value || /^(?:[a-z]+:|\/|\\)/i.test(value) || value.split(/[\\/]/).includes('..')) errors.push(`${label} must use a local relative asset path`);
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
    if (!['sending', 'sent', 'delivered', 'read'].includes(message.status)) errors.push(`Message ${message.id} has an invalid status`);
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
    if (!['folder', 'pdf', 'document', 'image', 'text'].includes(file.kind)) errors.push(`File ${file.id} has an invalid kind`);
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
  return result();
}

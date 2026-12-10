import type { DeviceContentPackage, EmailAttachment, EmailMessage } from '../../content';
import { canView, normalizeSearch } from '../../core/access';

export type MailFolder = EmailMessage['folder'] | 'unread';
export type MailCompose = { to: string; subject: string; body: string; id?: string; threadId?: string; attachments?: EmailAttachment[] };

export function validFictionalRecipient(value: string): boolean {
  return /^[a-z\d.!#$%&'*+\-/=?^_`{|}~]+@(?:[a-z\d-]+\.)*(?:example|test|invalid|example\.com|example\.org|example\.net)$/i.test(value.trim());
}

export function mailRows(emails: readonly EmailMessage[], folder: MailFolder, query: string): EmailMessage[] {
  const needle = normalizeSearch(query.trim());
  const grouped = new Map<string, EmailMessage[]>();
  for (const email of [...emails].sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt))) {
    if (!(folder === 'unread' ? email.folder === 'inbox' && email.unread : email.folder === folder)) continue;
    grouped.set(email.threadId, [...(grouped.get(email.threadId) ?? []), email]);
  }
  return [...grouped.values()].filter(thread => thread.some(email => normalizeSearch(`${email.senderName} ${email.senderEmail} ${email.recipientEmail} ${email.subject} ${email.body}`).includes(needle))).map(thread => thread[0]);
}

/** A mail reference to a protected file shares Files' own/ancestor access policy. */
export function mailAttachmentAllowed(content: DeviceContentPackage, attachment: EmailAttachment, unlocked: readonly string[] = [], locked = false): boolean {
  if (locked || !attachment || typeof attachment.id !== 'string' || typeof attachment.name !== 'string') return false;
  if (attachment.src && (/^(?:[a-z]+:|\/|\\)/i.test(attachment.src) || attachment.src.split(/[\\/]/).includes('..'))) return false;
  const direct = content.files.find(item => item.id === attachment.id.replace(/^file:/, ''));
  if (attachment.id.startsWith('file:') && !direct) return false;
  const files = direct ? [direct] : attachment.src ? content.files.filter(item => item.src === attachment.src) : [];
  // A source alias cannot turn a protected Files entry into an unprotected attachment.
  return files.every(file => canView(content, { kind: 'file', id: file.id }, { unlockedFileIds: unlocked }));
}

export function safeCompose(value: MailCompose | null): MailCompose | null {
  if (!value) return null;
  return { ...value, attachments: Array.isArray(value.attachments) ? value.attachments.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string' && ['pdf', 'image', 'document'].includes(item.kind) && typeof item.sizeLabel === 'string' && (item.src === undefined || typeof item.src === 'string')).slice(0, 10) : [] };
}

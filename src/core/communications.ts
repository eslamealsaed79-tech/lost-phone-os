/** Fictional deterministic communications only. No network, AI or narrative rules. */
export type DemoCallOutcome = 'answered' | 'no_answer' | 'busy' | 'unavailable' | 'voicemail' | 'missed';
export type MessageIntent = {
  id: string;
  delayMs: number;
  kind: 'status' | 'reply';
  status?: 'sent' | 'delivered' | 'read';
  senderId?: string;
  text?: string;
};
export type SentContext = {
  sessionId: string;
  threadId: string;
  messageId: string;
  contactId: string;
  text: string;
  online: boolean;
  usedIntents: readonly string[];
};
export type ReplyPlan = { intents: MessageIntent[]; consumedIntent?: string };
export type CallPlan = { outcome: DemoCallOutcome; ringMs: number; audioId?: string; transcript?: string };
export interface CommunicationProvider {
  onMessageSent(context: SentContext): ReplyPlan;
  onCallRequested(context: { contactId?: string; incoming: boolean; attempt: number }): CallPlan;
}

export const normalizeSearch = (text: string) => text.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').toLocaleLowerCase();
const rules = [
  { contact: 'sara', key: 'greeting', match: ['صباح', 'هاي', 'ازيك', 'hello', 'hi'], replies: [[4200, 'صباح الفل يا ميرو'], [9700, 'انتي نزلتي ولا لسه؟']] },
  { contact: 'sara', key: 'schedule', match: ['السبت', 'القهوة', 'الميعاد', 'coffee', 'saturday'], replies: [[6500, 'السبت ٣ ونص عند الكافيه زي ما قولنا']] },
  { contact: 'sara', key: 'ack', match: ['تمام', 'ماشي', 'okay', 'thanks'], replies: [[7400, 'خلاص اتفقنا 🤍']] },
  { contact: 'mama', key: 'errands', match: ['لبن', 'عيش', 'milk', 'bread'], replies: [[13000, 'اه يا حبيبتي متنسيش العيش']] },
  { contact: 'mama', key: 'greeting', match: ['صباح', 'ازيك', 'هاي'], replies: [[11200, 'صباح النور يا حبيبتي، عاملة ايه؟']] },
  { contact: 'kareem', key: 'work', match: ['footer', 'brief', 'sent', 'version'], replies: [[8000, "Thanks, I'll check it after the call."]] },
] as const;

export const demoCommunicationProvider: CommunicationProvider = {
  onMessageSent(c) {
    if (!c.online) return { intents: [] };
    const prefix = `${c.sessionId}:${c.messageId}`;
    const intents: MessageIntent[] = [
      { id: `${prefix}:sent`, delayMs: 280, kind: 'status', status: 'sent' },
      { id: `${prefix}:delivered`, delayMs: c.contactId === 'omar' ? 2200 : 1180, kind: 'status', status: 'delivered' },
    ];
    // Omar's class availability is deliberately a no-response demo scenario.
    if (c.contactId === 'omar') return { intents };
    const text = normalizeSearch(c.text);
    const rule = rules.find(r => r.contact === c.contactId && r.match.some(term => {
      const normalized = normalizeSearch(term);
      return /^[a-z]+$/.test(normalized) ? text.split(/\W+/).includes(normalized) : text.includes(normalized);
    }));
    const key = rule && `${c.threadId}:${rule.key}`;
    if (!rule || !key || c.usedIntents.includes(key)) return { intents };
    intents.push({ id: `${prefix}:read`, delayMs: Math.max(2000, rule.replies[0][0] - 1200), kind: 'status', status: 'read' });
    rule.replies.forEach(([delayMs, reply], i) => intents.push({ id: `${prefix}:reply:${i}`, delayMs, kind: 'reply', senderId: c.contactId, text: reply }));
    return { intents, consumedIntent: key };
  },
  onCallRequested({ contactId, incoming, attempt }) {
    if (incoming) return { outcome: 'missed', ringMs: 20000, audioId: contactId === 'mama' ? 'call-mama-01' : undefined, transcript: contactId === 'mama' ? 'ألو يا حبيبتي، هتروحي امتى؟ خلي بالك من نفسك ومتتأخريش.' : undefined };
    if (contactId === 'sara') return { outcome: 'answered', ringMs: 6300, audioId: 'call-sara-01', transcript: 'ألو؟ مايا؟ معلش كنت في المترو. السبت تمام، هبعتلك المكان تاني لما أروح. طب أكلمك بعد شوية؟' };
    if (contactId === 'mama') return { outcome: 'no_answer', ringMs: 18000 };
    if (contactId === 'omar') return attempt % 2 === 1 ? { outcome: 'busy', ringMs: 1800 } : { outcome: 'voicemail', ringMs: 12000, audioId: 'voicemail-omar-01', transcript: 'انا مش هعرف أرد دلوقتي، سيبلي رسالة وهكلمك لما أخلص.' };
    return { outcome: 'unavailable', ringMs: 2500 };
  },
};

import type { DeviceContentPackage, Message, PhotoAsset, SocialPost } from './types';

/** Authored demo fixture, not a narrative engine. Dates are Cairo +02 before 2025 DST. */
export type Phase15Content = DeviceContentPackage;

type Line = readonly [senderId: string, at: string, text: string, unread?: boolean];
type Thread = { id: string; contactId?: string; participants?: string[]; title: string; titleAr: string; channel?: 'messages' | 'midan'; pinned?: boolean; lines: Line[] };
const iso = (local: string) => `${local}:00+02:00`;
const asset = (file: string) => `assets/phase-1-5/${file}`;

const measuredBaselineAudio: { id: string; durationSeconds: number; waveform: number[] }[] = [
  {
    "id": "memo-1",
    "durationSeconds": 9.625,
    "waveform": [
      0.78701,
      0.83244,
      0.84208,
      0.39016,
      0.01505,
      0,
      0.02104,
      0.77405,
      0.84108,
      0.03341,
      0.74232,
      0.78729,
      0.7436,
      0.61458,
      0.54532,
      1,
      0.87306,
      0.81233,
      0.86618,
      0.51904,
      0,
      0,
      0.5526,
      0.9149,
      0.8979,
      0.53968,
      0.96107,
      0.72265,
      0.61425,
      0.22932,
      0,
      0
    ]
  },
  {
    "id": "memo-2",
    "durationSeconds": 10.92,
    "waveform": [
      0.77594,
      0.76969,
      0.68762,
      0.05637,
      0.59352,
      0.49982,
      0,
      0,
      0.60773,
      1,
      0.71179,
      0.64217,
      0.91369,
      0.80849,
      0.58479,
      0.60299,
      0.56601,
      0,
      0,
      0.59911,
      0.76648,
      0.81797,
      0.6546,
      0.88096,
      0.63065,
      0.80552,
      0.73166,
      0.84351,
      0.791,
      0.44597,
      0,
      0
    ]
  },
  {
    "id": "memo-3",
    "durationSeconds": 9.81,
    "waveform": [
      0.71553,
      1,
      0.21666,
      0,
      0,
      0.67451,
      0.99612,
      0.82068,
      0.7831,
      0.68815,
      0.99397,
      0.27664,
      0,
      0,
      0.66333,
      0.64168,
      0.7285,
      0.01971,
      0.65859,
      0.85638,
      0.72389,
      0.44222,
      0.0046,
      0,
      0.07913,
      0.96392,
      0.74008,
      0.88927,
      0.69009,
      0.32379,
      0,
      0
    ]
  },
  {
    "id": "memo-4",
    "durationSeconds": 10.255,
    "waveform": [
      0.85877,
      1,
      0.42881,
      0.54076,
      0.40373,
      0,
      0,
      0.52077,
      0.80193,
      0.82128,
      0.58241,
      0.64452,
      0.48837,
      0.01491,
      0,
      0.29199,
      0.87137,
      0.91658,
      0.57503,
      0.74783,
      0.7416,
      0.68308,
      0.62989,
      0.5045,
      0.0298,
      0,
      0.4504,
      0.91388,
      0.67009,
      0.30457,
      0,
      0
    ]
  },
  {
    "id": "memo-5",
    "durationSeconds": 11.52,
    "waveform": [
      0.60636,
      0.84472,
      0.70943,
      0,
      0,
      0.7169,
      0.67804,
      1,
      0.62193,
      0.49321,
      0.34857,
      0.7254,
      0.92642,
      0.25207,
      0,
      0.06918,
      0.61433,
      0.82393,
      0.78371,
      0.97172,
      0.6207,
      0.72036,
      0.68853,
      0.16467,
      0,
      0.00002,
      0.79777,
      0.76211,
      0.78081,
      0.57698,
      0,
      0
    ]
  }
];

const threads: Thread[] = [
  { id: 'conv-sara', contactId: 'sara', title: 'Sara Hassan', titleAr: 'سارة حسن', pinned: true, lines: [
    ['sara', '2025-04-14T18:22', 'يا بنتي فين الشاحن اللي كان معاكي'],
    ['sara', '2025-04-14T18:23', 'بتاع اللابتوب مش الموبايل 😂'],
    ['maya', '2025-04-14T18:40', 'في الشنطة الزرقا، هجيبه بكرة'],
    ['sara', '2025-04-15T16:41', 'أنا عند الكافيه خلاص، خدي وقتك'],
    ['maya', '2025-04-15T16:48', 'نازلة من المحطة، عشر دقايق'],
    ['sara', '2025-04-15T17:05', 'طلبتلك آيس لاتيه، نفس بتاع كل مرة'],
    ['maya', '2025-04-15T18:37', 'وصلت البيت؟'],
    ['sara', '2025-04-15T19:12', 'لسه في الطريق 😭 الزحمة فظيعة'],
    ['sara', '2025-04-15T22:43', 'انتي صاحية'],
    ['sara', '2025-04-15T22:44', 'مايااا'],
    ['maya', '2025-04-15T22:47', 'ايه ياعم 😂'],
    ['sara', '2025-04-15T22:48', 'هتنزلي بكرة؟'],
    ['maya', '2025-04-15T23:02', 'غالبا اه بس عندي تسليم'],
    ['sara', '2025-04-15T23:03', 'طب السبت تلاتة ونص زي ما اتفقنا'],
    ['sara', '2025-04-16T09:14', 'صباح الخير يا نومة'],
    ['sara', '2025-04-16T09:42', 'بصي الإيصال ده، نسينا نطلب حاجة لمريم 😂', true],
    ['sara', '2025-04-16T09:43', 'هكلمك بعد ما اخلص', true],
  ] },
  { id: 'conv-omar', contactId: 'omar', title: 'Omar Khaled', titleAr: 'عمر خالد', pinned: true, lines: [
    ['omar', '2025-04-13T14:12', 'معاكي آخر نسخة من الاستبيان؟'],
    ['maya', '2025-04-13T14:39', 'أيوه، بظبط أسماء المحطات بس'],
    ['maya', '2025-04-13T14:41', 'خمس دقايق وهبعتها'],
    ['omar', '2025-04-13T15:08', 'وصلت. عمود الوقت بالدقايق صح؟'],
    ['maya', '2025-04-13T15:17', 'صح، مش ساعات'],
    ['omar', '2025-04-15T16:24', 'القاعة اتغيرت، كتبت في الجروب'],
    ['maya', '2025-04-15T16:49', 'شفت الميل دلوقتي، هعدل أول سلايد'],
    ['omar', '2025-04-15T18:12', 'تمام. أنا هاخد جزء الاقتراحات'],
    ['maya', '2025-04-15T18:14', 'وأنا المقدمة والأرقام'],
    ['omar', '2025-04-16T09:01', 'داخل سكشن، مش هعرف أرد قبل الضهر'],
  ] },
  { id: 'conv-mariam', contactId: 'mariam', title: 'Mariam Adel', titleAr: 'مريم عادل', lines: [
    ['mariam', '2025-04-12T21:06', 'مش عارفة أختار فيلم خفيف'],
    ['maya', '2025-04-12T21:37', 'أي حاجة أقل من ساعتين بالله عليكي 😂'],
    ['mariam', '2025-04-12T21:38', 'طب انتي كده صعبتيها'],
    ['mariam', '2025-04-14T19:52', 'العرض يوم الخميس خلاص؟'],
    ['maya', '2025-04-14T20:16', 'أيوه ١١، لسه القاعة هنتأكد منها'],
    ['mariam', '2025-04-15T18:06', 'نزلت نسخة السلايدز، تسلم إيدك'],
    ['maya', '2025-04-15T18:10', 'بصي على الجراف الأخير وقوليلي واضح ولا لأ'],
  ] },
  { id: 'conv-youssef', contactId: 'youssef', title: 'Youssef Nabil', titleAr: 'يوسف نبيل', lines: [
    ['maya', '2025-04-10T12:18', 'اللابتوب بيعمل صوت غريب أول ما بفتحه'],
    ['youssef', '2025-04-10T13:52', 'من المروحة غالبا، متحطيهوش على المخدة'],
    ['youssef', '2025-04-10T13:53', 'جربيه على الترابيزة وقوليلي'],
    ['maya', '2025-04-10T20:17', 'أحسن فعلا 😂'],
    ['youssef', '2025-04-11T09:24', 'يبقى محتاج يتنضف بعد التسليم'],
    ['maya', '2025-04-11T11:02', 'أول ما أخلص هجيبهولك، شكرا بجد'],
  ] },
  { id: 'conv-salma', contactId: 'salma', title: 'Salma Fathy', titleAr: 'سلمى فتحي', lines: [
    ['salma', '2025-04-14T10:08', 'الهايلايتر الأصفر وقع مني عندك؟'],
    ['maya', '2025-04-14T10:44', 'لقيته جنب الدفتر، معايا'],
    ['salma', '2025-04-14T10:46', 'حلو، متنسيهوش بكرة'],
    ['maya', '2025-04-15T08:12', 'في الشنطة خلاص'],
    ['salma', '2025-04-15T08:14', 'بطلة'],
    ['salma', '2025-04-15T20:28', 'الجراف الأزرق أوضح من الأخضر على فكرة'],
    ['maya', '2025-04-15T20:45', 'متفقة، هثبت الأزرق'],
  ] },
  { id: 'conv-mama', contactId: 'mama', title: 'Mama', titleAr: 'ماما', lines: [
    ['mama', '2025-04-14T19:47', 'وانتي راجعة هاتي لبن وعيش لو سمحتي'],
    ['mama', '2025-04-14T19:49', 'وخلي بالك متتأخريش'],
    ['maya', '2025-04-14T20:08', 'حاضر يا ماما أنا في الطريق'],
    ['maya', '2025-04-14T20:09', 'هجيب لبن وعيش وقهوة، صح؟'],
    ['mama', '2025-04-14T20:13', 'أيوه يا حبيبتي، القهوة لو المحل فاتح'],
    ['mama', '2025-04-15T07:31', 'صباح الخير يا حبيبتي'],
    ['maya', '2025-04-15T09:06', 'صباح النور ❤️'],
    ['mama', '2025-04-16T08:25', 'كلي حاجة قبل ما تنزلي ومتسيبيش الفطار'],
    ['maya', '2025-04-16T08:41', 'حاضر والله، عملت توست'],
  ] },
  { id: 'conv-baba', contactId: 'baba', title: 'Baba', titleAr: 'بابا', lines: [
    ['baba', '2025-04-11T18:20', 'العربية هتفضل في الصيانة للاتنين'],
    ['maya', '2025-04-11T18:54', 'ولا يهمك، هروح بالمترو'],
    ['baba', '2025-04-11T18:55', 'ابعتيلي لما توصلي'],
    ['maya', '2025-04-12T10:11', 'وصلت الكلية يا بابا'],
    ['baba', '2025-04-12T10:35', 'تمام يا بطلة، ربنا يوفقك'],
    ['maya', '2025-04-12T10:39', 'يارب ❤️'],
  ] },
  { id: 'conv-nada', contactId: 'nada', title: 'Nada Samir', titleAr: 'ندى سمير', lines: [
    ['nada', '2025-04-13T15:01', 'عملت الكيكة ومطلعتش كارثة المرة دي'],
    ['nada', '2025-04-13T15:02', 'التطور رهيب 😂'],
    ['maya', '2025-04-13T16:18', 'أخيرااا، سيبيلي حتة'],
    ['nada', '2025-04-13T16:24', 'لو لحقتي، أخويا واقف جنبها'],
    ['maya', '2025-04-13T16:25', 'خلاص راحت علينا'],
    ['nada', '2025-04-15T13:09', 'عاملة إيه في التسليم؟'],
    ['maya', '2025-04-15T13:43', 'كويس بس محتاجة يوم ٤٨ ساعة'],
  ] },
  { id: 'conv-kareem', contactId: 'kareem', title: 'Kareem Mostafa', titleAr: 'كريم مصطفى', lines: [
    ['kareem', '2025-04-14T10:03', 'Morning Maya. New brief is on mail, no need to check it during class.'],
    ['maya', '2025-04-14T13:26', 'Thanks! I can work on it tonight.'],
    ['kareem', '2025-04-14T14:51', 'Perfect. Footer is the main change.'],
    ['kareem', '2025-04-15T11:05', 'Can you send the updated footer before 2? Client asked for the smaller logo.'],
    ['maya', '2025-04-15T11:39', 'Yep, give me 20 min'],
    ['maya', '2025-04-15T12:01', 'Sent it on mail. Check when free'],
    ['kareem', '2025-04-15T14:13', 'Looks good. Thanks!'],
    ['kareem', '2025-04-15T14:14', 'Review moved to Sunday at 14:30, updated invite coming.'],
    ['maya', '2025-04-15T14:29', 'Got it, Sunday works.'],
  ] },
  { id: 'conv-laila', contactId: 'laila', title: 'Laila Magdy', titleAr: 'ليلى مجدي', lines: [
    ['laila', '2025-04-09T20:17', 'عارفة مكتبة الساحة بتقفل امتى؟'],
    ['maya', '2025-04-09T21:04', 'ستة غالبا، بس الجمعة بدري'],
    ['laila', '2025-04-09T21:06', 'تمام هلحق أعدي بكرة'],
    ['laila', '2025-04-12T17:20', 'لقيت الكتاب اللي كنت بدور عليه!'],
    ['maya', '2025-04-12T18:14', 'يا سلام، ابقي قوليلي رأيك لما تخلصيه'],
    ['laila', '2025-04-12T18:15', 'ده ٤٠٠ صفحة، اديني فرصة 😂'],
    ['maya', '2025-04-12T18:17', 'خلاص هسألك في الصيف'],
  ] },
  { id: 'conv-project-group', participants: ['maya', 'omar', 'salma', 'mariam'], title: 'Transit project 🚇', titleAr: 'مشروع المترو 🚇', lines: [
    ['omar', '2025-04-14T16:02', 'عملت فولدر للنسخة الأخيرة، محدش يغير الأسامي لو سمحتم'],
    ['salma', '2025-04-14T16:07', 'اسم final_final بقى؟ 😂'],
    ['maya', '2025-04-14T16:18', 'لا المرة دي بجد final'],
    ['omar', '2025-04-15T16:20', 'يا جماعة الدكتور قال الخميس 11'],
    ['salma', '2025-04-15T16:21', 'هو مش كانت في A102؟'],
    ['omar', '2025-04-15T16:22', 'لا B204، شوفوا الميل'],
    ['mariam', '2025-04-15T17:58', 'لسه شايفاه، حد معاه آخر version؟'],
    ['maya', '2025-04-15T18:01', 'ثواني'],
    ['maya', '2025-04-15T18:03', 'دي النسخة اللي اتفقنا عليها'],
    ['salma', '2025-04-16T08:54', 'تسلم إيدك'],
    ['omar', '2025-04-16T09:01', 'أنا في سكشن دلوقتي هراجع بعدين', true],
    ['mariam', '2025-04-16T09:19', 'الجراف واضح، بس كبروا العنوان سنة', true],
  ] },
  { id: 'dm-laila', contactId: 'laila', title: 'Laila Magdy', titleAr: 'ليلى مجدي', channel: 'midan', lines: [
    ['laila', '2025-04-15T21:17', 'لقيت مرجع الإضاءة اللي كنت بقولك عليه'],
    ['maya', '2025-04-15T21:34', 'حلو أوي، حفظتيه منين؟'],
    ['laila', '2025-04-16T08:01', 'مرجع قديم للشارع، مش صورة من عندي'],
    ['laila', '2025-04-16T08:02', 'عايزة أجرب أصور كده بعد التسليم'],
    ['maya', '2025-04-16T08:34', 'نجرب عند ممشى القناة يوم فاضي'],
  ] },
  { id: 'dm-nada', contactId: 'nada', title: 'Nada Samir', titleAr: 'ندى سمير', channel: 'midan', lines: [
    ['maya', '2025-04-14T22:15', 'اللون ده حلو في آخر بوست'],
    ['nada', '2025-04-14T22:18', 'ده فلتر قديم عندي والله'],
    ['nada', '2025-04-14T22:19', 'هشوف اسمه وأقولك'],
    ['maya', '2025-04-14T22:23', 'تمام، مفيش استعجال'],
    ['nada', '2025-04-16T10:09', 'لقيته، اسمه warm 2، قللي الcontrast بس', true],
  ] },
];

export const characterSheets = [
  { id: 'maya', pronouns: 'she/her', nameVariants: ['Maya Hassan', 'مايا', 'ميرو'], role: 'Owner, adult media student and part-time designer', voice: 'Short casual Egyptian, English project terms, practical with work and warm with family', hours: '08:00–23:30', identityId: 'char-maya-v1', portraitStatus: 'blocked', voiceStatus: 'blocked' },
  { id: 'sara', pronouns: 'she/her', nameVariants: ['Sara Hassan', 'سارة'], role: 'Close friend', voice: 'Energetic double texting, يا بنتي, occasional emoji without every message being a joke', hours: '09:00–23:30', identityId: 'char-sara-v1', portraitStatus: 'blocked', voiceStatus: 'blocked' },
  { id: 'mama', pronouns: 'she/her', nameVariants: ['Mama', 'ماما'], role: 'Mother, adult age51', voice: 'Caring practical Egyptian, limited English, short calls', hours: '07:00–22:00', voiceStatus: 'blocked' },
  { id: 'omar', pronouns: 'he/him', nameVariants: ['Omar Khaled', 'عمر'], role: 'Classmate, project partner', voice: 'Concise logistical Egyptian, exact room/times, no romantic tone', hours: '08:00–21:30; unavailable morning section', voiceStatus: 'blocked' },
  { id: 'kareem', pronouns: 'he/him', nameVariants: ['Kareem Mostafa', 'كريم'], role: 'Work coordinator, adult age29', voice: 'Human professional English, occasional Egyptian Arabic, no repeated canned praise', hours: '10:00–18:00', voiceStatus: 'blocked' },
  { id: 'laila', pronouns: 'she/her', nameVariants: ['Laila Magdy', 'ليلى'], role: 'Book-loving friend, independent Midan account/DM', voice: 'Longer gaps, practical details and dry humor', hours: '10:00–22:30' },
  { id: 'nada', pronouns: 'she/her', nameVariants: ['Nada Samir', 'ندى'], role: 'Friend who bakes and experiments with photos', voice: 'Quick self-deprecating Egyptian, informal online captions', hours: '11:00–23:00' },
];

export function enhanceDemoContent(base: DeviceContentPackage): Phase15Content {
  const c = structuredClone(base) as Phase15Content;
  c.name = 'Maya Hassan · April 2025 · realism demo';
  c.owner.phoneNumber = '010 •••• 1000';
  c.owner.email = 'maya@qamar.example';
  c.contacts = c.contacts.map((contact, index) => ({ ...contact, phone: `010 •••• ${String(1021 + index)}`, email: `${contact.id}@qamar.example` }));
  c.contacts.push({ id: 'campus', name: 'Campus District', nameAr: 'ساحة الجامعة', relationship: 'service', phone: '010 •••• 1033', email: 'editor@district.example', initials: 'CD', avatarColor: '#557b7b' }, { id: 'library', name: 'Library Square', nameAr: 'مكتبة الساحة', relationship: 'service', phone: '010 •••• 1034', email: 'loans@library.example', initials: 'LS', avatarColor: '#917747' });
  c.contacts.find(contact => contact.id === 'delivery')!.name = 'Wadi Delivery';
  c.contacts.find(contact => contact.id === 'omar')!.online = false;
  c.homeScreen.pages = [{ id: 'page-1', items: [{ type: 'widget', widgetKind: 'calendar' }, ...(['notes', 'files', 'mail', 'social', 'calendar', 'maps', 'settings', 'contacts'] as const).map(appId => ({ type: 'app' as const, appId }))] }, { id: 'page-2', items: [{ type: 'folder', folderId: 'folder-utilities' }] }];
  c.messages = threads.flatMap(thread => thread.lines.map(([senderId, at, text, unread], index): Message => ({ id: `${thread.id}-msg-${index + 1}`, conversationId: thread.id, senderId, text, createdAt: iso(at), status: unread ? 'delivered' : 'read' })));
  c.conversations = threads.map(thread => ({ id: thread.id, participantIds: thread.participants ?? ['maya', thread.contactId!], title: thread.title, titleAr: thread.titleAr, channel: thread.channel ?? 'messages', pinned: thread.pinned, messageIds: c.messages.filter(m => m.conversationId === thread.id).map(m => m.id), unreadCount: thread.lines.filter(line => line[0] !== 'maya' && line[3]).length }));
  const receipt = c.messages.find(message => message.id === 'conv-sara-msg-16')!;
  receipt.attachments = [{ id: 'attachment-sara-receipt', kind: 'image', name: 'Cafe receipt · 15 April', src: asset('receipt-render.png'), photoId: 'photo-receipt' }];
  const room = c.messages.find(message => message.id === 'conv-project-group-msg-6')!;
  room.attachments = [{ id: 'attachment-room-notice', kind: 'document', name: 'Updated seminar room.pdf', src: asset('seminar-notice-enhanced.pdf'), fileId: 'file-seminar-notice' }];
  c.messages.find(message => message.id === 'conv-project-group-msg-9')!.replyToId = 'conv-project-group-msg-7';
  c.messages.find(message => message.id === 'conv-sara-msg-11')!.reactions = ['😂'];
  // Retained English sample is explicitly a functional fallback, never an Arabic character voice.
  c.messages.find(message => message.id === 'conv-kareem-msg-3')!.attachments = [{ id: 'attachment-audio-fallback', kind: 'audio', name: 'English synthetic playback sample', src: 'assets/audio/memo-1.wav' }];

  const references = c.photos.map(photo => ({ ...photo, caption: `Saved inspiration · ${photo.caption ?? photo.alt}`, location: 'Saved licensed image', albumIds: ['album-camera-roll', 'album-inspiration'] }));
  const extra: PhotoAsset[] = [
    { id: 'photo-cafe-cups', src: asset('shot-01-cafe-cups.jpg'), alt: 'Two unfinished iced lattes and a cinnamon pastry on a worn brown cafe table', caption: 'Coffee after class', capturedAt: iso('2025-04-15T17:08'), width: 900, height: 1200, albumIds: ['album-camera-roll'], assetId: 'shot-01', placeId: 'place-1' },
    { id: 'photo-cairo-street', src: asset('cairo-street.jpg'), alt: 'Saved street reference by Martin Doudoroff, Cairo 2023', caption: 'Saved Cairo street reference · 2023', capturedAt: '2023-03-22T11:09:00+02:00', width: 960, height: 1055, albumIds: ['album-camera-roll', 'album-inspiration'], assetId: 'cairo-street' },
    { id: 'photo-cairo-night', src: asset('cairo-night.jpg'), alt: 'Saved night street reference by Vyacheslav Argenberg, Cairo 2007', caption: 'Saved Cairo night reference · 2007', capturedAt: '2007-06-14T23:56:14+03:00', width: 960, height: 640, albumIds: ['album-camera-roll', 'album-inspiration'], assetId: 'cairo-night' },
    { id: 'photo-metro-reference', src: asset('metro-interior.jpg'), alt: 'Saved empty metro carriage reference by Reem Al-Kashif, 2016', caption: 'Saved metro interior reference · 2016', capturedAt: '2016-12-09T16:11:02+02:00', width: 720, height: 1200, albumIds: ['album-camera-roll', 'album-inspiration'], assetId: 'metro-interior' },
    { id: 'photo-cairo-traffic', src: asset('cairo-traffic.jpg'), alt: 'Saved traffic reference by Tim Adams, Cairo 2019', caption: 'Saved traffic reference · 2019', capturedAt: '2019-12-24T11:13:22+02:00', width: 960, height: 434, albumIds: ['album-camera-roll', 'album-inspiration'], assetId: 'cairo-traffic' },
    { id: 'photo-receipt', src: asset('receipt-render.png'), alt: 'Original rendered Bean & Brick receipt, 15 April 17:22, 185 EGP', caption: 'Bean & Brick receipt', capturedAt: iso('2025-04-15T17:22'), width: 700, height: 1000, albumIds: ['album-camera-roll', 'album-screenshots'], assetId: 'receipt-render', placeId: 'place-1' },
    { id: 'photo-seminar-notice', src: asset('seminar-room-render.png'), alt: 'Original rendered seminar notice: Thursday 17 April 11:00–12:30, B204', caption: 'Room update · Thursday', capturedAt: iso('2025-04-15T16:10'), width: 1000, height: 700, albumIds: ['album-camera-roll', 'album-screenshots'], assetId: 'seminar-room-render', placeId: 'place-2' },
    { id: 'photo-dayra-plan', src: asset('dayra-timetable-render.png'), alt: 'Original rendered Dayra plan for Saturday coffee, arrival15:30', caption: 'Saturday route plan', capturedAt: iso('2025-04-15T18:45'), width: 700, height: 1000, albumIds: ['album-camera-roll', 'album-screenshots'], assetId: 'dayra-timetable-render', placeId: 'place-1' },
    { id: 'photo-project-chat', src: asset('shot-08-project-chat.png'), alt: 'Actual Transit project chat screenshot: Salma asks A102, Omar confirms B204, Maya shares the agreed version', caption: 'Project room update', capturedAt: iso('2025-04-16T10:42'), width: 390, height: 760, albumIds: ['album-camera-roll', 'album-screenshots'], category: 'screenshot', assetId: 'shot-08' },
    { id: 'photo-calendar-reminder', src: asset('shot-09-calendar-reminder.png'), alt: 'Actual Calendar screenshot: Transit presentation Thursday 17 April 11:00–12:30 in B204, reminder10:30 Africa/Cairo', caption: 'Thursday presentation reminder', capturedAt: iso('2025-04-16T10:42'), width: 390, height: 760, albumIds: ['album-camera-roll', 'album-screenshots'], category: 'screenshot', assetId: 'shot-09', placeId: 'place-2' },
    { id: 'video-cairo-dawn-reference', kind: 'video', src: asset('cairo-dawn-reference.mp4'), posterSrc: asset('cairo-dawn-reference-poster.jpg'), durationSeconds: 7.007, alt: 'Saved historical Cairo dawn footage by Wex Major98, 2020', caption: 'Saved dawn reference · 2020', capturedAt: iso('2020-04-16T05:30'), width: 640, height: 360, albumIds: ['album-camera-roll', 'album-videos', 'album-inspiration'], assetId: 'cairo-dawn-reference' },
    { id: 'video-desert-road-reference', kind: 'video', src: asset('desert-road-reference.mp4'), posterSrc: asset('desert-road-reference-poster.jpg'), durationSeconds: 8.015, alt: 'Saved historical desert-road footage by Faris El-Gwely, 2019', caption: 'Saved road reference · 2019', capturedAt: iso('2019-12-12T12:00'), width: 640, height: 360, albumIds: ['album-camera-roll', 'album-videos', 'album-inspiration'], assetId: 'desert-road-reference' },
  ];
  c.photos = [...references, ...extra];
  c.albums = [
    { id: 'album-camera-roll', title: 'Library', titleAr: 'المكتبة', kind: 'album', photoIds: c.photos.map(p => p.id) },
    { id: 'album-inspiration', title: 'Saved inspiration & references', titleAr: 'صور ومراجع محفوظة', kind: 'album', photoIds: c.photos.filter(p => p.albumIds.includes('album-inspiration')).map(p => p.id) },
    { id: 'album-screenshots', title: 'Documents & screenshots', titleAr: 'مستندات ولقطات شاشة', kind: 'album', photoIds: extra.filter(p => p.albumIds.includes('album-screenshots')).map(p => p.id) },
    { id: 'album-videos', title: 'Videos', titleAr: 'فيديوهات', kind: 'album', photoIds: extra.filter(p => p.kind === 'video').map(p => p.id) },
    { id: 'album-weekends', title: 'Weekends', titleAr: 'ويك إند', kind: 'album', photoIds: [] },
    { id: 'album-favorites', title: 'Favorites', titleAr: 'المفضلة', kind: 'favorites', photoIds: c.photos.filter(p => p.favorite).map(p => p.id) },
    { id: 'album-deleted', title: 'Recently Deleted', titleAr: 'المحذوفة مؤخرًا', kind: 'recently-deleted', photoIds: [] },
  ];
  c.notes = [
    { id: 'note-1', title: 'حاجات البيت', body: 'لبن\nعيش بلدي\nقهوة\nفاكهة', folderId: 'folder-personal', createdAt: iso('2025-04-14T20:15'), updatedAt: iso('2025-04-14T20:24'), pinned: true, checklist: [{ id: 'grocery-0', label: 'لبن', complete: true }, { id: 'grocery-1', label: 'عيش بلدي', complete: true }, { id: 'grocery-2', label: 'قهوة', complete: false }, { id: 'grocery-3', label: 'فاكهة', complete: false }] },
    { id: 'note-2', title: 'Presentation intro', body: 'أول سلايد: ليه اخترنا المترو؟\nبعدها أرقام الاستبيان، وبعدين عمر ياخد الاقتراحات.\nالخميس ١٧ أبريل، ١١ الصبح، B204.\nأكبر عنوان الجراف الأخير قبل ما أطبع.', folderId: 'folder-work', createdAt: iso('2025-04-13T19:18'), updatedAt: iso('2025-04-16T09:27'), pinned: true },
    { id: 'note-3', title: 'حاجات قبل الخميس', body: 'أكلم تيتة\nأشحن اللابتوب\nأرجع الهايلايتر لسلمى\nأنزل نسخة PDF من السلايدز', createdAt: iso('2025-04-14T21:50'), updatedAt: iso('2025-04-15T08:10') },
    { id: 'note-4', title: 'Books to borrow', body: 'Ask Laila about the long novel.\nReturn the library book on Friday before closing.', createdAt: iso('2025-04-12T18:22'), updatedAt: iso('2025-04-12T18:22') },
    { id: 'note-5', title: 'Saturday', body: 'Coffee with Sara · Bean & Brick\n19 April · 15:30 · 2 guests\nB&B-0419\nLeave campus station around 15:05. Route plan saved in Photos.', createdAt: iso('2025-04-15T18:41'), updatedAt: iso('2025-04-16T08:35') },
    { id: 'note-6', title: 'Kitchen shelf', body: '84cm ×32cm\nMeasure the gap next to the kettle again before buying anything.', createdAt: iso('2025-03-27T13:00'), updatedAt: iso('2025-03-27T13:00') },
    { id: 'note-7', title: 'Old rehearsal order', body: 'Old version: charts then intro. Replaced by note2.', createdAt: iso('2025-04-10T22:10'), updatedAt: iso('2025-04-13T19:20'), deletedAt: iso('2025-04-13T19:21') },
    { id: 'note-8', title: 'Private note', body: 'Ideas for Mum’s birthday:\nFlowers, chocolate cake, handwritten card. Ask Baba which day she is free.', folderId: 'folder-personal', locked: true, lockedPasscode: base.notes.find(n => n.id === 'note-8')?.lockedPasscode, createdAt: iso('2025-03-20T20:00'), updatedAt: iso('2025-04-12T17:10') },
    { id: 'note-work-footer', title: 'Footer change', body: 'Smaller logo. Keep the contact line on one row. Revised version sent to Kareem15 April 12:00.', folderId: 'folder-work', createdAt: iso('2025-04-15T11:13'), updatedAt: iso('2025-04-15T12:02') },
  ];
  c.files = c.files.map(file => file.id === 'file-receipt' ? { ...file, modifiedAt: iso('2025-04-15T17:22'), src: asset('cafe-receipt-enhanced.pdf'), sizeLabel: '2 KB', preview: 'Bean & Brick\n15 April 2025 17:22\n2 iced lattes150 EGP + pastry35 EGP\nTotal185 EGP', previewPages: [asset('cafe-receipt-enhanced-page.png')] } : file.id === 'file-journal-page' ? { ...file, lockedPasscode: '1704' } : file);
  c.files.push(
    { id: 'file-seminar-notice', name: 'Updated seminar room.pdf', kind: 'pdf', parentId: 'root-downloads', src: asset('seminar-notice-enhanced.pdf'), previewPages: [asset('seminar-notice-enhanced-page.png')], modifiedAt: iso('2025-04-15T16:10'), preview: 'Thursday 17 April 11:00–12:30, B204', sizeLabel: '2 KB' },
    { id: 'file-dayra-plan', name: 'Saturday route.png', kind: 'image', parentId: 'root-docs', src: asset('dayra-timetable-render.png'), modifiedAt: iso('2025-04-15T18:45'), preview: 'Campus station15:05 → Bean & Brick15:30', sizeLabel: '48 KB' },
  );

  c.emails = [
    { id: 'email-1', threadId: 'thread-seminar', senderName: 'Nour Institute · Department', senderEmail: 'notices@campus.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Updated seminar room — Thursday', body: 'Thursday 17 April,11:00–12:30, B204. Please bring the final slides. The previous room A102 is no longer available. The updated department notice is attached.', sentAt: iso('2025-04-15T16:00'), folder: 'inbox', unread: true, attachments: [{ id: 'mail-room-notice', name: 'Updated room notice.pdf', kind: 'pdf', sizeLabel: '2 KB', src: asset('seminar-notice-enhanced.pdf') }] },
    { id: 'email-2', threadId: 'thread-seminar', senderName: 'Maya Hassan', senderEmail: c.owner.email, recipientName: 'Nour Institute · Department', recipientEmail: 'notices@campus.example', subject: 'Re: Updated seminar room — Thursday', body: 'Thanks for the update. Our group will bring the final slides and survey charts.', sentAt: iso('2025-04-15T16:51'), folder: 'sent' },
    { id: 'email-3', threadId: 'thread-footer', senderName: 'Maya Hassan', senderEmail: c.owner.email, recipientName: 'Kareem Mostafa', recipientEmail: 'kareem@studio.example', subject: 'Revised footer — smaller logo', body: 'Hi Kareem, the footer is updated. The logo is smaller and the contact line fits on one row. Please check before the client review. Thanks, Maya', sentAt: iso('2025-04-15T12:00'), folder: 'sent' },
    { id: 'email-4', threadId: 'thread-footer', senderName: 'Kareem Mostafa', senderEmail: 'kareem@studio.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Re: Revised footer — smaller logo', body: 'Looks good, thanks. We will use this version. Review is now Sunday 20 April at14:30; the new invite follows.', sentAt: iso('2025-04-15T14:12'), folder: 'inbox', unread: false },
    { id: 'email-5', threadId: 'thread-booking', senderName: 'Bean & Brick', senderEmail: 'tables@beanandbrick.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Your table · Saturday 19 April 15:30', body: 'Reservation B&B-0419: Saturday 19 April 2025,15:30,2 guests, campus district branch. We will hold the table for15 minutes. Your booking contains no payment details. See our local page for the menu.', sentAt: iso('2025-04-16T08:30'), folder: 'inbox', unread: true },
    { id: 'email-6', threadId: 'thread-receipt', senderName: 'Bean & Brick', senderEmail: 'receipts@beanandbrick.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Receipt BB-0415-1722', body: '15 April 2025,17:22. Two iced lattes150 EGP and one cinnamon pastry35 EGP. Total185 EGP. Thank you for visiting.', sentAt: iso('2025-04-15T17:24'), folder: 'inbox', unread: false, attachments: [{ id: 'mail-receipt', name: 'Bean & Brick receipt.pdf', kind: 'pdf', sizeLabel: '2 KB', src: asset('cafe-receipt-enhanced.pdf') }] },
    { id: 'email-7', threadId: 'thread-library', senderName: 'Library Square', senderEmail: 'loans@library.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Return reminder · Friday 18 April', body: 'Your borrowed book is due Friday 18 April. Friday opening hours are10:00–14:00. Please use the desk inside the main entrance.', sentAt: iso('2025-04-15T10:02'), folder: 'inbox', unread: false },
    { id: 'email-8', threadId: 'thread-review-old', senderName: 'Kareem Mostafa', senderEmail: 'kareem@studio.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Canceled: Friday footer review', body: 'The Friday 18 April 14:30 review is canceled. Please use the new Sunday 20 April 14:30 invitation instead. No meeting on Friday.', sentAt: iso('2025-04-15T14:15'), folder: 'archive', unread: false },
    { id: 'email-9', threadId: 'thread-review-new', senderName: 'Kareem Mostafa', senderEmail: 'kareem@studio.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Updated invitation: Sunday footer review', body: 'Sunday 20 April 2025,14:30–15:00. Review the approved smaller-logo footer and collect final comments. Replaces the canceled Friday slot.', sentAt: iso('2025-04-15T14:16'), folder: 'inbox', unread: false },
    { id: 'email-10', threadId: 'thread-wadi-order', senderName: 'Wadi Store', senderEmail: 'orders@wadi.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Notebook order W-0414 · collected', body: 'Your notebook and blue pens were collected on14 April at18:05. Order W-0414 is complete. No account or payment details are included here.', sentAt: iso('2025-04-14T18:08'), folder: 'archive' },
    { id: 'email-11', threadId: 'thread-family', senderName: 'Baba', senderEmail: 'baba@qamar.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'الصور القديمة', body: 'يا مايا، بفكر أجمع صور السفر القديمة في فولدر واحد. لما تفضي بعد التسليم فكّريني نرتبهم سوا. بالتوفيق يوم الخميس.', sentAt: iso('2025-04-14T21:02'), folder: 'inbox', unread: false },
    { id: 'email-12', threadId: 'thread-draft-library', senderName: 'Maya Hassan', senderEmail: c.owner.email, recipientName: 'Library Square', recipientEmail: 'loans@library.example', subject: 'Question about Friday opening', body: 'Hello, is the returns desk open until14:00 this Friday?', sentAt: iso('2025-04-16T09:12'), folder: 'drafts' },
    { id: 'email-13', threadId: 'thread-community', senderName: 'Campus District Bulletin', senderEmail: 'editor@district.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'Saturday courtyard book swap', body: 'Community book swap Saturday 19 April,11:00–13:00 at Library Square courtyard. Bring one book in good condition. Free entry; details in the local bulletin.', sentAt: iso('2025-04-13T12:20'), folder: 'inbox', unread: false },
    { id: 'email-14', threadId: 'thread-spam', senderName: 'Weekend picks', senderEmail: 'newsletter@weekend.example', recipientName: 'Maya Hassan', recipientEmail: c.owner.email, subject: 'A little reading for the weekend', body: 'This week: a new reading list, a short walk and something homemade. You have already moved this newsletter to trash.', sentAt: iso('2025-04-10T07:30'), folder: 'trash' },
  ];

  c.browserPages = [
    { id: 'page-cairo-transit', url: 'dayra.example/campus-route', host: 'dayra.example', title: 'Dayra · Campus route', summary: 'Campus station to Bean & Brick in about25 minutes.', body: 'Walk and local shuttle plan for the fictional campus district.', accent: '#217b85', layout: 'transit', sections: [{ title: 'Route D2', body: 'Campus station → Library Square → Canal Walk → Cafe lane', rows: ['15:05 · Campus station north exit', '15:12 · Library Square', '15:22 · Canal Walk', '15:30 · Bean & Brick'] }, { title: 'Travel note', body: '2.1 km combined walking and local shuttle. Allow extra time for traffic. This is an authored plan, not live tracking.' }], links: [{ label: 'Open saved route', placeId: 'place-1' }, { label: 'Saved route sheet', fileId: 'file-dayra-plan' }, { label: 'Cafe menu', pageId: 'page-coffee' }] },
    { id: 'page-coffee', url: 'beanandbrick.example/menu', host: 'beanandbrick.example', title: 'Bean & Brick · menu', summary: 'Coffee, pastry and a small table near campus.', body: 'Coffee and bakery · Campus district ·08:00–22:00', accent: '#735541', layout: 'cafe', sections: [{ title: 'Coffee', body: 'Fresh coffee, simple drinks.', rows: ['Iced latte ·75 EGP', 'Filter coffee ·55 EGP', 'Tea ·30 EGP'] }, { title: 'Bakery', body: 'Small daily selection.', rows: ['Cinnamon pastry ·35 EGP', 'Plain croissant ·40 EGP'] }], links: [{ label: 'Reservation B&B-0419', pageId: 'page-coffee-booking' }, { label: 'Find the cafe', placeId: 'place-1' }, { label: 'Getting here', pageId: 'page-cairo-transit' }] },
    { id: 'page-coffee-booking', url: 'beanandbrick.example/reservation/bb-0419', host: 'beanandbrick.example', title: 'Bean & Brick · your table', summary: 'Saturday 19 April 15:30 ·2 guests ·B&B-0419.', body: 'Saved reservation reference. No sign-in or payment form.', accent: '#735541', layout: 'cafe', sections: [{ title: 'B&B-0419', body: 'Maya ·2 guests ·Saturday 19 April 2025 ·15:30. Campus district branch. Table held15 minutes.' }, { title: 'Need to plan the route?', body: 'Allow about25 minutes from campus station using the saved Dayra plan.' }], links: [{ label: 'Menu', pageId: 'page-coffee' }, { label: 'Dayra route', pageId: 'page-cairo-transit' }] },
    { id: 'page-university', url: 'campus.example/department/notices', host: 'campus.example', title: 'Nour Institute · Department bulletin', summary: 'Thursday seminar room updated to B204.', body: 'Student department bulletin ·15 April 2025', accent: '#2c6472', layout: 'campus', sections: [{ title: 'Transit seminar', body: 'Thursday 17 April 11:00–12:30. Room B204 replaces A102. Bring final slides and survey charts.' }, { title: 'Library', body: 'Friday opening10:00–14:00; normal weekday hours09:00–18:00.' }], links: [{ label: 'Room notice', fileId: 'file-seminar-notice' }, { label: 'Campus map', placeId: 'place-2' }, { label: 'Student discussion', pageId: 'page-forum' }] },
    { id: 'page-news', url: 'district.example/community/book-swap', host: 'district.example', title: 'District Bulletin · Courtyard book swap', summary: 'Neighbors share books at Library Square on Saturday morning.', body: 'Community desk ·13 April 2025', accent: '#8a3e3e', layout: 'news', sections: [{ title: 'Bring a book, take a book', body: 'Saturday 19 April 11:00–13:00. The courtyard beside Library Square will host a small free book swap. Volunteers ask visitors to bring books in good condition.' }, { title: 'Getting there', body: 'The courtyard is beside the library entrance. It is separate from the afternoon cafe booking.' }], links: [{ label: 'Library Square', placeId: 'place-5' }, { label: 'Local transit', pageId: 'page-cairo-transit' }] },
    { id: 'page-shop', url: 'wadi.example/orders/w-0414', host: 'wadi.example', title: 'Wadi Store · Order W-0414', summary: 'Notebook and blue pens ·collected14 April 18:05.', body: 'Saved local order record; no payment/account details.', accent: '#5268a0', layout: 'shop', sections: [{ title: 'Order items', body: 'Collected from the campus district counter.', rows: ['1 × A5 notebook', '2 × blue pens', 'Status ·Collected14 April 18:05'] }, { title: 'Store hours', body: '09:00–20:00 except Friday 12:00–18:00.' }], links: [{ label: 'Store on map', placeId: 'place-7' }, { label: 'Local bulletin', pageId: 'page-news' }] },
    { id: 'page-forum', url: 'students.example/topics/transit-seminar', host: 'students.example', title: 'Student corner · Thursday seminar', summary: 'Room update and presentation checks from the project group.', body: 'Local student discussion ·15 April 2025', accent: '#79638a', layout: 'forum', sections: [{ title: 'omar.k ·16:25', body: 'The department email says B204 now. Please do not go to A102.' }, { title: 'salma.f ·16:32', body: 'Thanks! Has anyone tested the projector connection?' }, { title: 'maya.h ·18:07', body: 'Bringing the PDF backup as well as the slides.' }], links: [{ label: 'Official bulletin', pageId: 'page-university' }, { label: 'Room notice', fileId: 'file-seminar-notice' }] },
  ];
  c.browserBookmarks = [{ id: 'bookmark-1', pageId: 'page-coffee', title: 'Bean & Brick' }, { id: 'bookmark-2', pageId: 'page-cairo-transit', title: 'Dayra campus route' }];
  c.browserHistory = [{ id: 'history-1', pageId: 'page-university', visitedAt: iso('2025-04-15T16:46') }, { id: 'history-2', pageId: 'page-coffee-booking', visitedAt: iso('2025-04-16T08:33') }];

  c.socialProfiles = [
    { id: 'maya', contactId: 'maya', name: 'Maya Hassan', handle: '@maya.h', bio: 'بين المحاضرات والشغل والقهوة', followingIds: ['sara', 'laila', 'nada', 'omar', 'campus'] },
    { id: 'sara', contactId: 'sara', name: 'Sara Hassan', handle: '@sara.h', bio: 'قهوة وكتب ومواضيع ملهاش لازمة', followingIds: ['maya', 'laila', 'nada', 'campus'] },
    { id: 'laila', contactId: 'laila', name: 'Laila Magdy', handle: '@lailam', bio: 'بقرأ ببطء وبنسى أصور', followingIds: ['maya', 'sara', 'campus'] },
    { id: 'nada', contactId: 'nada', name: 'Nada Samir', handle: '@nada.s', bio: 'تجارب في المطبخ وألوان زيادة', followingIds: ['maya', 'sara', 'laila'] },
    { id: 'omar', contactId: 'omar', name: 'Omar Khaled', handle: '@omar.k', bio: 'Mostly class notes', followingIds: ['maya', 'campus'], private: true },
    { id: 'campus', name: 'Campus District', handle: '@campus.corner', bio: 'Notices, local plans and small community events', followingIds: [] },
  ];
  const social = (id: string, authorId: string, createdAt: string, caption: string, likes: number, extra: Partial<SocialPost> = {}): SocialPost => { const profile = c.socialProfiles!.find(p => p.id === authorId)!; return { id, authorId, authorName: profile.name, authorHandle: profile.handle, avatarColor: c.contacts.find(p => p.id === authorId)?.avatarColor ?? '#557b7b', createdAt: iso(createdAt), caption, likes, comments: [], ...extra }; };
  c.socialPosts = [
    social('post-1', 'sara', '2025-04-15T18:20', 'احنا بنخرج عشان نجيب قهوة وبنرجع بعد٤ ساعات 😂', 84, { taggedIds: ['maya'], comments: [{ id: 'c1', authorName: 'Maya', text: 'المرة الجاية انتي اللي هتختاري المكان' }, { id: 'c2', authorName: 'Sara', text: 'اتفقنا' }] }),
    social('post-2', 'maya', '2025-04-14T09:10', 'Saved this desk setup for later. Mine looks nothing like it before a deadline.', 42, { imageSrc: c.photos.find(p => p.id === 'photo-10')!.src, liked: true }),
    social('post-3', 'laila', '2025-04-12T20:45', 'محاولة أقرأ فصل واحد قبل النوم. صحيت والكتاب على وشي.', 53),
    social('post-4', 'nada', '2025-04-13T15:04', 'أول كيكة متتحرقش. إنجاز يستحق بوست لوحده بصراحة.', 67, { comments: [{ id: 'c4', authorName: 'Maya', text: 'سيبيلي حتة!' }] }),
    social('post-5', 'sara', '2025-04-10T21:16', 'كل مرة أقول هنزل بدري وأفضل أدور على المفاتيح ربع ساعة.', 31),
    social('post-6', 'maya', '2025-04-09T19:28', 'ألوان محفوظة عشان المشروع، مش صورة من عندي.', 25, { imageSrc: c.photos.find(p => p.id === 'photo-18')!.src, saved: true }),
    social('post-7', 'laila', '2025-04-15T21:05', 'خلصنا اليوم أخيرااا. بكرة محتاج يبدأ بعد الضهر.', 48),
    social('post-8', 'omar', '2025-04-15T19:22', 'One more chart and we can stop calling it final_final.', 12, { visibility: 'private' }),
    social('post-9', 'maya', '2025-04-03T22:00', 'Old study checklist. Keeping this in the archive.', 8, { archived: true, visibility: 'private' }),
    social('post-10', 'sara', '2025-04-08T12:09', 'كتاب مستعمل وكوباية شاي. الخطة الوحيدة اللي مشت زي ما اتفقت.', 39, { saved: true }),
  ];
  c.socialStories = [
    { id: 'story-laila-1', authorId: 'laila', mediaSrc: asset('cairo-night.jpg'), mediaKind: 'photo', caption: 'مرجع قديم لإضاءة الشارع، محفوظ من زمان', createdAt: iso('2025-04-15T21:10'), expiresAt: iso('2025-04-16T21:10'), durationSeconds: 7 },
    { id: 'story-sara-1', authorId: 'sara', mediaSrc: asset('dayra-timetable-render.png'), mediaKind: 'photo', caption: 'السبت٣ ونص بقى، من غير تأخير 😂', createdAt: iso('2025-04-16T09:10'), expiresAt: iso('2025-04-17T09:10'), durationSeconds: 7 },
    { id: 'story-maya-1', authorId: 'maya', mediaSrc: asset('seminar-room-render.png'), mediaKind: 'photo', caption: 'آخر تعديل للقاعة، يارب آخر تعديل بجد', createdAt: iso('2025-04-15T18:14'), expiresAt: iso('2025-04-16T18:14'), durationSeconds: 6, highlight: true },
  ];
  c.mapPlaces = [
    { id: 'place-1', name: 'Bean & Brick', category: 'Cafe', address: 'Cafe lane · campus district', x: 72, y: 62, favorite: true },
    { id: 'place-2', name: 'Nour Institute · B204', category: 'University', address: 'Campus north court', x: 28, y: 31, favorite: true },
    { id: 'place-3', name: 'Seventeen Bakery', category: 'Bakery', address: 'Library lane · campus district', x: 50, y: 64 },
    { id: 'place-4', name: 'Campus Station', category: 'Transit', address: 'North exit · station square', x: 20, y: 54, favorite: true },
    { id: 'place-5', name: 'Library Square', category: 'Library', address: 'Courtyard entrance · campus district', x: 43, y: 45, favorite: true },
    { id: 'place-6', name: 'Canal Walk', category: 'Park', address: 'East bank path · campus district', x: 65, y: 48 },
    { id: 'place-7', name: 'Wadi Store', category: 'Shop', address: 'Market lane · campus district', x: 36, y: 72 },
  ];
  c.mapRoutes = [
    { id: 'route-coffee', fromPlaceId: 'place-4', toPlaceId: 'place-1', mode: 'shuttle', durationMinutes: 25, distanceKm: 2.1, points: [{ x: 20, y: 54 }, { x: 20, y: 45 }, { x: 43, y: 45 }, { x: 65, y: 45 }, { x: 65, y: 62 }, { x: 72, y: 62 }] },
    { id: 'route-seminar', fromPlaceId: 'place-4', toPlaceId: 'place-2', mode: 'walk', durationMinutes: 12, distanceKm: 0.8, points: [{ x: 20, y: 54 }, { x: 20, y: 31 }, { x: 28, y: 31 }] },
  ];
  c.mapVisits = [
    { id: 'visit-cafe-apr15', placeId: 'place-1', arrivedAt: iso('2025-04-15T16:55'), departedAt: iso('2025-04-15T18:30') },
    { id: 'visit-campus-apr15', placeId: 'place-2', arrivedAt: iso('2025-04-15T09:04'), departedAt: iso('2025-04-15T15:43') },
    { id: 'visit-store-apr14', placeId: 'place-7', arrivedAt: iso('2025-04-14T17:58'), departedAt: iso('2025-04-14T18:07') },
  ];
  c.calendarEvents = [
    { id: 'event-1', title: 'Transit presentation', location: 'Nour Institute · B204', placeId: 'place-2', startsAt: iso('2025-04-17T11:00'), endsAt: iso('2025-04-17T12:30'), calendar: 'university', color: '#4778ad', reminderMinutes: 30, notes: 'Room B204 replaces A102. Final slides, survey charts and PDF backup.' },
    { id: 'event-2', title: 'Coffee with Sara', location: 'Bean & Brick', placeId: 'place-1', startsAt: iso('2025-04-19T15:30'), endsAt: iso('2025-04-19T17:00'), calendar: 'personal', color: '#b86d4a', reminderMinutes: 30, notes: '2 guests ·B&B-0419 ·Dayra route leaves campus station 15:05.' },
    { id: 'event-3', title: 'Dentist appointment', location: 'District clinic', startsAt: iso('2025-04-22T18:00'), endsAt: iso('2025-04-22T18:45'), calendar: 'personal', color: '#4b8977', reminderMinutes: 60 },
    { id: 'event-library', title: 'Return library book', location: 'Library Square', placeId: 'place-5', startsAt: iso('2025-04-18T11:00'), endsAt: iso('2025-04-18T11:20'), calendar: 'personal', color: '#a47e42', reminderMinutes: 30, notes: 'Friday returns desk closes14:00.' },
    { id: 'event-work-cancelled', title: 'Footer review · canceled', startsAt: iso('2025-04-18T14:30'), endsAt: iso('2025-04-18T15:00'), calendar: 'work', color: '#7c7e86', status: 'cancelled', notes: 'Moved to Sunday 20 April 14:30. No Friday meeting.' },
    { id: 'event-work-review', title: 'Footer review', startsAt: iso('2025-04-20T14:30'), endsAt: iso('2025-04-20T15:00'), calendar: 'work', color: '#8a669a', status: 'scheduled', previousStartsAt: iso('2025-04-18T14:30'), reminderMinutes: 15, notes: 'Review smaller-logo footer with Kareem. Replaces Friday invite.' },
    { id: 'event-past-cafe', title: 'Coffee after class', location: 'Bean & Brick', placeId: 'place-1', startsAt: iso('2025-04-15T16:55'), endsAt: iso('2025-04-15T18:30'), calendar: 'personal', color: '#b86d4a', notes: 'Sara ·receipt185 EGP at17:22.' },
    { id: 'event-mama-birthday', title: 'Mama’s birthday', startsAt: iso('2025-04-23T00:00'), endsAt: iso('2025-04-24T00:00'), calendar: 'personal', color: '#ad6585', allDay: true, reminderMinutes: 720 },
    { id: 'event-book-swap', title: 'Courtyard book swap', location: 'Library Square', placeId: 'place-5', startsAt: iso('2025-04-19T11:00'), endsAt: iso('2025-04-19T13:00'), calendar: 'personal', color: '#60844e', notes: 'Optional morning event; separate from afternoon coffee.' },
  ];
  c.callHistory = [
    { id: 'call-1', contactId: 'mama', direction: 'incoming', startedAt: iso('2025-04-14T20:10'), durationSeconds: 162 },
    { id: 'call-2', contactId: 'sara', direction: 'outgoing', startedAt: iso('2025-04-15T16:50'), durationSeconds: 42 },
    { id: 'call-3', contactId: 'omar', direction: 'missed', startedAt: iso('2025-04-16T09:06'), durationSeconds: 0 },
    { id: 'call-4', contactId: 'baba', direction: 'incoming', startedAt: iso('2025-04-15T20:31'), durationSeconds: 281 },
    { id: 'call-5', contactId: 'kareem', direction: 'outgoing', startedAt: iso('2025-04-15T11:12'), durationSeconds: 95 },
    { id: 'call-6', contactId: 'laila', direction: 'missed', startedAt: iso('2025-04-13T18:24'), durationSeconds: 0 },
    { id: 'call-7', contactId: 'mariam', direction: 'incoming', startedAt: iso('2025-04-12T19:04'), durationSeconds: 432 },
    { id: 'call-8', contactId: 'sara', direction: 'incoming', startedAt: iso('2025-04-11T21:17'), durationSeconds: 612 },
    { id: 'call-9', contactId: 'mama', direction: 'outgoing', startedAt: iso('2025-04-10T16:43'), durationSeconds: 79 },
    { id: 'call-10', contactId: 'youssef', direction: 'outgoing', startedAt: iso('2025-04-10T13:59'), durationSeconds: 121 },
  ].map(item => ({ ...item, direction: item.direction as 'incoming' | 'outgoing' | 'missed' })).sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
  c.voiceMemos = c.voiceMemos.map(memo => { const actual = measuredBaselineAudio.find(m => m.id === memo.id); return { ...memo, ...(actual ? { durationSeconds: actual.durationSeconds, waveform: [...actual.waveform] } : {}), title: `English synthetic sample · ${memo.title}` }; });
  c.notifications = [{ id: 'notification-1', appId: 'messages', title: 'Sara Hassan', body: 'بصي الإيصال ده 😂', createdAt: iso('2025-04-16T09:42'), conversationId: 'conv-sara' }, { id: 'notification-2', appId: 'calendar', title: 'Presentation tomorrow', body: 'Thursday 17 April 11:00 ·B204', createdAt: iso('2025-04-16T08:00') }];
  return c;
}

export function buildChronology(content: Phase15Content) {
  const entries: { id: string; type: string; actor: string; at: string; placeId?: string; links: string[] }[] = [];
  for (const m of content.messages) entries.push({ id: m.id, type: 'message', actor: m.senderId, at: m.createdAt, links: [m.conversationId, ...(m.replyToId ? [m.replyToId] : [])] });
  for (const p of content.photos) entries.push({ id: p.id, type: p.kind === 'video' ? 'video' : 'photo', actor: p.assetId ? 'source-author-or-original-render' : 'licensed-inspiration', at: p.capturedAt, placeId: p.placeId, links: [p.assetId ?? p.src] });
  for (const e of content.emails) entries.push({ id: e.id, type: 'mail', actor: e.senderEmail, at: e.sentAt, links: [e.threadId] });
  for (const e of content.calendarEvents) entries.push({ id: e.id, type: 'appointment', actor: 'maya', at: e.startsAt, placeId: e.placeId, links: [] });
  for (const p of content.socialPosts) entries.push({ id: p.id, type: 'post', actor: p.authorId, at: p.createdAt, links: p.taggedIds ?? [] });
  for (const s of content.socialStories ?? []) entries.push({ id: s.id, type: 'story', actor: s.authorId, at: s.createdAt, links: [s.mediaSrc] });
  for (const n of content.notes) entries.push({ id: n.id, type: 'note', actor: 'maya', at: n.updatedAt, links: [] });
  for (const f of content.files) entries.push({ id: f.id, type: 'file', actor: 'maya', at: f.modifiedAt, links: f.parentId ? [f.parentId] : [] });
  for (const call of content.callHistory) entries.push({ id: call.id, type: 'call', actor: call.contactId, at: call.startedAt, links: [] });
  for (const visit of content.mapVisits ?? []) entries.push({ id: visit.id, type: 'visit', actor: 'maya', at: visit.arrivedAt, placeId: visit.placeId, links: [visit.departedAt] });
  return entries.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

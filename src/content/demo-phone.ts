import type { DeviceContentPackage, Message, PhotoAsset } from './types';

const avatarColors = ['#2f6f74', '#8f5b46', '#6f5b8d', '#b97953', '#44708c', '#8f7550', '#a15c72', '#4b7d63', '#7b5a77', '#b07a3d', '#4f6687', '#92705e'];

export const demoContacts = [
  ['sara', 'Sara Hassan', 'سارة حسن', 'friend', '010 5550 1021', 'SH'],
  ['omar', 'Omar Khaled', 'عمر خالد', 'university', '010 5550 1022', 'OK'],
  ['mariam', 'Mariam Adel', 'مريم عادل', 'friend', '010 5550 1023', 'MA'],
  ['youssef', 'Youssef Nabil', 'يوسف نبيل', 'friend', '010 5550 1024', 'YN'],
  ['salma', 'Salma Fathy', 'سلمى فتحي', 'university', '010 5550 1025', 'SF'],
  ['mama', 'Mama', 'ماما', 'family', '010 5550 1026', 'م'],
  ['baba', 'Baba', 'بابا', 'family', '010 5550 1027', 'ب'],
  ['nada', 'Nada Samir', 'ندى سمير', 'friend', '010 5550 1028', 'NS'],
  ['kareem', 'Kareem Mostafa', 'كريم مصطفى', 'work', '010 5550 1029', 'KM'],
  ['laila', 'Laila Magdy', 'ليلى مجدي', 'friend', '010 5550 1030', 'LM'],
  ['ahmed', 'Ahmed Rashed', 'أحمد راشد', 'university', '010 5550 1031', 'AR'],
  ['delivery', 'Wadi Delivery', 'وادي للتوصيل', 'service', '010 5550 1032', 'WD'],
].map(([id, name, nameAr, relationship, phone, initials], index) => ({
  id, name, nameAr, relationship: relationship as 'family' | 'friend' | 'university' | 'work' | 'service', phone, initials, avatarColor: avatarColors[index], favorite: ['sara', 'mama', 'omar'].includes(id), online: ['sara', 'mariam', 'laila'].includes(id),
}));

const ownerId = 'maya';
const conversationSeeds: Record<string, { contactId: string; title: string; titleAr: string; lines: string[] }> = {
  'conv-sara': { contactId: 'sara', title: 'Sara Hassan', titleAr: 'سارة حسن', lines: ['صباح الخير يا ميرو ☀️', 'صباح النور! نروح المعادي بعد المحاضرة؟', 'آه يلا، أنا محتاجة قهوة حلوة', 'في مكان جديد جنب المترو، شكله تحفة', 'تمام ابعتيلي اللوكيشن لما توصلي', 'أنا هخلص ٣ ونص، متتأخريش بقى', 'ولا يهمك، جايبالك الكوكيز اللي بتحبيه', 'يا سلام عليكي ❤️', 'بعتلك الصورة اللي خدناها امبارح', 'طلعت حلوة أوي!'] },
  'conv-omar': { contactId: 'omar', title: 'Omar Khaled', titleAr: 'عمر خالد', lines: ['فاكرة عرض المشروع؟', 'أيوة براجع الجزء بتاعي دلوقتي', 'الدكتور غير الديدلاين ليوم الخميس', 'بجد؟ طب لازم نقسم السلايدز تاني', 'أنا أعمل المقدمة والنتايج', 'وأنا هظبط الداتا والجرافات', 'اتفقنا، هبعتلك نسخة قبل ١٠', 'وصلت، شكراً يا بطل', 'معلش هتأخر شوية عندي سيكشن', 'ولا يهمك، بالتوفيق'] },
  'conv-mariam': { contactId: 'mariam', title: 'Mariam Adel', titleAr: 'مريم عادل', lines: ['إيه الأخبار؟ مختفية ليه', 'بشتغل على البرزنتيشن ومتوترة شوية', 'انتي قدها والله', 'نحتفل بعد التسليم؟', 'طبعاً، بيتزا و movie night', 'اختاري الفيلم المرة دي', 'هشوف حاجة خفيفة كده', 'خلاص السبت عندي', 'تم ❤️', 'مستنياكي'] },
  'conv-youssef': { contactId: 'youssef', title: 'Youssef Nabil', titleAr: 'يوسف نبيل', lines: ['اللابتوب بتاعك لسه بيهنج؟', 'آه بس أقل من الأول', 'جربي تعملي update للويندوز', 'عملته وفرق فعلاً', 'عاش، كده تمام', 'هتكوني في الكلية بكرة؟', 'بعد الضهر آه', 'نشرب حاجة في الكافيتريا؟', 'ماشي ابقى كلمني', 'حاضر'] },
  'conv-salma': { contactId: 'salma', title: 'Salma Fathy', titleAr: 'سلمى فتحي', lines: ['ممكن تبعتيلي لينك التسجيل؟', 'ثانية واحدة اهو', 'شكراً يا سلمى', 'العفو يا قمر', 'الامتحان شكله هيبقى طويل', 'نذاكر سوا الخميس؟', 'فكرة حلوة، الساعة ٦؟', 'تمام عند المكتبة', 'هاتِ هايلايترز زيادة', 'حاضر 😄'] },
  'conv-mama': { contactId: 'mama', title: 'Mama', titleAr: 'ماما', lines: ['صحيتي يا حبيبتي؟', 'آه يا ماما، نازلة كمان شوية', 'متنسيش تاخدي الجاكيت الجو برد', 'حاضر، انتي عايزة حاجة من بره؟', 'هاتيلنا لبن وخبز لو سمحتي', 'حاضر يا ست الكل', 'ربنا يخليكي ليا', 'ويخليكي يا ماما', 'كلي كويس بس', 'حاضر والله'] },
  'conv-baba': { contactId: 'baba', title: 'Baba', titleAr: 'بابا', lines: ['بعتلك مصاريف الشهر', 'وصلت يا بابا شكراً', 'لو احتجتي حاجة قولي', 'تمام، ربنا يخليك', 'العربية في الصيانة بكرة', 'خلي بالك من المشوار', 'حاضر', 'طمني لما توصلي', 'وصلت خلاص', 'تمام يا بطلة'] },
  'conv-nada': { contactId: 'nada', title: 'Nada Samir', titleAr: 'ندى سمير', lines: ['شوفتِ الستوري بتاعتي؟', 'آه الصور جميلة أوي', 'عايزة أكرر اليوم ده', 'نكررها قريب إن شاء الله', 'نجيب آيس كريم المرة الجاية', 'اختيار موفق جداً', 'هحجز الجمعة', 'ابعتِلي الوقت', 'تم يا فندم', 'ضحكتيني 😂'] },
  'conv-kareem': { contactId: 'kareem', title: 'Kareem Mostafa', titleAr: 'كريم مصطفى', lines: ['Reminder: standup at 10', 'Thanks, I am joining from home', 'The new brief is in Drive', 'I will review it before lunch', 'Client moved the call to 2:30', 'Got it, updating the calendar', 'Can you check the footer?', 'Yes, looks good now', 'Great, have a good evening', 'You too!'] },
  'conv-laila': { contactId: 'laila', title: 'Laila Magdy', titleAr: 'ليلى مجدي', lines: ['وحشاني يا بنتي', 'وانتي كمان، نخرج إمتى؟', 'الأربع مناسب؟', 'مناسب جداً بعد الشغل', 'نروح الزمالك ولا مصر الجديدة؟', 'الزمالك أحسن والجو لطيف', 'خلاص اتفقنا', 'هحجز المكان', 'يا سلام', 'أشوفك هناك'] },
};

const baseDate = new Date('2025-04-16T08:00:00+02:00');
export const demoMessages: Message[] = Object.entries(conversationSeeds).flatMap(([conversationId, seed], conversationIndex) => seed.lines.map((text, index) => {
  const createdAt = new Date(baseDate.getTime() - (10 - conversationIndex) * 86400000 + index * 10 * 60 * 1000).toISOString();
  return { id: `${conversationId}-msg-${index + 1}`, conversationId, senderId: index % 2 === 0 ? seed.contactId : ownerId, text, textAr: /[\u0600-\u06FF]/.test(text) ? text : undefined, createdAt, status: index < seed.lines.length - 2 ? 'read' : 'delivered', replyToId: index === 3 ? `${conversationId}-msg-3` : undefined, reactions: index === 7 && conversationIndex === 0 ? ['❤️'] : undefined };
}));

// Stock photographs are set inside a fictional personal library. Exact sources are in docs/assets.md.
const gallerySeeds = [
  [
    "Morning coffee",
    "Three cups of coffee held over a table",
    900,
    600
  ],
  [
    "Ideas before class",
    "An open notebook and pen on a desk",
    900,
    676
  ],
  [
    "Sunset wallpaper",
    "A sunset over layered mountain ridges",
    900,
    600
  ],
  [
    "Travel inspiration",
    "Colorful houses overlooking the sea",
    900,
    1355
  ],
  [
    "All the greens",
    "A close-up of green fern leaves",
    900,
    1349
  ],
  [
    "Our quiet coffee corner",
    "A cafe interior with wooden tables",
    900,
    595
  ],
  [
    "Dinner ideas",
    "A colorful freshly prepared meal",
    900,
    600
  ],
  [
    "Sea at sunset",
    "Small waves beneath a pink sunset",
    900,
    1350
  ],
  [
    "Library afternoon",
    "Bookshelves filled with books",
    900,
    528
  ],
  [
    "Study desk, finally tidy",
    "A notebook and laptop on a work desk",
    900,
    600
  ],
  [
    "Sea day",
    "A sandy beach and clear blue water",
    900,
    598
  ],
  [
    "Flowers for Mum",
    "Yellow flowers against a blue sky",
    900,
    600
  ],
  [
    "Looking up",
    "Glass buildings against the sky",
    900,
    600
  ],
  [
    "Bakery stop",
    "Freshly baked bread",
    900,
    599
  ],
  [
    "Tried a new recipe",
    "A bowl of pasta with fresh vegetables",
    900,
    601
  ],
  [
    "Neighbourhood cat",
    "A cat looking toward the camera",
    900,
    619
  ],
  [
    "Practice break",
    "Piano keys photographed up close",
    900,
    600
  ],
  [
    "Saved for a future trip",
    "Mountains beneath a starry sky",
    900,
    601
  ],
  [
    "Presentation notes",
    "A notebook on a study table",
    900,
    600
  ],
  [
    "Slow Saturday breakfast",
    "Breakfast toast with fresh fruit",
    900,
    1164
  ],
  [
    "Walk after the rain",
    "Sunlight falling through a forest",
    900,
    599
  ],
  [
    "Blue all the way",
    "The ocean stretching to the horizon",
    900,
    600
  ],
  [
    "Cosy corner",
    "A comfortable living room interior",
    900,
    675
  ],
  [
    "Wallpaper ideas",
    "A dramatic mountain landscape",
    900,
    600
  ]
] as const;
export const demoPhotos: PhotoAsset[] = gallerySeeds.map(([caption, alt, width, height], index) => ({
  id: `photo-${index + 1}`,
  src: `assets/photos/photo-${String(index + 1).padStart(2, '0')}.jpg`,
  alt, caption,
  capturedAt: new Date(baseDate.getTime() - index * 86400000).toISOString(),
  location: [2, 3, 17, 20, 23].includes(index) ? 'Saved travel inspiration' : [7, 10, 21].includes(index) ? 'Ain Sokhna · fictional album' : 'Cairo · fictional album',
  albumIds: ['album-camera-roll', ...(index % 2 === 0 ? ['album-weekends'] : [])], favorite: index % 7 === 0,
  width, height,
}));

demoMessages.find(message => message.id === 'conv-sara-msg-9')!.attachments = [{ id: 'attachment-sara-photo', kind: 'image', name: 'Coffee together.jpg', src: demoPhotos[0].src }];
demoMessages.find(message => message.id === 'conv-omar-msg-7')!.attachments = [{ id: 'attachment-omar-document', kind: 'document', name: 'Seminar notes.pdf', src: 'assets/documents/seminar-notes.pdf', sizeLabel: '2 KB' }];
demoMessages.find(message => message.id === 'conv-mama-msg-7')!.attachments = [{ id: 'attachment-mama-audio', kind: 'audio', name: 'Voice message', src: 'assets/audio/memo-3.wav', durationSeconds: 10 }];

export const demoContent: DeviceContentPackage = {
  schemaVersion: 1,
  id: 'maya-hassan-phone',
  name: 'Maya Hassan · April 2025',
  owner: { id: ownerId, displayName: 'Maya Hassan', displayNameAr: 'مايا حسن', initials: 'MH', phoneNumber: '010 5550 1000', email: 'maya.hassan@example.com', city: 'Cairo' },
  system: { startedAt: '2025-04-16T10:42:00+02:00', locale: 'en-EG', timezone: 'Africa/Cairo' },
  appearance: { wallpaper: demoPhotos[2].src, lockScreenWallpaper: demoPhotos[0].src, accent: '#6c5ce7', defaultMode: 'light' },
  settings: { language: 'en', brightness: 0.92, volume: 0.65, wifi: true, bluetooth: true, airplaneMode: false, doNotDisturb: false, rotationLock: true, flashlight: false, virtualBattery: 76, fictionalPasscode: '0426' },
  apps: [
    ['messages', 'Messages', 'الرسائل', '✉', '#2f9e6f'], ['photos', 'Photos', 'الصور', '◉', '#e47f54'], ['notes', 'Notes', 'الملاحظات', '▤', '#e2b93b'], ['files', 'Files', 'الملفات', '▣', '#4c8dd9'], ['phone', 'Phone', 'الهاتف', '⌕', '#51ad74'], ['contacts', 'Contacts', 'جهات الاتصال', '♙', '#6a88bc'], ['mail', 'Mail', 'البريد', '✉', '#5d83d0'], ['browser', 'Browser', 'المتصفح', '◌', '#4b9ac8'], ['social', 'Midan', 'ميدان', '◎', '#e05d7a'], ['maps', 'Maps', 'الخرائط', '⌖', '#57a68b'], ['voice-memos', 'Voice Memos', 'المذكرات الصوتية', '◖', '#c06b8b'], ['calendar', 'Calendar', 'التقويم', '▦', '#d95f59'], ['clock', 'Clock', 'الساعة', '◷', '#525a73'], ['calculator', 'Calculator', 'الحاسبة', '⊞', '#50586e'], ['settings', 'Settings', 'الإعدادات', '⚙', '#697385'],
  ].map(([id, label, labelAr, icon, tint]) => ({ id: id as DeviceContentPackage['apps'][number]['id'], label: { en: label, ar: labelAr }, icon, tint })),
  homeScreen: { folders: [{ id: 'folder-utilities', title: { en: 'Utilities', ar: 'أدوات' }, appIds: ['calculator', 'clock', 'voice-memos'] }], pages: [{ id: 'page-1', items: [{ type: 'widget', widgetKind: 'calendar', title: { en: 'Wednesday, 16 April' } }, ...['messages', 'photos', 'notes', 'files', 'phone', 'mail', 'browser', 'social'].map((appId) => ({ type: 'app' as const, appId: appId as DeviceContentPackage['apps'][number]['id'] }))] }, { id: 'page-2', items: [...['maps', 'calendar', 'settings', 'contacts'].map((appId) => ({ type: 'app' as const, appId: appId as DeviceContentPackage['apps'][number]['id'] })), { type: 'folder' as const, folderId: 'folder-utilities' }] }], dock: ['phone', 'messages', 'browser', 'photos'] },
  contacts: demoContacts,
  conversations: Object.entries(conversationSeeds).map(([id, seed], index) => ({ id, participantIds: [seed.contactId, ownerId], title: seed.title, titleAr: seed.titleAr, messageIds: demoMessages.filter((message) => message.conversationId === id).map((message) => message.id), unreadCount: index % 3 === 0 ? 2 : 0, pinned: index < 2, predefinedReplies: seed.contactId === 'kareem' ? ['Thanks! I will take a look.', 'Sounds good, see you then.'] : ['تمام، أشوفك قريب ❤️', 'حاضر، هكلمك بعد المحاضرة.'] })),
  messages: demoMessages,
  photos: demoPhotos,
  albums: [{ id: 'album-camera-roll', title: 'Camera Roll', photoIds: demoPhotos.map((photo) => photo.id), kind: 'album' }, { id: 'album-weekends', title: 'Weekends', titleAr: 'ويك إند', photoIds: demoPhotos.filter((_, i) => i % 2 === 0).map((photo) => photo.id), kind: 'album' }, { id: 'album-favorites', title: 'Favorites', photoIds: demoPhotos.filter((photo) => photo.favorite).map((photo) => photo.id), kind: 'favorites' }, { id: 'album-deleted', title: 'Recently Deleted', photoIds: [], kind: 'recently-deleted' }],
  notes: [
    { id: 'note-1', folderId: 'folder-personal', title: 'Grocery list', body: 'لبن\nعيش بلدي\nقهوة\nفاكهة', createdAt: '2025-04-12T09:00:00+02:00', updatedAt: '2025-04-12T09:00:00+02:00', pinned: true, checklist: ['لبن', 'عيش بلدي', 'قهوة', 'فاكهة'].map((label, i) => ({ id: `grocery-${i}`, label, complete: i < 2 })) },
    { id: 'note-2', folderId: 'folder-work', title: 'Project ideas', body: 'Keep the intro short. Add one real example from Cairo transit.', createdAt: '2025-04-10T19:00:00+02:00', updatedAt: '2025-04-15T12:30:00+02:00' },
    { id: 'note-3', title: 'Things to remember', body: 'Call Teta on Thursday. Bring the blue folder.', createdAt: '2025-04-08T08:00:00+02:00', updatedAt: '2025-04-08T08:00:00+02:00' },
    { id: 'note-4', title: 'Book recommendations', body: 'The Midnight Library\nThe House in the Cerulean Sea', createdAt: '2025-04-05T16:00:00+02:00', updatedAt: '2025-04-05T16:00:00+02:00' },
    { id: 'note-5', title: 'Weekend plan', body: 'Saturday: breakfast with Sara, finish slides, sunset walk.', createdAt: '2025-04-02T11:00:00+02:00', updatedAt: '2025-04-14T18:15:00+02:00' },
    { id: 'note-6', title: 'Measurements', body: 'Kitchen shelf: 84cm × 32cm', createdAt: '2025-03-27T13:00:00+02:00', updatedAt: '2025-03-27T13:00:00+02:00' },
    { id: 'note-7', title: 'Ideas for Mum’s birthday', body: 'Flowers, chocolate cake, handwritten card.', createdAt: '2025-03-20T20:00:00+02:00', updatedAt: '2025-03-20T20:00:00+02:00' },
    { id: 'note-8', folderId: 'folder-personal', locked: true, lockedPasscode: '0426', title: 'Arabic phrases', body: 'بكرة أحلى\nربنا يسهل\nولا يهمك', createdAt: '2025-03-17T17:00:00+02:00', updatedAt: '2025-03-17T17:00:00+02:00' },
  ],
  noteFolders: [{ id: 'folder-personal', name: 'Personal', nameAr: 'شخصي' }, { id: 'folder-work', name: 'Work & study', nameAr: 'شغل ودراسة' }],
  files: [
    { id: 'root-docs', name: 'On My Phone', kind: 'folder', modifiedAt: '2025-04-16T08:00:00+02:00' }, { id: 'root-downloads', name: 'Downloads', kind: 'folder', modifiedAt: '2025-04-15T14:20:00+02:00' }, { id: 'file-receipt', name: 'cafe-receipt.pdf', kind: 'pdf', parentId: 'root-downloads', sizeLabel: '248 KB', modifiedAt: '2025-04-14T18:40:00+02:00', preview: 'Bean & Brick · 185 EGP', src: 'assets/documents/cafe-receipt.pdf' }, { id: 'file-slides', name: 'Transit presentation.pptx', kind: 'document', parentId: 'root-docs', sizeLabel: '3.2 MB', modifiedAt: '2025-04-15T12:30:00+02:00', preview: 'Cairo transit presentation\n1. Everyday routes\n2. A student journey\n3. Better connections\nSeminar: Thursday, B204.', src: 'assets/documents/seminar-notes.pdf' }, { id: 'file-itinerary', name: 'Ain Sokhna weekend.txt', kind: 'text', parentId: 'root-docs', sizeLabel: '4 KB', modifiedAt: '2025-04-11T10:00:00+02:00', preview: 'Friday · 08:00 · leave Cairo\n09:30 · breakfast near the beach\n18:00 · sunset walk\nSaturday · 16:00 · drive home', src: 'assets/documents/weekend-plan.txt' }, { id: 'file-photo', name: 'IMG_0420.jpg', kind: 'image', parentId: 'root-docs', sizeLabel: '2.1 MB', modifiedAt: '2025-04-10T17:50:00+02:00', preview: demoPhotos[0].src, src: demoPhotos[0].src }, { id: 'file-locked', name: 'Old journal', kind: 'folder', parentId: 'root-docs', modifiedAt: '2025-03-12T21:00:00+02:00', locked: true, lockedPasscode: '0426' }, { id: 'file-cv', name: 'Maya Hassan CV.pdf', kind: 'pdf', parentId: 'root-docs', sizeLabel: '1.1 MB', modifiedAt: '2025-03-05T16:15:00+02:00', src: 'assets/documents/maya-cv.pdf', preview: 'Maya Hassan\nMedia student and junior designer\nmaya.hassan@example.com\nCairo University - student projects and visual communication.' },
    { id: 'file-journal-page', name: 'A good day.txt', kind: 'text', parentId: 'file-locked', modifiedAt: '2025-03-12T21:00:00+02:00', preview: 'A slow walk, good coffee, and a call with Mum. Remember the small things.', locked: true, lockedPasscode: '0426' },
  ],
  emails: [
  {
    "id": "email-1",
    "threadId": "thread-1",
    "senderName": "Cairo University",
    "senderEmail": "notices@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Updated seminar room",
    "body": "The room for Thursday’s transit seminar has changed to B204. Please bring your presentation notes.",
    "sentAt": "2025-04-16T08:00:00+02:00",
    "folder": "inbox",
    "unread": true
  },
  {
    "id": "email-2",
    "threadId": "thread-2",
    "senderName": "Kareem Mostafa",
    "senderEmail": "kareem@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Quick review before lunch",
    "body": "Can you review the final slide before lunch? The footer needs the same spacing as the opening slide.",
    "sentAt": "2025-04-15T08:00:00+02:00",
    "folder": "inbox",
    "unread": true
  },
  {
    "id": "email-3",
    "threadId": "thread-3",
    "senderName": "Nile Market",
    "senderEmail": "orders@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Your order is ready",
    "body": "Your milk, coffee and fruit order is ready for pickup. Collection reference: NM-204.",
    "sentAt": "2025-04-14T08:00:00+02:00",
    "folder": "archive",
    "unread": false
  },
  {
    "id": "email-4",
    "threadId": "thread-4",
    "senderName": "Sara Hassan",
    "senderEmail": "sara@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Photos from Saturday",
    "body": "I loved our coffee break. The full album is attached. Let us go again after the presentation!",
    "sentAt": "2025-04-13T08:00:00+02:00",
    "folder": "inbox",
    "unread": false,
    "attachments": [
      {
        "id": "mail-photo-1",
        "name": "Coffee together.jpg",
        "kind": "image",
        "sizeLabel": "76 KB",
        "src": "assets/photos/photo-01.jpg"
      }
    ]
  },
  {
    "id": "email-5",
    "threadId": "thread-5",
    "senderName": "Mum",
    "senderEmail": "mama@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Dinner at 8?",
    "body": "مستنياكي على العشا يا حبيبتي. هعمل المكرونة اللي بتحبيها، متتأخريش.",
    "sentAt": "2025-04-12T08:00:00+02:00",
    "folder": "inbox",
    "unread": false
  },
  {
    "id": "email-6",
    "threadId": "thread-6",
    "senderName": "Maya Hassan",
    "senderEmail": "maya.hassan@example.com",
    "recipientName": "Omar Khaled",
    "recipientEmail": "omar@example.com",
    "subject": "Re: Transit presentation",
    "body": "Hi Omar, here are the notes for our presentation. I will take the introduction and the Cairo route example.",
    "sentAt": "2025-04-11T08:00:00+02:00",
    "folder": "sent",
    "unread": false,
    "attachments": [
      {
        "id": "mail-seminar-1",
        "name": "Seminar notes.pdf",
        "kind": "pdf",
        "sizeLabel": "2 KB",
        "src": "assets/documents/seminar-notes.pdf"
      }
    ]
  },
  {
    "id": "email-7",
    "threadId": "thread-7",
    "senderName": "Maya Hassan",
    "senderEmail": "maya.hassan@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Questions for the seminar",
    "body": "Ask about the survey sample and which bus routes to include. Check the room number before sending.",
    "sentAt": "2025-04-10T08:00:00+02:00",
    "folder": "drafts",
    "unread": false
  },
  {
    "id": "email-8",
    "threadId": "thread-8",
    "senderName": "Bean & Brick",
    "senderEmail": "hello@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Your table on Saturday",
    "body": "Your table for two is reserved for Saturday 19 April at 15:30. Looking forward to seeing you.",
    "sentAt": "2025-04-09T08:00:00+02:00",
    "folder": "inbox",
    "unread": false
  },
  {
    "id": "email-9",
    "threadId": "thread-9",
    "senderName": "Cairo Library",
    "senderEmail": "library@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Book return reminder",
    "body": "The two books you borrowed are due on 24 April. You can renew them at the library desk.",
    "sentAt": "2025-04-08T08:00:00+02:00",
    "folder": "inbox",
    "unread": false
  },
  {
    "id": "email-10",
    "threadId": "thread-10",
    "senderName": "Everyday offers",
    "senderEmail": "offers@example.com",
    "recipientName": "Maya Hassan",
    "recipientEmail": "maya.hassan@example.com",
    "subject": "Last week’s newsletter",
    "body": "A few ideas for a quiet weekend: a new book, a walk, and something home baked.",
    "sentAt": "2025-04-07T08:00:00+02:00",
    "folder": "trash",
    "unread": false
  }
],
  browserPages: [{ id: 'page-cairo-transit', url: 'dayra.local/cairo-transit', title: 'Dayra · Cairo Transit', host: 'dayra.local', summary: 'Routes, timings and everyday city notes.', body: 'A small guide to getting around Cairo this week.', accent: '#5d83d0' }, { id: 'page-coffee', url: 'beanandbrick.local/menu', title: 'Bean & Brick menu', host: 'beanandbrick.local', summary: 'Coffee, pastries and a quiet table.', body: 'Today’s special: iced Spanish latte and cinnamon buns.', accent: '#b97953' }, { id: 'page-university', url: 'cu-notices.local', title: 'Cairo University notices', host: 'cu-notices.local', summary: 'Seminar rooms and faculty news.', body: 'The Thursday seminar will meet in B204.', accent: '#467b68' }],
  browserBookmarks: [{ id: 'bookmark-1', pageId: 'page-coffee', title: 'Bean & Brick' }, { id: 'bookmark-2', pageId: 'page-cairo-transit', title: 'Cairo Transit' }],
  browserHistory: [{ id: 'history-1', pageId: 'page-university', visitedAt: '2025-04-15T22:00:00+02:00' }, { id: 'history-2', pageId: 'page-coffee', visitedAt: '2025-04-14T18:00:00+02:00' }],
  socialPosts: [
    { id: 'post-1', authorId: 'sara', authorName: 'Sara Hassan', authorHandle: '@sara.h', avatarColor: '#2f6f74', caption: 'sunset walks + good coffee ☕', createdAt: '2025-04-15T18:20:00+02:00', imageSrc: demoPhotos[5].src, likes: 84, comments: [{ id: 'c1', authorName: 'Maya', text: 'الصور تحفة' }, { id: 'c2', authorName: 'Laila', text: 'عايزة أروح هنا' }] },
    { id: 'post-2', authorId: 'maya', authorName: 'Maya Hassan', authorHandle: '@maya.h', avatarColor: '#6c5ce7', caption: 'A quiet morning before the deadline.', createdAt: '2025-04-14T09:10:00+02:00', imageSrc: demoPhotos[1].src, likes: 42, liked: true, comments: [{ id: 'c3', authorName: 'Omar', text: 'Good luck!' }] },
    { id: 'post-3', authorId: 'laila', authorName: 'Laila Magdy', authorHandle: '@lailam', avatarColor: '#7b5a77', caption: 'محاولة أتعلم أعمل كيك من غير ما يتحرق 😅', createdAt: '2025-04-12T20:45:00+02:00', likes: 121, comments: [] },
  ],
  mapPlaces: [{ id: 'place-1', name: 'Bean & Brick', category: 'Cafe', address: '18 Brazil St, Zamalek', x: 42, y: 36, favorite: true }, { id: 'place-2', name: 'Cairo University', category: 'University', address: 'Giza, Cairo', x: 60, y: 56, favorite: true }, { id: 'place-3', name: 'Seventeen Bakery', category: 'Bakery', address: 'Road 9, Mokattam', x: 28, y: 68 }, { id: 'place-4', name: 'Ain Sokhna beach', category: 'Saved place', address: 'Suez Governorate', x: 76, y: 24 }],
  voiceMemos: [1, 2, 3, 4, 5].map((i) => ({ id: `memo-${i}`, title: ['Grocery ideas', 'Project intro take 2', 'Voice note from Sara', 'Reminder for Thursday', 'Song idea'][i - 1], createdAt: new Date(baseDate.getTime() - i * 86400000).toISOString(), durationSeconds: [10, 11, 10, 10, 12][i - 1], waveform: Array.from({ length: 32 }, (_, n) => 0.2 + ((n * i * 17) % 70) / 100), src: `assets/audio/memo-${i}.wav` })),
  calendarEvents: [{ id: 'event-1', title: 'Transit presentation', location: 'Cairo University · B204', startsAt: '2025-04-17T11:00:00+02:00', endsAt: '2025-04-17T12:30:00+02:00', calendar: 'university', color: '#6c5ce7' }, { id: 'event-2', title: 'Coffee with Sara', location: 'Bean & Brick', startsAt: '2025-04-19T15:30:00+02:00', endsAt: '2025-04-19T17:00:00+02:00', calendar: 'personal', color: '#d66b50' }, { id: 'event-3', title: 'Dentist appointment', location: 'Maadi clinic', startsAt: '2025-04-22T18:00:00+02:00', endsAt: '2025-04-22T18:45:00+02:00', calendar: 'personal', color: '#4d9a7d' }],
  callHistory: [{ id: 'call-1', contactId: 'mama', direction: 'incoming', startedAt: '2025-04-15T20:10:00+02:00', durationSeconds: 322 }, { id: 'call-2', contactId: 'sara', direction: 'outgoing', startedAt: '2025-04-14T16:30:00+02:00', durationSeconds: 814 }, { id: 'call-3', contactId: 'omar', direction: 'missed', startedAt: '2025-04-13T13:22:00+02:00', durationSeconds: 0 }],
  notifications: [{ id: 'notification-1', appId: 'messages', title: 'Sara Hassan', body: 'بعتلك صورة جديدة', createdAt: '2025-04-16T09:42:00+02:00', conversationId: 'conv-sara' }, { id: 'notification-2', appId: 'calendar', title: 'Upcoming event', body: 'Transit presentation tomorrow at 11:00', createdAt: '2025-04-16T08:00:00+02:00' }],
};

export default demoContent;

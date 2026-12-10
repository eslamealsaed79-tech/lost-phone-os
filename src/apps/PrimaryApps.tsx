import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  FileText,
  Folder,
  Heart,
  Info,
  Lock,
  Plus,
  Search,
  Send,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { AppId, Message, Note } from "../content";
import { useDevice } from "../core/device";
import { useAppState } from "../core/hooks";
import { deviceEvents } from "../core/events";
import { deviceCommands } from "../core/runtime-commands";
import { mediaUrl } from "../core/media";
import { calculate } from "../core/calculator";
import { lockedFileGate } from '../core/file-access';

const id = () => crypto.randomUUID();
const date = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-EG", {
    timeZone: useDevice.getState().content.system.timezone,
  });
const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: useDevice.getState().content.system.timezone,
  });
function SearchBox({
  value,
  onChange,
  placeholder = "بحث",
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="search-field">
      <Search size={17} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
export function PrimaryApp({ id: appId }: { id: AppId }) {
  if (appId === "messages") return <Messages />;
  if (appId === "photos") return <Photos />;
  if (appId === "notes") return <Notes />;
  if (appId === "files") return <Files />;
  if (appId === "calculator") return <Calculator />;
  return null;
}
function Messages() {
  const foreground = useDevice(s => s.current === 'messages' && !s.locked);
  const content = useDevice((s) => s.content);
  const now = useDevice((s) => s.now);
  const mutate = useDevice((s) => s.mutateContent);
  const [selected, setSelected] = useAppState<string | null>(
    "messages",
    "selected",
    null,
  );
  const [draft, setDraft] = useAppState("messages", "draft", "");
  const [q, setQ] = useAppState("messages", "query", "");
  const [reply, setReply] = useState<Message | null>(null);
  const [context, setContext] = useState<string | null>(null);
  const [details, setDetails] = useState(false);
  const [typing, setTyping] = useState(false);
  const [attach, setAttach] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const conversation = content.conversations.find((c) => c.id === selected);
  const messages = content.messages.filter(
    (m) => m.conversationId === selected,
  );
  const contact = content.contacts.find((c) =>
    conversation?.participantIds.includes(c.id),
  );
  useEffect(() => {
    if (!selected || !foreground) return;
    const s = useDevice.getState();
    s.mutateContent((c) => {
      const conv = c.conversations.find((c) => c.id === selected);
      if (conv) conv.unreadCount = 0;
      c.messages
        .filter((m) => m.conversationId === selected)
        .forEach((m) => (m.status = "read"));
    });
    deviceEvents.emit({
      type: "CONVERSATION_OPENED",
      conversationId: selected,
      at: s.now,
    });
    deviceEvents.emit({
      type: "MESSAGE_READ",
      conversationId: selected,
      at: s.now,
    });
  }, [selected, foreground]);
  useEffect(() => {
    if (selected && threadRef.current)
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [selected, messages.length]);
  const send = (attachment?: Message["attachments"]) => {
    if (!conversation || (!draft.trim() && !attachment)) return;
    const message: Message = {
      id: id(),
      conversationId: conversation.id,
      senderId: content.owner.id,
      text: draft.trim(),
      createdAt: now,
      status: "read",
      replyToId: reply?.id,
      attachments: attachment,
    };
    mutate((c) => {
      c.messages.push(message);
      c.conversations
        .find((c) => c.id === conversation.id)!
        .messageIds.push(message.id);
    });
    deviceEvents.emit({
      type: "MESSAGE_SENT",
      conversationId: conversation.id,
      messageId: message.id,
      at: now,
    });
    setDraft("");
    setReply(null);
    setAttach(false);
    const replies = conversation.predefinedReplies;
    if (replies?.length) {
      setTyping(true);
      window.setTimeout(() => {
        const s = useDevice.getState();
        const incoming: Message = {
          id: id(),
          conversationId: conversation.id,
          senderId: contact!.id,
          text: replies[0],
          createdAt: s.now,
          status: "delivered",
        };
        deviceCommands.deliverMessage(incoming, {
          id: id(),
          appId: "messages",
          title: contact!.nameAr,
          body: incoming.text!,
          createdAt: s.now,
          conversationId: conversation.id,
        });
        setTyping(false);
      }, 1300);
    }
  };
  if (!conversation)
    return (
      <div className="list-view">
        <SearchBox value={q} onChange={setQ} />
        <div className="list-section">
          <span className="section-title">الرسائل</span>
          {content.conversations
            .filter((c) =>
              `${c.titleAr} ${c.title} ${content.contacts
                .filter((p) => c.participantIds.includes(p.id))
                .map((p) => p.nameAr + " " + p.name)
                .join(" ")} ${content.messages
                .filter((m) => m.conversationId === c.id)
                .map((m) => m.textAr ?? m.text)
                .join(" ")}`
                .toLowerCase()
                .includes(q.toLowerCase()),
            )
            .map((c) => {
              const person = content.contacts.find((p) =>
                c.participantIds.includes(p.id),
              );
              const last = content.messages
                .filter((m) => m.conversationId === c.id)
                .at(-1);
              return (
                <button
                  className="conversation-row"
                  key={c.id}
                  onClick={() => setSelected(c.id)}
                >
                  <span
                    className="avatar"
                    style={{ background: person?.avatarColor }}
                  >
                    {person?.initials}
                  </span>
                  <span className="row-main">
                    <b>{c.titleAr ?? person?.nameAr ?? c.title}</b>
                    <span dir="auto">
                      {last?.textAr ?? last?.text ?? "مرفق"}
                    </span>
                  </span>
                  <span className="row-meta">
                    <time>{last && time(last.createdAt)}</time>
                    {!!c.unreadCount && <i>{c.unreadCount}</i>}
                  </span>
                  <ChevronRight size={16} />
                </button>
              );
            })}
        </div>
      </div>
    );
  return (
    <div className="thread">
      <button
        className="inline-back"
        onClick={() => {
          setSelected(null);
          setDetails(false);
        }}
      >
        <ArrowLeft size={17} /> الرسائل
      </button>
      <button className="thread-profile" onClick={() => setDetails(!details)}>
        <span className="avatar large">{contact?.initials}</span>
        <b>{conversation.titleAr ?? contact?.nameAr}</b>
        <small>معلومات الاتصال</small>
      </button>
      {details ? (
        <div className="detail-sheet">
          <b>{contact?.name}</b>
          <p dir="ltr">{contact?.phone}</p>
          <p>{contact?.email}</p>
          <button onClick={() => useDevice.getState().startCall(contact?.id)}>
            اتصال محاكى
          </button>
        </div>
      ) : (
        <>
          <div className="message-list" ref={threadRef}>
            {messages.map((m, i) => (
              <div key={m.id}>
                {(i === 0 ||
                  date(m.createdAt) !== date(messages[i - 1].createdAt)) && (
                  <div className="date-separator">{date(m.createdAt)}</div>
                )}
                <div
                  className={`message-row ${m.senderId === content.owner.id ? "mine" : ""}`}
                >
                  <div
                    className="bubble"
                    dir="auto"
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setContext(m.id);
                    }}
                    onPointerDown={(e) => {
                      const timer = window.setTimeout(
                        () => setContext(m.id),
                        600,
                      );
                      const clear = () => clearTimeout(timer);
                      e.currentTarget.addEventListener("pointerup", clear, {
                        once: true,
                      });
                      e.currentTarget.addEventListener("pointermove", clear, {
                        once: true,
                      });
                    }}
                  >
                    {m.replyToId && (
                      <blockquote>
                        {content.messages.find((r) => r.id === m.replyToId)
                          ?.textAr ??
                          content.messages.find((r) => r.id === m.replyToId)
                            ?.text}
                      </blockquote>
                    )}
                    {m.textAr ?? m.text}
                    {m.attachments?.map((a) => (
                      <div key={a.id} className="attachment">
                        {a.kind === "image" && a.src ? (
                          <img src={mediaUrl(a.src)} alt={a.name} />
                        ) : a.kind === "audio" && a.src ? (
                          <audio
                            controls
                            preload="none"
                            src={mediaUrl(a.src)}
                            onPlay={() =>
                              deviceEvents.emit({
                                type: "AUDIO_PLAYED",
                                audioId: a.id,
                                at: now,
                              })
                            }
                          />
                        ) : (
                          <button
                            onClick={() =>
                              useDevice.getState().openApp("files")
                            }
                          >
                            <FileText size={18} />
                            {a.name}
                          </button>
                        )}
                      </div>
                    ))}
                    <time>
                      {time(m.createdAt)}
                      {m.senderId === content.owner.id && (
                        <span className="read">
                          {m.status === "read" ? "✓✓" : "✓"}
                        </span>
                      )}
                    </time>
                    {m.reactions?.length ? (
                      <span>{m.reactions.join(" ")}</span>
                    ) : null}
                  </div>
                  <button
                    className="message-menu"
                    aria-label="Message actions"
                    onClick={() => setContext(context === m.id ? null : m.id)}
                  >
                    ···
                  </button>
                </div>
                {context === m.id && (
                  <div className="context-actions">
                    <button
                      onClick={() => {
                        setReply(m);
                        setContext(null);
                      }}
                    >
                      Reply
                    </button>
                    <button
                      onClick={() => {
                        mutate((c) => {
                          c.messages.find((x) => x.id === m.id)!.reactions = [
                            "♥",
                          ];
                        });
                        setContext(null);
                      }}
                    >
                      React ♥
                    </button>
                    <button onClick={() => setContext(null)}>Close</button>
                  </div>
                )}
              </div>
            ))}
            {typing && <p className="typing-indicator">يكتب الآن ···</p>}
          </div>
          {reply && (
            <div className="reply-preview">
              {reply.textAr ?? reply.text}
              <button aria-label="Cancel reply" onClick={() => setReply(null)}>
                <X size={16} />
              </button>
            </div>
          )}
          {attach && (
            <div className="context-actions">
              <button
                disabled={!content.photos.length}
                onClick={() =>
                  send([
                    {
                      id: id(),
                      kind: "image",
                      name: content.photos[0].caption ?? "Photo",
                      src: content.photos[0].src,
                    },
                  ])
                }
              >
                Photo
              </button>
              <button
                disabled={!content.voiceMemos[0]?.src}
                onClick={() =>
                  send([
                    {
                      id: id(),
                      kind: "audio",
                      name: content.voiceMemos[0].title,
                      src: content.voiceMemos[0].src,
                    },
                  ])
                }
              >
                Audio
              </button>
              <button
                disabled={!content.files.some(f => f.kind !== 'folder')}
                onClick={() =>
                  send([
                    {
                      id: id(),
                      kind: "document",
                      name: content.files.find((f) => f.kind !== "folder")!
                        .name,
                    },
                  ])
                }
              >
                Document
              </button>
            </div>
          )}
          <div className="compose">
            <button aria-label="Attach" onClick={() => setAttach(!attach)}>
              <Plus size={19} />
            </button>
            <input
              dir="auto"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="رسالة نصية"
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
            />
            <button
              aria-label="Send message"
              className="send"
              onClick={() => send()}
            >
              <Send size={17} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
function Photos() {
  const c = useDevice((s) => s.content);
  const now = useDevice((s) => s.now);
  const mutate = useDevice((s) => s.mutateContent);
  const [selected, setSelected] = useAppState<string | null>(
    "photos",
    "selected",
    null,
  );
  const [collection, setCollection] = useAppState(
    "photos",
    "collection",
    "library",
  );
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const [zoom, setZoom] = useState(1);
  const [info, setInfo] = useState(false);
  const origin = useRef(0);
  const photo = c.photos.find((p) => p.id === selected);
  const photos = c.photos.filter((p) =>
    collection === "deleted"
      ? p.deleted
      : !p.deleted &&
        (collection === "favorites"
          ? p.favorite
          : collection === "library" || p.albumIds.includes(collection)),
  );
  const open = (photoId: string) => {
    setSelected(photoId);
    setZoom(1);
    deviceEvents.emit({ type: "PHOTO_VIEWED", photoId, at: now });
  };
  const move = (delta: number) => {
    const i = photos.findIndex((p) => p.id === selected);
    if (photos.length)
      open(photos[(i + delta + photos.length) % photos.length].id);
  };
  if (photo)
    return (
      <div className="photo-viewer">
        <div
          className="photo-pan"
          onTouchStart={(e) => {
            origin.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const d = e.changedTouches[0].clientX - origin.current;
            if (zoom === 1 && Math.abs(d) > 45) move(d < 0 ? 1 : -1);
          }}
          onDoubleClick={() => setZoom(zoom === 1 ? 2 : 1)}
        >
          <img
            src={mediaUrl(photo.src)}
            alt={photo.alt}
            style={{ transform: `scale(${zoom})` }}
          />
        </div>
        <div className="photo-caption">
          <b>{photo.caption ?? photo.alt}</b>
          <span>
            {date(photo.capturedAt)} · {photo.location}
          </span>
        </div>
        {info && (
          <div className="photo-info">
            {time(photo.capturedAt)} · {photo.width} × {photo.height}
            <br />
            {photo.location}
            <br />
            {photo.alt}
          </div>
        )}
        <div className="photo-actions">
          <button
            aria-label="Favorite photo"
            aria-pressed={!!photo.favorite}
            onClick={() =>
              mutate((c) => {
                const p = c.photos.find((p) => p.id === selected)!;
                p.favorite = !p.favorite;
              })
            }
          >
            <Heart size={20} fill={photo.favorite ? "currentColor" : "none"} />
          </button>
          <button aria-label="Photo information" onClick={() => setInfo(!info)}>
            <Info size={20} />
          </button>
          <button
            aria-label="Zoom photo"
            onClick={() => setZoom(zoom === 1 ? 2 : 1)}
          >
            {zoom === 1 ? <ZoomIn size={20} /> : <ZoomOut size={20} />}
          </button>
          <button
            aria-label={photo.deleted ? "Restore photo" : "Delete photo"}
            onClick={() => {
              mutate((c) => {
                const p = c.photos.find((p) => p.id === selected)!;
                p.deleted = !p.deleted;
              });
              setSelected(null);
            }}
          >
            {photo.deleted ? <Check size={20} /> : <Trash2 size={20} />}
          </button>
          <button aria-label="Close photo" onClick={() => setSelected(null)}>
            <X size={20} />
          </button>
        </div>
        <button
          aria-label="Previous photo"
          className="photo-next prev"
          onClick={() => move(-1)}
        >
          <ArrowLeft />
        </button>
        <button
          aria-label="Next photo"
          className="photo-next next"
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
    );
  return (
    <div className="photos-view">
      <div className="photos-tabs">
        <button
          className={collection === "library" ? "active" : ""}
          onClick={() => setCollection("library")}
        >
          المكتبة
        </button>
        <button
          className={collection === "albums" ? "active" : ""}
          onClick={() => setCollection("albums")}
        >
          الألبومات
        </button>
        <button onClick={() => setSelecting(!selecting)}>
          {selecting ? "Done" : "Select"}
        </button>
      </div>
      {collection === "albums" ? (
        <div className="album-list">
          {[
            ["favorites", "Favorites"],
            ["deleted", "Recently deleted"],
            ...c.albums
              .filter((a) => a.kind === "album")
              .map((a) => [a.id, a.titleAr ?? a.title]),
          ].map(([albumId, title]) => (
            <button key={albumId} onClick={() => setCollection(albumId)}>
              <Folder />
              {title}
              <ChevronRight />
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="section-title-row">
            <b>
              {collection === "library"
                ? "الأحدث"
                : collection === "favorites"
                  ? "Favorites"
                  : collection === "deleted"
                    ? "Recently deleted"
                    : c.albums.find((a) => a.id === collection)?.title}
            </b>
            <span>{photos.length} صورة</span>
          </div>
          <div className="photo-grid">
            {photos.map((p) => (
              <button
                key={p.id}
                aria-label={p.alt}
                aria-pressed={selection.includes(p.id)}
                onClick={() =>
                  selecting
                    ? setSelection((s) =>
                        s.includes(p.id)
                          ? s.filter((x) => x !== p.id)
                          : [...s, p.id],
                      )
                    : open(p.id)
                }
              >
                <img src={mediaUrl(p.src)} alt={p.alt} loading="lazy" />
                {selecting && (
                  <span className="selection-check">
                    {selection.includes(p.id) ? "✓" : "○"}
                  </span>
                )}
              </button>
            ))}
          </div>
          {selecting && selection.length > 0 && (
            <div className="context-actions">
              <button
                onClick={() => {
                  mutate((c) =>
                    c.photos
                      .filter((p) => selection.includes(p.id))
                      .forEach((p) => (p.favorite = true)),
                  );
                  setSelection([]);
                }}
              >
                Favorite selected
              </button>
              <button
                onClick={() => {
                  mutate((c) =>
                    c.photos
                      .filter((p) => selection.includes(p.id))
                      .forEach((p) => (p.deleted = true)),
                  );
                  setSelection([]);
                }}
              >
                Delete selected
              </button>
            </div>
          )}
          {!photos.length && (
            <p className="empty-state">No photos in this collection</p>
          )}
        </>
      )}
    </div>
  );
}
function Notes() {
  const c = useDevice((s) => s.content);
  const now = useDevice((s) => s.now);
  const mutate = useDevice((s) => s.mutateContent);
  const [selected, setSelected] = useAppState<string | null>(
    "notes",
    "selected",
    null,
  );
  const [q, setQ] = useAppState("notes", "query", "");
  const [folder, setFolder] = useAppState("notes", "folder", "all");
  const [unlocked, setUnlocked] = useAppState<string[]>(
    "notes",
    "unlocked",
    [],
  );
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const note = c.notes.find((n) => n.id === selected);
  const update = (patch: Partial<Note>) =>
    mutate((c) =>
      Object.assign(
        c.notes.find((n) => n.id === selected)!,
        patch,
        { updatedAt: now },
      ),
    );
  if (note?.locked && !unlocked.includes(note.id))
    return (
      <div className="unlock-form">
        <Lock />
        <p>Locked note · simulated passcode 0426</p>
        <input
          aria-label="Note passcode"
          inputMode="numeric"
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button
          onClick={() => {
            if (code === (note.lockedPasscode ?? "0426")) {
              setUnlocked([...unlocked, note.id]);
              setCode("");
            } else setError("Incorrect passcode");
          }}
        >
          Unlock note
        </button>
        <p role="alert">{error}</p>
      </div>
    );
  if (note)
    return (
      <div className="note-editor">
        <button className="inline-back" onClick={() => setSelected(null)}>
          <ArrowLeft size={17} /> Notes
        </button>
        <input
          aria-label="Note title"
          dir="auto"
          value={note.title}
          onChange={(e) => update({ title: e.target.value })}
        />
        <textarea
          aria-label="Note body"
          dir="auto"
          value={note.body}
          onChange={(e) => update({ body: e.target.value })}
        />
        {note.checklist?.map((item) => (
          <label key={item.id} className="checklist-row">
            <input
              type="checkbox"
              checked={item.complete}
              onChange={() =>
                update({
                  checklist: note.checklist!.map((i) =>
                    i.id === item.id ? { ...i, complete: !i.complete } : i,
                  ),
                })
              }
            />
            <input aria-label="Checklist item" value={item.label} onChange={event => update({checklist:note.checklist!.map(i => i.id === item.id ? {...i,label:event.target.value} : i)})}/>
          </label>
        ))}
        <div className="context-actions">
          <button onClick={() => update({ pinned: !note.pinned })}>
            {note.pinned ? "Unpin" : "Pin"}
          </button>
          <button
            onClick={() =>
              update({
                checklist: [
                  ...(note.checklist ?? []),
                  { id: id(), label: "New item", complete: false },
                ],
              })
            }
          >
            Add checklist item
          </button>
          <button
            onClick={() => {
              if (window.confirm("Delete this note?")) {
                mutate((c) => {
                  c.notes = c.notes.filter((n) => n.id !== note.id);
                });
                setSelected(null);
              }
            }}
          >
            Delete note
          </button>
        </div>
        <span className="note-updated">
          آخر تعديل {date(note.updatedAt)} {time(note.updatedAt)}
        </span>
      </div>
    );
  return (
    <div className="notes-view">
      <SearchBox value={q} onChange={setQ} placeholder="بحث في الملاحظات" />
      <div className="photos-tabs">
        <button onClick={() => setFolder("all")}>All notes</button>
        {c.noteFolders.map((f) => (
          <button key={f.id} onClick={() => setFolder(f.id)}>
            {f.nameAr ?? f.name}
          </button>
        ))}
      </div>
      <div className="note-cards">
        {c.notes
          .filter(
            (n) =>
              (folder === "all" || n.folderId === folder) &&
              `${n.title} ${n.body}`.toLowerCase().includes(q.toLowerCase()),
          )
          .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
          .map((n) => (
            <button
              key={n.id}
              className="note-card"
              onClick={() => {
                setSelected(n.id);
                deviceEvents.emit({
                  type: "NOTE_OPENED",
                  noteId: n.id,
                  at: now,
                });
              }}
            >
              <span className="pin-row">
                {n.pinned && <span>مثبتة</span>}
                <time>{date(n.updatedAt)}</time>
              </span>
              <b>
                {n.locked && <Lock size={13} />} {n.title}
              </b>
              <span dir="auto">
                {n.locked ? "Locked note" : n.body.split("\n")[0]}
              </span>
            </button>
          ))}
      </div>
      <button
        aria-label="New note"
        className="floating-add"
        onClick={() => {
          const noteId = id();
          mutate((c) =>
            c.notes.unshift({
              id: noteId,
              title: "ملاحظة جديدة",
              body: "",
              createdAt: now,
              updatedAt: now,
            }),
          );
          setSelected(noteId);
        }}
      >
        <Plus size={22} />
      </button>
    </div>
  );
}
function Files() {
  const c = useDevice((s) => s.content);
  const now = useDevice((s) => s.now);
  const [parent, setParent] = useAppState<string | undefined>(
    "files",
    "parent",
    undefined,
  );
  const [selected, setSelected] = useAppState<string | null>(
    "files",
    "selected",
    null,
  );
  const [q, setQ] = useState("");
  const [grid, setGrid] = useAppState("files", "grid", false);
  const [recent, setRecent] = useAppState<string[]>("files", "recent", []);
  const [recents, setRecents] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const file = c.files.find((f) => f.id === selected);
  const open = (fileId: string) => {
    const f = c.files.find((f) => f.id === fileId)!;
    const gate = lockedFileGate(c.files, fileId);
    if (gate) {
      setPending(gate.id);
      setCode("");
      setError("");
      return;
    }
    if (f.kind === "folder") {
      setParent(f.id);
      setQ("");
      setRecents(false);
    } else {
      setSelected(f.id);
      setRecent([f.id, ...recent.filter((x) => x !== f.id)]);
      deviceEvents.emit({ type: "FILE_OPENED", fileId: f.id, at: now });
    }
  };
  if (pending)
    return (
      <div className="unlock-form">
        <Lock />
        <p>Private folder · simulated passcode 0426</p>
        <input
          aria-label="File passcode"
          inputMode="numeric"
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button
          onClick={() => {
            const f = c.files.find((f) => f.id === pending)!;
            if (code === (f.lockedPasscode ?? "0426")) {
              deviceCommands.unlockContent(f.id);
              setPending(null);
              if (f.kind === "folder") setParent(f.id);
              else setSelected(f.id);
            } else setError("Incorrect passcode");
          }}
        >
          Unlock file
        </button>
        <button onClick={() => setPending(null)}>Cancel</button>
        <p role="alert">{error}</p>
      </div>
    );
  if (file)
    return (
      <div className="file-preview">
        <button className="inline-back" onClick={() => setSelected(null)}>
          <ArrowLeft size={17} /> Files
        </button>
        <h2>{file.name}</h2>
        <p>
          {file.sizeLabel} · {date(file.modifiedAt)}
        </p>
        {file.kind === "image" && file.src ? (
          <img src={mediaUrl(file.src)} alt={file.name} />
        ) : file.kind === "pdf" && file.src ? (
          <>
            <iframe title={file.name} src={mediaUrl(file.src)} />
            <a href={mediaUrl(file.src)} target="_blank" rel="noreferrer">
              Open PDF
            </a>
            <p dir="auto">{file.preview}</p>
          </>
        ) : (
          <pre dir="auto">{file.preview ?? "Document preview"}</pre>
        )}
      </div>
    );
  const visible = c.files.filter((f) =>
    q
      ? f.name.toLowerCase().includes(q.toLowerCase())
      : recents
        ? recent.includes(f.id)
        : f.parentId === parent,
  );
  return (
    <div className="files-view">
      <SearchBox value={q} onChange={setQ} />
      <div className="photos-tabs">
        <button
          onClick={() => {
            setParent(undefined);
            setRecents(false);
          }}
        >
          Browse
        </button>
        <button onClick={() => setRecents(!recents)}>Recents</button>
        <button onClick={() => setGrid(!grid)}>{grid ? "List" : "Grid"}</button>
      </div>
      {parent && (
        <button
          className="inline-back"
          onClick={() => {
            setParent(c.files.find((f) => f.id === parent)?.parentId);
            setQ("");
          }}
        >
          <ArrowLeft size={18} /> {c.files.find((f) => f.id === parent)?.name}
        </button>
      )}
      <div className={grid ? "folder-grid" : "file-section"}>
        {visible.map((f) => (
          <button className="file-row" key={f.id} onClick={() => open(f.id)}>
            <span className="file-type">
              {f.locked ? (
                <Lock size={20} />
              ) : f.kind === "folder" ? (
                <Folder size={20} />
              ) : (
                <FileText size={20} />
              )}
            </span>
            <span>
              <b dir="auto">{f.name}</b>
              <small>
                {f.locked ? "Locked · " : ""}
                {f.sizeLabel ?? "Folder"} · {date(f.modifiedAt)}
              </small>
            </span>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
      {!visible.length && <p className="empty-state">No files</p>}
    </div>
  );
}
function Calculator() {
  const [value, setValue] = useAppState("calculator", "value", "0");
  const [history, setHistory] = useAppState<string[]>(
    "calculator",
    "history",
    [],
  );
  const [show, setShow] = useState(false);
  const press = (key: string) => {
    if (key === "C") setValue("0");
    else if (key === "⌫") setValue(value.length > 1 ? value.slice(0, -1) : "0");
    else if (key === "=") {
      const result = calculate(value);
      setHistory([`${value} = ${result}`, ...history].slice(0, 30));
      setValue(result);
    } else
      setValue(
        value === "Error" || (value === "0" && /\d/.test(key))
          ? key
          : value + key,
      );
  };
  return (
    <div
      className="calculator-view"
      onKeyDown={(e) => {
        if (/[0-9.+*/%()-]/.test(e.key) && e.key.length === 1) press(e.key);
        if (e.key === "Enter") press("=");
        if (e.key === "Backspace") press("⌫");
      }}
      tabIndex={0}
    >
      <button className="history-toggle" onClick={() => setShow(!show)}>
        History
      </button>
      {show ? (
        <div className="calc-history">
          {history.map((line, i) => (
            <button
              key={i}
              onClick={() => {
                setValue(line.split(" = ")[1]);
                setShow(false);
              }}
            >
              {line}
            </button>
          ))}
          <button onClick={() => setHistory([])}>Clear history</button>
        </div>
      ) : (
        <>
          <div className="calc-display">
            <small>{history[0]}</small>
            <b aria-live="polite">{value}</b>
          </div>
          <div className="calc-keys">
            {[
              "C",
              "⌫",
              "%",
              "÷",
              "7",
              "8",
              "9",
              "×",
              "4",
              "5",
              "6",
              "−",
              "1",
              "2",
              "3",
              "+",
              "0",
              ".",
              "=",
            ].map((k) => (
              <button
                key={k}
                className={/[÷×−+=]/.test(k) ? "operator" : ""}
                onClick={() => press(k)}
              >
                {k}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

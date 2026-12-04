"use client";

import { useCallback, useMemo, useState } from "react";
import { MessageSquare, Reply, Send, ThumbsUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  addComment,
  getCommenter,
  getComments,
  removeComment,
  toggleLike,
  type Comment,
  type Commenter,
} from "@/lib/comments";
import { useStoredValue } from "@/hooks/use-storage";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

type Sort = "new" | "old" | "top";

const AVATARS = ["#8c7b64", "#6c8a7b", "#7b7f9e", "#9a7676", "#6f8795", "#8e7a9a"];
const avatarColor = (name: string) => {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATARS[hash % AVATARS.length];
};

const NO_COMMENTS: Comment[] = [];
const NO_USER: Commenter = { name: "", ids: [], liked: [] };

/** Comment thread for one episode. Stored in this browser (see `lib/comments.ts`). */
export default function Comments({ threadId, episode }: { threadId: string; episode: number }) {
  const { t, locale } = useI18n();
  const read = useCallback(() => getComments(threadId), [threadId]);
  const [all] = useStoredValue(read, NO_COMMENTS);
  const [user] = useStoredValue(getCommenter, NO_USER);

  const [sort, setSort] = useState<Sort>("new");
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const name = nameDraft ?? user.name;
  const canSend = name.trim() !== "" && text.trim() !== "";

  const roots = useMemo(() => {
    const top = all.filter((comment) => !comment.pid);
    return top.sort((a, b) =>
      sort === "old" ? a.at - b.at : sort === "top" ? b.l - a.l || b.at - a.at : b.at - a.at
    );
  }, [all, sort]);

  const repliesOf = (id: string) =>
    all.filter((comment) => comment.pid === id).sort((a, b) => a.at - b.at);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSend) return;
    addComment(threadId, { n: name.trim(), t: text.trim(), sp: spoiler });
    setText("");
    setSpoiler(false);
    toast(t.ui.commentSent);
  };

  const submitReply = (event: React.FormEvent, parent: string) => {
    event.preventDefault();
    const body = replyText.trim();
    if (!body) return;
    addComment(threadId, { n: user.name, t: body, sp: false, pid: parent });
    setReplyText("");
    setReplyTo(null);
    toast(t.ui.replySent);
  };

  const startReply = (id: string) => {
    if (!user.name) {
      toast(t.ui.needName);
      document.getElementById("comment-name")?.focus();
      return;
    }
    setReplyText("");
    setReplyTo((current) => (current === id ? null : id));
  };

  const sorts: [Sort, string][] = [
    ["new", t.ui.newest],
    ["old", t.ui.oldest],
    ["top", t.ui.popular],
  ];

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <MessageSquare className="size-5" aria-hidden />
          {t.ui.comments}
          {all.length ? (
            <span className="font-normal text-muted-foreground">({all.length})</span>
          ) : null}
        </h2>
        <div
          role="group"
          aria-label={t.ui.sortComments}
          className="flex rounded-lg border bg-card p-1 text-xs"
        >
          {sorts.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setSort(value)}
              aria-pressed={sort === value}
              className={cn(
                "h-8 rounded-lg px-3",
                sort === value
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "hover:bg-accent"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={submit} className="mt-4 rounded-xl border bg-card p-4">
        <div className="flex gap-3">
          <div
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold text-white uppercase"
            style={{ background: name.trim() ? avatarColor(name.trim()) : undefined }}
          >
            {name.trim().slice(0, 1)}
          </div>
          <div className="grid min-w-0 flex-1 gap-3">
            <label className="sr-only" htmlFor="comment-name">
              {t.ui.name}
            </label>
            <input
              id="comment-name"
              value={name}
              onChange={(event) => setNameDraft(event.target.value)}
              maxLength={30}
              required
              placeholder={t.ui.displayName}
              className="h-10 w-full rounded-xl border bg-background px-3 text-sm sm:w-64"
            />
            <label className="sr-only" htmlFor="comment-text">
              {t.ui.comments}
            </label>
            <textarea
              id="comment-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={3}
              maxLength={1000}
              required
              placeholder={`${t.ui.shareThoughts} ${episode}`}
              className="rounded-lg border bg-background p-3 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={spoiler}
                  onChange={(event) => setSpoiler(event.target.checked)}
                  className="size-4 accent-primary"
                />
                {t.ui.spoiler}
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{text.length}/1000</span>
                <button
                  type="submit"
                  disabled={!canSend}
                  className="press inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Send className="size-4" aria-hidden />
                  {t.ui.send}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>

      <div className="mt-6 grid gap-6">
        {roots.length ? (
          roots.map((comment) => {
            const replies = repliesOf(comment.id);
            return (
              <div key={comment.id}>
                <Item
                  comment={comment}
                  user={user}
                  locale={locale}
                  onLike={() => toggleLike(threadId, comment.id)}
                  onReply={() => startReply(comment.id)}
                  onDelete={() => removeComment(threadId, comment.id)}
                />
                {replies.length ? (
                  <div className="mt-4 ml-5 grid gap-4 border-l border-border pl-5">
                    {replies.map((reply) => (
                      <Item
                        key={reply.id}
                        comment={reply}
                        user={user}
                        locale={locale}
                        reply
                        onLike={() => toggleLike(threadId, reply.id)}
                        onDelete={() => removeComment(threadId, reply.id)}
                      />
                    ))}
                  </div>
                ) : null}
                {replyTo === comment.id ? (
                  <form
                    onSubmit={(event) => submitReply(event, comment.id)}
                    className="mt-3 ml-[52px] flex gap-2"
                  >
                    <label className="sr-only" htmlFor={`reply-${comment.id}`}>
                      {t.ui.writeReply}
                    </label>
                    <input
                      id={`reply-${comment.id}`}
                      autoFocus
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      maxLength={500}
                      required
                      placeholder={t.ui.writeReply}
                      className="h-10 min-w-0 flex-1 rounded-xl border bg-card px-3 text-sm"
                    />
                    <button
                      type="submit"
                      className="press h-10 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:brightness-110"
                    >
                      {t.ui.reply}
                    </button>
                  </form>
                ) : null}
              </div>
            );
          })
        ) : (
          <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            {t.ui.noComments}
          </p>
        )}
      </div>

      <p className="mt-4 text-xs text-muted-foreground">{t.ui.localNote}</p>
    </section>
  );
}

function Item({
  comment,
  user,
  locale,
  reply = false,
  onLike,
  onReply,
  onDelete,
}: {
  comment: Comment;
  user: Commenter;
  locale: string;
  reply?: boolean;
  onLike: () => void;
  onReply?: () => void;
  onDelete: () => void;
}) {
  const { t } = useI18n();
  const [revealed, setRevealed] = useState(false);
  const mine = user.ids.includes(comment.id);
  const liked = user.liked.includes(comment.id);
  const hidden = comment.sp && !revealed;

  return (
    <article className="flex gap-3">
      <div
        className={cn(
          "grid shrink-0 place-items-center rounded-full font-semibold text-white uppercase",
          reply ? "size-8 text-xs" : "size-10 text-sm"
        )}
        style={{ background: avatarColor(comment.n) }}
      >
        {comment.n.slice(0, 1)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-sm font-medium">{comment.n}</span>
          {mine ? <span className="rounded bg-muted px-1.5 text-[11px]">{t.ui.you}</span> : null}
          <time
            className="text-xs text-muted-foreground"
            dateTime={new Date(comment.at).toISOString()}
          >
            {new Date(comment.at).toLocaleString(locale, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </time>
        </div>

        {hidden ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="mt-1.5 block rounded-lg border bg-card px-3 py-2 text-left text-sm text-muted-foreground hover:text-foreground"
          >
            {t.ui.spoilerHidden}
          </button>
        ) : (
          <p className="mt-1.5 text-sm break-words whitespace-pre-wrap">{comment.t}</p>
        )}

        <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={onLike}
            aria-pressed={liked}
            className={cn(
              "inline-flex items-center gap-1.5 hover:text-foreground",
              liked && "text-primary"
            )}
          >
            <ThumbsUp className="size-4" fill={liked ? "currentColor" : "none"} aria-hidden />
            {comment.l}
          </button>
          {onReply ? (
            <button
              type="button"
              onClick={onReply}
              className="inline-flex items-center gap-1.5 hover:text-foreground"
            >
              <Reply className="size-4" aria-hidden />
              {t.ui.reply}
            </button>
          ) : null}
          {mine ? (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 hover:text-primary"
            >
              <Trash2 className="size-4" aria-hidden />
              {t.ui.remove}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

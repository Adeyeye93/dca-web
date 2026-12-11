"use client";

import { use, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { listSponsorMessages, sendSponsorMessage, type SponsorMessage } from "@/lib/api/family";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function SponsorMessagesPage({
  params,
}: {
  params: Promise<{ sponsorshipId: string }>;
}) {
  const { sponsorshipId } = use(params);
  const { user } = useAuth();
  const [messages, setMessages] = useState<SponsorMessage[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Fetching this thread marks the other party's unread messages in it as
    // read server-side — this is the one place that's expected to happen.
    listSponsorMessages(sponsorshipId)
      .then((data) => {
        if (!cancelled) setMessages(data);
      })
      .catch((caught) => {
        if (!cancelled) {
          setLoadError(isApiError(caught) ? describeApiError(caught) : "Couldn't load messages.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [sponsorshipId]);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim()) return;
    setSending(true);
    setSendError(null);
    try {
      const message = await sendSponsorMessage(sponsorshipId, content);
      setMessages((prev) => [...(prev ?? []), message]);
      setContent("");
    } catch (caught) {
      setSendError(isApiError(caught) ? describeApiError(caught) : "Couldn't send that. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-lg flex-col gap-4 p-8">
      <Link href="/dashboard" className="text-sm text-zinc-500 underline underline-offset-2">
        ← Dashboard
      </Link>

      <h1 className="text-lg font-medium">Messages</h1>

      {loadError && <p className="text-sm text-red-600">{loadError}</p>}

      <div className="flex min-h-[240px] flex-col gap-2 rounded border border-zinc-200 p-4">
        {messages && messages.length === 0 && (
          <p className="text-sm text-zinc-500">No messages yet — send the first one below.</p>
        )}
        {messages?.map((message) => {
          const isMine = message.sender === user?.id;
          return (
            <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
              <div
                className="max-w-[80%] rounded-lg px-3 py-2 text-sm"
                style={{
                  backgroundColor: isMine ? "#14333A" : "#F0EDE4",
                  color: isMine ? "#FFFFFF" : "#1E2A2C",
                }}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                <p className="mt-1 text-xs" style={{ color: isMine ? "#B7BDCC" : "#8C8577" }}>
                  {new Date(message.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          value={content}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setContent(event.target.value)}
          placeholder="Write a message…"
          className="flex-1 rounded border border-zinc-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={sending || !content.trim()}
          className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
      {sendError && <p className="text-sm text-red-600">{sendError}</p>}
    </main>
  );
}

"use client";

import { use, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { listSponsorMessages, sendSponsorMessage, type SponsorMessage } from "@/lib/api/family";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button } from "@/components/app/Button";
import { FormError, INPUT_CLASS } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";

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

  // The sponsored member reaches this thread from their dashboard; the sponsor, from the family page.
  const isSponsoredMember = user?.sponsorship?.id === sponsorshipId;

  return (
    <>
      <PageHeader
        back={isSponsoredMember ? { href: "/dashboard", label: "Dashboard" } : { href: "/family", label: "Family" }}
        title="Messages"
        description={isSponsoredMember ? "Between you and your family sponsor." : "Between you and your family member."}
      />
      <PageBody>
        <Card className="max-w-[760px]">
          {loadError ? (
            <FormError message={loadError} />
          ) : messages === null ? (
            <LoadingBlock className="h-[240px]" />
          ) : (
            <ol className="flex min-h-[240px] flex-col gap-3" aria-label="Messages, oldest first">
              {messages.length === 0 && (
                <li className="text-sm text-muted">No messages yet. Send the first one below.</li>
              )}
              {messages.map((message) => {
                const isMine = message.sender === user?.id;
                return (
                  <li key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] rounded-[4px] px-3 py-2 text-sm leading-[1.5] ${
                        isMine ? "bg-ink text-white" : "border border-line bg-canvas text-ink"
                      }`}
                    >
                      <p className="sr-only">{isMine ? "You:" : "Them:"}</p>
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <p className={`mt-1 text-xs ${isMine ? "text-white/70" : "text-muted"}`}>
                        {formatDateTime(message.created_at)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          <form onSubmit={handleSend} className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row">
            <label htmlFor="message-content" className="sr-only">
              Your message
            </label>
            <input
              id="message-content"
              value={content}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setContent(event.target.value)}
              placeholder="Write a message…"
              className={`${INPUT_CLASS} sm:flex-1`}
            />
            <Button type="submit" icon={Send} disabled={sending || !content.trim()}>
              {sending ? "Sending…" : "Send"}
            </Button>
          </form>
          <FormError message={sendError} />
        </Card>
      </PageBody>
    </>
  );
}

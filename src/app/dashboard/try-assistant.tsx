"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Bell, RotateCcw, Send } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { TryMessage } from "@/lib/ai";

const TRANSPORT = new DefaultChatTransport<TryMessage>({ api: "/dashboard/try-assistant" });

const EXAMPLES = ["How much is a haircut?", "Are you open on Sunday?", "I need to cancel my appointment"] as const;

const textOf = (message: TryMessage): string =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");

const Bubble = ({ message }: { message: TryMessage }) => {
  const fromClient = message.role === "user";
  const handoff = message.parts.find((part) => part.type === "data-handoff");
  return (
    <div className={`flex max-w-[85%] flex-col gap-1 ${fromClient ? "self-start" : "self-end items-end"}`}>
      <p
        className={`whitespace-pre-line break-words rounded-2xl px-3 py-2 text-sm ${
          fromClient ? "rounded-bl-sm bg-muted" : "rounded-br-sm bg-primary text-primary-foreground"
        }`}
      >
        {textOf(message)}
      </p>
      <span className="text-xs text-muted-foreground">{fromClient ? "You, as a client" : "AI reply"}</span>
      {handoff && (
        <p className="flex items-start gap-1 rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground">
          <Bell className="mt-0.5 size-3 shrink-0" />
          <span>
            You would get an alert{handoff.data.ownerNote ? `: ${handoff.data.ownerNote}` : "."}
          </span>
        </p>
      )}
    </div>
  );
};

// Owner texts as a client and sees the real AI reply. Test only: nothing is saved or sent.
export function TryAssistant() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, setMessages, status, error, clearError } = useChat<TryMessage>({ transport: TRANSPORT });
  const busy = status === "submitted" || status === "streaming";

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean || busy) return;
    clearError();
    void sendMessage({ text: clean });
    setInput("");
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send(input);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">Test only. Nothing is saved, and no one gets a text.</p>

      {messages.length === 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">Type a question a client might ask, or try one:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <Button key={example} type="button" variant="outline" size="sm" onClick={() => send(example)}>
                {example}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-4" aria-live="polite">
          {messages.map((message) => (
            <Bubble key={message.id} message={message} />
          ))}
          {busy && <p className="self-end text-xs text-muted-foreground">AI is writing…</p>}
        </div>
      )}

      {error && (
        <p className="text-sm text-destructive" role="status">
          {error.message || "Could not get a reply. Try again."}
        </p>
      )}

      <form onSubmit={onSubmit} className="flex flex-col gap-2">
        <label htmlFor="try-message" className="sr-only">
          Message as a client
        </label>
        <Textarea
          id="try-message"
          value={input}
          maxLength={600}
          rows={2}
          placeholder="Hi, do you have time for a color on Friday?"
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              send(input);
            }
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={busy || !input.trim()}>
            <Send /> {busy ? "Waiting…" : "Send"}
          </Button>
          {messages.length > 0 && (
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setMessages([])}>
              <RotateCcw /> Start over
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

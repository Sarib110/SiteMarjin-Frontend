import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Bot, Loader2, MessageCircle, Send, ShieldCheck, X } from "lucide-react";
import { askAssistant, type AssistantMessagePayload } from "../../api/assistant";
import { cn } from "../../lib/utils";

type MessageRole = "assistant" | "user";

interface ChatMessage {
  id: number;
  role: MessageRole;
  content: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 1,
  role: "assistant",
  content:
    "Hi, I am your SiteMargin guide. Ask me about any section of the app, reports, CSV uploads, or workflow. I can explain and guide only, not perform actions.",
};

function renderInlineMarkdown(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`${part}-${index}`} className="font-semibold text-heading">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function MessageContent({ content }: { content: string }) {
  const blocks: Array<{ type: "paragraph"; text: string } | { type: "list"; items: string[] }> = [];
  const paragraph: string[] = [];

  function flushParagraph() {
    if (paragraph.length === 0) return;
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
    paragraph.length = 0;
  }

  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }

    const listMatch = line.match(/^(?:[-*]|\d+\.)\s+(.+)$/);
    if (listMatch) {
      flushParagraph();
      const previous = blocks[blocks.length - 1];
      if (previous?.type === "list") {
        previous.items.push(listMatch[1]);
      } else {
        blocks.push({ type: "list", items: [listMatch[1]] });
      }
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();

  return (
    <div className="space-y-2">
      {blocks.map((block, index) =>
        block.type === "list" ? (
          <ul key={index} className="ml-4 list-disc space-y-1.5">
            {block.items.map((item, itemIndex) => (
              <li key={`${item}-${itemIndex}`}>{renderInlineMarkdown(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={index}>{renderInlineMarkdown(block.text)}</p>
        ),
      )}
    </div>
  );
}

export function AppGuideAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [isPending, setIsPending] = useState(false);
  const messageIdRef = useRef(2);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function askGuide(question: string) {
    const trimmed = question.trim();
    if (!trimmed || isPending) return;

    const userMessage: ChatMessage = { id: messageIdRef.current++, role: "user", content: trimmed };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsPending(true);

    const conversation: AssistantMessagePayload[] = nextMessages
      .filter((message) => message.id !== WELCOME_MESSAGE.id)
      .slice(-10)
      .map((message) => ({ role: message.role, content: message.content }));

    try {
      const answer = await askAssistant(conversation);
      setMessages((current) => [
        ...current,
        { id: messageIdRef.current++, role: "assistant", content: answer },
      ]);
    } catch (err) {
      setMessages((current) => [
        ...current,
        {
          id: messageIdRef.current++,
          role: "assistant",
          content: err instanceof Error ? err.message : "The assistant could not answer right now.",
        },
      ]);
    } finally {
      setIsPending(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    askGuide(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <section className="flex h-[min(40rem,calc(100vh-6rem))] w-[min(26rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-border/80 bg-surface shadow-2xl shadow-black/10 backdrop-blur dark:shadow-black/40">
          <header className="flex items-start justify-between gap-3 border-b border-border/70 bg-surface px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-on-primary shadow-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold leading-tight text-heading">SiteMargin Assistant</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Read-only app guide
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-xl border border-border bg-page/60 p-2 text-muted transition-colors hover:border-primary/40 hover:text-heading"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto bg-surface px-5 py-5">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[86%] px-4 py-3 text-sm leading-relaxed shadow-sm",
                    message.role === "user"
                      ? "rounded-2xl rounded-br-md bg-primary text-on-primary"
                      : "rounded-2xl rounded-bl-md border border-border bg-surface text-body",
                  )}
                >
                  {message.role === "assistant" ? <MessageContent content={message.content} /> : message.content}
                </div>
              </div>
            ))}
            {isPending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3 text-sm text-muted shadow-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="bg-surface px-5 pb-5 pt-3">
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2 rounded-2xl border border-border bg-page/70 p-2 shadow-inner shadow-black/5 transition-colors focus-within:border-primary/50 focus-within:bg-surface focus-within:ring-4 focus-within:ring-primary/10"
            >
              <textarea
                value={input}
                disabled={isPending}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    askGuide(input);
                  }
                }}
                rows={1}
                placeholder={isPending ? "Waiting for assistant..." : "Ask about the app..."}
                className="custom-scrollbar min-h-10 max-h-28 flex-1 resize-none border-0 bg-transparent px-2.5 py-2.5 text-sm text-heading outline-none placeholder:text-muted disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!input.trim() || isPending}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-glow active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
                aria-label="Send message"
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border border-primary/30 bg-surface text-heading shadow-lg shadow-black/10 transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-on-primary hover:shadow-glow active:scale-95 dark:shadow-black/40"
        aria-label={open ? "Hide assistant" : "Open assistant"}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
    </div>
  );
}

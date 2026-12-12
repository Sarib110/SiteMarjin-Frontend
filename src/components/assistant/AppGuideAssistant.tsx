import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  askAssistant,
  confirmAssistantAction,
  getMyAgentCapabilities,
  type AssistantMessagePayload,
  type PendingAction,
} from "../../api/assistant";
import { cn } from "../../lib/utils";

type MessageRole = "assistant" | "user";

interface ChatMessage {
  id: number;
  role: MessageRole;
  content: string;
  toolsUsed?: string[];
  pendingAction?: PendingAction;
  actionState?: "pending" | "executing" | "confirmed" | "cancelled";
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 1,
  role: "assistant",
  content:
    "Hi — I am **SiteMargin Copilot**, connected to your live workspace data within your role's AI permissions. Ask me to analyze cost overruns, draft an MCR executive brief, check margins, or prepare actions like accruals, client variations, and employee updates.",
};

const UUID_RE = /\/projects\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/;

function renderInlineMarkdown(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`${index}-b`} className="font-semibold text-heading">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={`${index}-c`}
          className="rounded bg-page/80 px-1.5 py-0.5 font-mono text-[12px] text-heading"
        >
          {part.slice(1, -1)}
        </code>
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

    const listMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.+)$/);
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
              <li key={`${index}-${itemIndex}`}>{renderInlineMarkdown(item)}</li>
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
  const location = useLocation();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [isPending, setIsPending] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const messageIdRef = useRef(2);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeProjectId = useMemo(() => {
    const match = location.pathname.match(UUID_RE);
    return match ? match[1] : null;
  }, [location.pathname]);

  const myCaps = useQuery({
    queryKey: ["my-agent-capabilities"],
    queryFn: getMyAgentCapabilities,
    enabled: open,
    staleTime: 30_000,
  });

  const quickPrompts = useMemo(() => {
    if (activeProjectId) {
      return [
        "Draft a Monthly Cost Report (MCR) executive summary for this project",
        "Audit this project for WBS cost overruns and margin risks",
        "Summarize active accruals and pending client variations",
      ];
    }
    return [
      "Analyze portfolio risks and highlight at-risk projects",
      "Summarize total budget, committed, actual, and EAC across projects",
      "List active employees in this workspace",
    ];
  }, [activeProjectId]);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function askCopilot(question: string) {
    const trimmed = question.trim();
    if (!trimmed || isPending) return;

    const userMessage: ChatMessage = { id: messageIdRef.current++, role: "user", content: trimmed };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsPending(true);

    const conversation: AssistantMessagePayload[] = nextMessages
      .filter((m) => m.id !== WELCOME_MESSAGE.id)
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const res = await askAssistant(conversation, {
        pagePath: location.pathname,
        projectId: activeProjectId,
      });
      setMessages((current) => [
        ...current,
        {
          id: messageIdRef.current++,
          role: "assistant",
          content: res.answer,
          toolsUsed: res.tools_used,
          pendingAction: res.pending_action ?? undefined,
          actionState: res.pending_action ? "pending" : undefined,
        },
      ]);
      if (res.executed_action) {
        queryClient.invalidateQueries();
      }
    } catch (err) {
      setMessages((current) => [
        ...current,
        {
          id: messageIdRef.current++,
          role: "assistant",
          content: err instanceof Error ? err.message : "The copilot could not respond right now.",
        },
      ]);
    } finally {
      setIsPending(false);
    }
  }

  async function handleConfirmAction(messageId: number, action: PendingAction) {
    setMessages((current) =>
      current.map((m) => (m.id === messageId ? { ...m, actionState: "executing" } : m)),
    );
    try {
      const result = await confirmAssistantAction(action.tool_name, action.arguments);
      setMessages((current) => [
        ...current.map((m) => (m.id === messageId ? { ...m, actionState: "confirmed" as const } : m)),
        {
          id: messageIdRef.current++,
          role: "assistant",
          content: `**Done:** ${result.summary}`,
        },
      ]);
      // Refresh all live workspace queries so tables & KPIs update immediately
      queryClient.invalidateQueries();
    } catch (err) {
      setMessages((current) => [
        ...current.map((m) => (m.id === messageId ? { ...m, actionState: "pending" as const } : m)),
        {
          id: messageIdRef.current++,
          role: "assistant",
          content: err instanceof Error ? err.message : "Action could not be completed.",
        },
      ]);
    }
  }

  function handleCancelAction(messageId: number, title: string) {
    setMessages((current) => [
      ...current.map((m) => (m.id === messageId ? { ...m, actionState: "cancelled" as const } : m)),
      {
        id: messageIdRef.current++,
        role: "assistant",
        content: `Cancelled **${title}**. No changes were saved.`,
      },
    ]);
  }

  function handleCopy(id: number, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  }

  function handleReset() {
    setMessages([WELCOME_MESSAGE]);
    setInput("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    askCopilot(input);
  }

  const capBadgeText = myCaps.data
    ? `${myCaps.data.read_count} read · ${
        myCaps.data.write_count > 0 ? `${myCaps.data.write_count} actions` : "read-only"
      }`
    : "Role-governed Copilot";

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <section className="flex h-[min(44rem,calc(100vh-5.5rem))] w-[min(29rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-border/80 bg-surface shadow-2xl shadow-black/20 backdrop-blur dark:shadow-black/50">
          {/* Header */}
          <header className="flex items-start justify-between gap-3 border-b border-border/70 bg-surface px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-on-primary shadow-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold leading-tight text-heading">SiteMargin Copilot</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {activeProjectId ? "Project" : "Portfolio"}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  {capBadgeText}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReset}
                title="Clear conversation"
                className="cursor-pointer rounded-xl border border-border bg-page/60 p-2 text-muted transition-colors hover:border-primary/40 hover:text-heading"
                aria-label="Clear chat"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-xl border border-border bg-page/60 p-2 text-muted transition-colors hover:border-primary/40 hover:text-heading"
                aria-label="Close copilot"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto bg-surface px-5 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex flex-col gap-2", message.role === "user" ? "items-end" : "items-start")}
              >
                <div
                  className={cn(
                    "group relative max-w-[90%] px-4 py-3 text-sm leading-relaxed shadow-sm",
                    message.role === "user"
                      ? "rounded-2xl rounded-br-md bg-primary text-on-primary"
                      : "rounded-2xl rounded-bl-md border border-border bg-page/50 text-body",
                  )}
                >
                  {message.role === "assistant" ? (
                    <>
                      <MessageContent content={message.content} />
                      {message.id !== WELCOME_MESSAGE.id && (
                        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11px] text-muted">
                          <span>
                            {message.toolsUsed && message.toolsUsed.length > 0
                              ? `Live data (${message.toolsUsed.length} ${message.toolsUsed.length === 1 ? "query" : "queries"})`
                              : "Copilot"}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(message.id, message.content)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-surface hover:text-heading"
                          >
                            {copiedId === message.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    message.content
                  )}
                </div>

                {/* Human-in-the-Loop Impact & Confirmation Card */}
                {message.pendingAction && (
                  <div
                    className={cn(
                      "w-[92%] rounded-2xl border p-4 shadow-md",
                      message.pendingAction.severity === "destructive"
                        ? "border-red-500/40 bg-red-500/5"
                        : "border-amber-500/40 bg-amber-500/5",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle
                        className={cn(
                          "mt-0.5 h-4 w-4 shrink-0",
                          message.pendingAction.severity === "destructive" ? "text-red-400" : "text-amber-400",
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-heading">{message.pendingAction.title}</div>
                        <p className="mt-1 text-xs leading-relaxed text-body">
                          {message.pendingAction.impact_summary}
                        </p>
                      </div>
                    </div>

                    {message.pendingAction.fields.length > 0 && (
                      <div className="mt-3 space-y-1.5 rounded-xl border border-border/70 bg-surface/80 p-3 text-xs">
                        {message.pendingAction.fields.map((f, idx) => (
                          <div key={idx} className="flex items-start justify-between gap-3">
                            <span className="shrink-0 text-muted">{f.label}</span>
                            <span className="text-right font-medium text-heading">{f.value}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-3.5 flex items-center gap-2">
                      {message.actionState === "confirmed" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          Confirmed &amp; executed
                        </span>
                      ) : message.actionState === "cancelled" ? (
                        <span className="text-xs font-medium text-muted">Cancelled</span>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={message.actionState === "executing"}
                            onClick={() => handleConfirmAction(message.id, message.pendingAction!)}
                            className={cn(
                              "inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all disabled:opacity-60",
                              message.pendingAction.severity === "destructive"
                                ? "bg-red-600 text-white hover:bg-red-500"
                                : "bg-primary text-on-primary hover:opacity-95",
                            )}
                          >
                            {message.actionState === "executing" ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Applying...
                              </>
                            ) : (
                              "Confirm & Execute"
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={message.actionState === "executing"}
                            onClick={() => handleCancelAction(message.id, message.pendingAction!.title)}
                            className="cursor-pointer rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-body hover:text-heading disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Quick-Action Chips on fresh conversation */}
            {messages.length === 1 && !isPending && (
              <div className="space-y-2 pt-1">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <Sparkles className="h-3 w-3 text-primary" />
                  Suggested for this page
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => askCopilot(prompt)}
                      className="cursor-pointer rounded-xl border border-border bg-page/60 px-3 py-2 text-left text-xs font-medium text-body transition-colors hover:border-primary/50 hover:bg-primary/10 hover:text-heading"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isPending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-page/50 px-4 py-3 text-sm text-muted shadow-sm">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Analyzing live workspace data...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <div className="border-t border-border/60 bg-surface px-5 pb-4 pt-3">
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
                    askCopilot(input);
                  }
                }}
                rows={1}
                placeholder={
                  isPending
                    ? "Copilot is working..."
                    : activeProjectId
                      ? "Ask about this project or request an action..."
                      : "Ask about your portfolio or request an action..."
                }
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
        className="flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border border-primary/30 bg-surface text-heading shadow-lg shadow-black/15 transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-on-primary hover:shadow-glow active:scale-95 dark:shadow-black/40"
        aria-label={open ? "Hide copilot" : "Open SiteMargin Copilot"}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
    </div>
  );
}

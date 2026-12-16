import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUp,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Sparkles,
  SquarePen,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import {
  askAssistant,
  confirmAssistantAction,
  getMyAgentCapabilities,
  type AssistantMessagePayload,
  type PendingAction,
} from "../../api/assistant";
import { getProject } from "../../api/projects";
import { useAuth } from "../../context/AuthContext";
import { SUBSCRIPTION_QUERY_KEY } from "../../hooks/useSubscription";
import { cn } from "../../lib/utils";

type MessageRole = "assistant" | "user";

interface ChatMessage {
  id: number;
  role: MessageRole;
  content: string;
  /** Shorter text shown in the bubble when it differs from what is sent (suggestion chips). */
  display?: string;
  toolsUsed?: string[];
  pendingAction?: PendingAction;
  actionState?: "pending" | "executing" | "confirmed" | "cancelled";
}

interface Suggestion {
  icon: typeof FileText;
  label: string;
  prompt: string;
}

const UUID_RE = /\/projects\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/;

const iconButton =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-page hover:text-heading";

/* ─── Markdown rendering ─── */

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
        <code key={`${index}-c`} className="rounded-md bg-page px-1.5 py-0.5 font-mono text-[12.5px] text-heading">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

type MdBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] };

function parseMarkdownBlocks(content: string): MdBlock[] {
  const lines = content.split("\n");
  const blocks: MdBlock[] = [];
  const paragraph: string[] = [];

  function flushParagraph() {
    if (paragraph.length === 0) return;
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
    paragraph.length = 0;
  }

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line || /^---+$/.test(line)) {
      flushParagraph();
      i++;
      continue;
    }

    if (line.includes("|") && i + 1 < lines.length && /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(lines[i + 1].trim())) {
      flushParagraph();
      const splitRow = (r: string) =>
        r
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const headers = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      blocks.push({ type: "heading", text: headingMatch[1] });
      i++;
      continue;
    }

    const listMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.+)$/);
    if (listMatch) {
      flushParagraph();
      const prev = blocks[blocks.length - 1];
      if (prev?.type === "list") {
        prev.items.push(listMatch[1]);
      } else {
        blocks.push({ type: "list", items: [listMatch[1]] });
      }
      i++;
      continue;
    }

    paragraph.push(line);
    i++;
  }

  flushParagraph();
  return blocks;
}

const NUMERIC_CELL = /^[−+(-]?\s*[$€£]?\s*[−-]?[\d,.]+\s*(%|[kKmMbB])?\)?$/;

function stripMarkup(cell: string) {
  return cell.replace(/\*\*|`/g, "").trim();
}

function isNegative(cell: string) {
  return /^[−(-]/.test(stripMarkup(cell)) || /^\$\s*[−-]/.test(stripMarkup(cell));
}

function MarkdownTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  const numericColumns = headers.map((_, col) => {
    const cells = rows.map((r) => stripMarkup(r[col] ?? "")).filter(Boolean);
    return cells.length > 0 && cells.every((c) => NUMERIC_CELL.test(c));
  });

  return (
    <div className="overflow-x-auto rounded-[10px] border border-border">
      <table className="w-full border-collapse text-left text-[13px] tabular-nums">
        <thead>
          <tr className="bg-page">
            {headers.map((h, hi) => (
              <th
                key={hi}
                scope="col"
                className={cn(
                  "whitespace-nowrap border-b border-border px-3 py-2 text-[12px] font-medium text-muted",
                  numericColumns[hi] && "text-right",
                )}
              >
                {renderInlineMarkdown(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="border-b border-border last:border-0">
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={cn(
                    "whitespace-nowrap px-3 py-2 text-heading",
                    numericColumns[ci] && "text-right",
                    numericColumns[ci] && isNegative(cell) && "font-medium text-danger",
                  )}
                >
                  {renderInlineMarkdown(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MessageContent({ content }: { content: string }) {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  return (
    <div className="space-y-3 text-[14px] leading-[1.6] text-heading/90">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h4 key={index} className="pt-1 text-[14px] font-semibold text-heading">
              {renderInlineMarkdown(block.text)}
            </h4>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className="space-y-1 pl-5">
              {block.items.map((item, idx) => (
                <li key={`${index}-${idx}`} className="list-disc marker:text-muted">
                  {renderInlineMarkdown(item)}
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "table") {
          return <MarkdownTable key={index} headers={block.headers} rows={block.rows} />;
        }
        return <p key={index}>{renderInlineMarkdown(block.text)}</p>;
      })}
    </div>
  );
}

/* ─── AI mark ─── */

function AiMark({ size = "h-7 w-7" }: { size?: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-[var(--ai-mark-bg)] text-[var(--ai-mark-fg)]",
        size,
      )}
    >
      <Sparkles className="h-[56%] w-[56%]" strokeWidth={2} fill="currentColor" fillOpacity={0.18} aria-hidden="true" />
    </span>
  );
}

/* ─── Change confirmation card ─── */

function ActionCard({
  action,
  state,
  onConfirm,
  onCancel,
}: {
  action: PendingAction;
  state: ChatMessage["actionState"];
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const destructive = action.severity === "destructive";
  const executing = state === "executing";

  return (
    <section aria-label={action.title} className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-start justify-between gap-3 border-b border-border px-3.5 py-3">
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-heading">{action.title}</div>
          {action.impact_summary && (
            <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{action.impact_summary}</p>
          )}
        </div>
        {destructive && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-danger-subtle px-2 py-0.5 text-[11.5px] font-medium text-danger">
            <AlertTriangle className="h-3 w-3" />
            Can't be undone
          </span>
        )}
      </div>

      {action.fields.length > 0 && (
        <dl className="space-y-2 px-3.5 py-3 text-[13.5px] tabular-nums">
          {action.fields.map((field, idx) => (
            <div key={idx} className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-muted">{field.label}</dt>
              <dd className="text-right font-medium text-heading">{field.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="px-3.5 pb-3.5">
        {state === "confirmed" ? (
          <p className="flex items-center gap-1.5 pt-1 text-[13px] font-medium text-success">
            <CheckCircle2 className="h-4 w-4" />
            Done. The change has been saved.
          </p>
        ) : state === "cancelled" ? (
          <p className="pt-1 text-[13px] text-muted">Cancelled. Nothing was changed.</p>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={executing}
              onClick={onCancel}
              className="h-9 flex-1 cursor-pointer rounded-[9px] border border-border bg-surface text-[13.5px] font-medium text-heading transition-colors hover:bg-page disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={executing}
              onClick={onConfirm}
              className={cn(
                "inline-flex h-9 flex-[2] cursor-pointer items-center justify-center gap-1.5 rounded-[9px] text-[13.5px] font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
                destructive ? "bg-danger text-white" : "bg-dark text-inverse",
              )}
            >
              {executing && <Loader2 className="h-4 w-4 animate-spin" />}
              {executing ? "Saving…" : "Confirm"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── SiteMargin AI panel ─── */

export function AppGuideAssistant() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, hasPermission } = useAuth();
  const canManageRoles = hasPermission("role.manage");

  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const messageIdRef = useRef(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  const activeProject = useQuery({
    queryKey: ["projects", activeProjectId],
    queryFn: () => getProject(activeProjectId as string),
    enabled: open && Boolean(activeProjectId),
  });

  const firstName = user?.full_name?.trim().split(/\s+/)[0];
  const scopeLabel = activeProjectId ? (activeProject.data?.name ?? "This project") : "All projects";

  const suggestions: Suggestion[] = useMemo(() => {
    if (activeProjectId) {
      return [
        {
          icon: BarChart3,
          label: "Which cost codes are over budget?",
          prompt: "Which cost codes on this project are over budget? Show budget, committed and variance in a table.",
        },
        {
          icon: FileText,
          label: "Summarise this month's cost report",
          prompt: "Draft a concise Monthly Cost Report (MCR) executive summary for this project with key KPIs and risks.",
        },
        {
          icon: TrendingUp,
          label: "Pending variations and accruals",
          prompt: "Summarize active WIP accruals and pending Client Variations on this project, and explain their margin impact.",
        },
      ];
    }
    return [
      {
        icon: AlertTriangle,
        label: "Which projects are at risk?",
        prompt: "Analyze my portfolio risks, rank projects by VAC, and highlight any at-risk projects in a clean table.",
      },
      {
        icon: TrendingUp,
        label: "Portfolio budget vs forecast",
        prompt: "Give me an executive portfolio briefing summarizing total budget, commitments, actuals, EAC, and VAC.",
      },
      {
        icon: Users,
        label: "List active employees and rates",
        prompt: "List the active employees in this workspace with their job titles and hourly rates.",
      },
    ];
  }, [activeProjectId]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, isPending]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) textareaRef.current?.focus();
  }, [open]);

  // Grow the composer with its content
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input, open]);

  async function askAi(question: string, display?: string) {
    const trimmed = question.trim();
    if (!trimmed || isPending) return;

    const userMessage: ChatMessage = { id: messageIdRef.current++, role: "user", content: trimmed, display };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsPending(true);

    const conversation: AssistantMessagePayload[] = nextMessages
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
          content: err instanceof Error ? err.message : "Unable to reach SiteMargin AI right now.",
        },
      ]);
    } finally {
      setIsPending(false);
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY });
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
          content: result.summary,
        },
      ]);
      queryClient.invalidateQueries();
    } catch (err) {
      setMessages((current) => [
        ...current.map((m) => (m.id === messageId ? { ...m, actionState: "pending" as const } : m)),
        {
          id: messageIdRef.current++,
          role: "assistant",
          content: err instanceof Error ? err.message : "The change could not be saved.",
        },
      ]);
    }
  }

  function handleCancelAction(messageId: number) {
    setMessages((current) =>
      current.map((m) => (m.id === messageId ? { ...m, actionState: "cancelled" as const } : m)),
    );
  }

  function handleCopy(id: number, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  }

  function handleReset() {
    setMessages([]);
    setInput("");
    textareaRef.current?.focus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    askAi(input);
  }

  const accessNote = myCaps.data
    ? myCaps.data.write_count > 0
      ? "Changes always ask for your confirmation."
      : "You have read-only access."
    : null;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-border bg-surface pl-2 pr-4 text-[13.5px] font-semibold text-heading shadow-md transition-all hover:-translate-y-0.5 hover:border-border-hover hover:shadow-lg active:scale-[0.98]"
        aria-label="Open SiteMargin AI"
      >
        <AiMark size="h-7 w-7" />
        Ask AI
      </button>
    );
  }

  return (
    <aside
      className={cn(
        "fixed inset-0 z-50 flex bg-page/70 p-2 backdrop-blur-sm sm:p-3 lg:static lg:z-auto lg:h-full lg:shrink-0 lg:bg-transparent lg:pl-0 lg:backdrop-blur-none",
        expanded ? "lg:w-[41rem]" : "lg:w-[28.5rem]",
      )}
    >
      <section
        aria-label="SiteMargin AI"
        className="flex min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-border bg-surface text-heading shadow-md"
      >
        {/* Header */}
        <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border pl-4 pr-2.5">
          <AiMark />
          <h2 className="flex-1 text-[15px] font-semibold">SiteMargin AI</h2>
          {canManageRoles && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/settings");
              }}
              title="AI permissions"
              aria-label="AI permissions"
              className={iconButton}
            >
              <SlidersHorizontal className="h-[17px] w-[17px]" />
            </button>
          )}
          {messages.length > 0 && (
            <button type="button" onClick={handleReset} title="New chat" aria-label="New chat" className={iconButton}>
              <SquarePen className="h-[17px] w-[17px]" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? "Make narrower" : "Make wider"}
            aria-label={expanded ? "Make narrower" : "Make wider"}
            className={cn(iconButton, "hidden lg:flex")}
          >
            {expanded ? <Minimize2 className="h-[17px] w-[17px]" /> : <Maximize2 className="h-[17px] w-[17px]" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            title="Close (Esc)"
            aria-label="Close SiteMargin AI"
            className={iconButton}
          >
            <X className="h-[17px] w-[17px]" />
          </button>
        </header>

        {/* Conversation */}
        <div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5">
          {messages.length === 0 ? (
            <div className="mt-auto flex flex-col gap-2">
              <h3 className="text-[22px] font-semibold tracking-tight text-heading">
                {firstName ? `Hi ${firstName}, how can I help?` : "How can I help?"}
              </h3>
              <p className="mb-4 text-[14px] leading-relaxed text-muted">
                Ask about budgets, commitments, change orders or forecasts.
                {accessNote && <> {accessNote}</>}
              </p>
              {suggestions.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => askAi(s.prompt, s.label)}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface px-3.5 py-3 text-left text-[14px] text-heading transition-colors hover:border-border-hover hover:bg-page"
                  >
                    <Icon className="h-[17px] w-[17px] shrink-0 text-primary" strokeWidth={2} />
                    {s.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {messages.map((message) =>
                message.role === "user" ? (
                  <div
                    key={message.id}
                    className="max-w-[85%] self-end whitespace-pre-wrap break-words rounded-2xl bg-[var(--ai-bubble)] px-3.5 py-2.5 text-[14px] leading-normal text-heading"
                  >
                    {message.display ?? message.content}
                  </div>
                ) : (
                  <div key={message.id} className="flex flex-col gap-2.5">
                    <MessageContent content={message.content} />

                    {message.pendingAction && (
                      <ActionCard
                        action={message.pendingAction}
                        state={message.actionState}
                        onConfirm={() => handleConfirmAction(message.id, message.pendingAction!)}
                        onCancel={() => handleCancelAction(message.id)}
                      />
                    )}

                    <div className="-ml-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(message.id, message.content)}
                        title="Copy"
                        aria-label="Copy answer"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-page hover:text-heading"
                      >
                        {copiedId === message.id ? (
                          <Check className="h-[15px] w-[15px] text-success" />
                        ) : (
                          <Copy className="h-[15px] w-[15px]" />
                        )}
                      </button>
                      {message.toolsUsed && message.toolsUsed.length > 0 && (
                        <span className="text-[12px] text-muted">
                          Checked {message.toolsUsed.length} live {message.toolsUsed.length === 1 ? "source" : "sources"}
                        </span>
                      )}
                    </div>
                  </div>
                ),
              )}

              {isPending && (
                <div className="flex items-center gap-2 text-[13.5px] text-muted" role="status">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Looking at your data…
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="shrink-0 px-3.5 pb-3.5">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-border bg-surface px-3.5 pb-2.5 pt-2.5 shadow-sm transition-colors focus-within:border-border-hover"
          >
            <label htmlFor="ai-input" className="sr-only">
              Message SiteMargin AI
            </label>
            <textarea
              id="ai-input"
              ref={textareaRef}
              value={input}
              disabled={isPending}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  askAi(input);
                }
              }}
              rows={messages.length === 0 ? 2 : 1}
              placeholder={messages.length === 0 ? "Ask anything…" : "Ask a follow-up…"}
              className="custom-scrollbar block max-h-40 w-full resize-none border-0 bg-transparent text-[14.5px] leading-normal text-heading outline-none placeholder:text-muted disabled:opacity-60"
            />
            <div className="mt-2 flex items-center gap-2">
              <span
                className="inline-flex h-7 max-w-[70%] items-center truncate rounded-full bg-page px-2.5 text-[12.5px] font-medium text-body"
                title={activeProjectId ? "Answers are based on this project" : "Answers are based on all projects"}
              >
                <span className="truncate">{scopeLabel}</span>
              </span>
              <button
                type="submit"
                disabled={!input.trim() || isPending}
                aria-label="Send message"
                className="ml-auto flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-dark text-inverse transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
                )}
              </button>
            </div>
          </form>
        </div>
      </section>
    </aside>
  );
}

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Database,
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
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
import { useAuth } from "../../context/AuthContext";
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

interface QuickCard {
  icon: typeof FileText;
  title: string;
  subtitle: string;
  prompt: string;
  accent: string;
}

const UUID_RE = /\/projects\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/;

/* ─── Rich Markdown Renderer (Headings, Financial Tables, Lists, Inline Code) ─── */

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
          className="rounded-md border border-border/70 bg-page px-1.5 py-0.5 font-mono text-[11.5px] text-heading"
        >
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
    const raw = lines[i];
    const line = raw.trim();

    if (!line || /^---+$/.test(line)) {
      flushParagraph();
      i++;
      continue;
    }

    // Markdown table detection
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

    // Headings (#, ##, ###)
    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      blocks.push({ type: "heading", text: headingMatch[1] });
      i++;
      continue;
    }

    // Bullet / numbered lists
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

function MessageContent({ content }: { content: string }) {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  return (
    <div className="space-y-2.5 text-[13.5px] leading-[1.6] text-body tabular-nums">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h4 key={index} className="pt-1 text-[13px] font-semibold tracking-tight text-heading">
              {renderInlineMarkdown(block.text)}
            </h4>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className="space-y-1.5 pl-4">
              {block.items.map((item, idx) => (
                <li key={`${index}-${idx}`} className="list-disc marker:text-primary/70">
                  {renderInlineMarkdown(item)}
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "table") {
          return (
            <div key={index} className="my-2 overflow-x-auto rounded-xl border border-border bg-page/60">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface/80 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    {block.headers.map((h, hi) => (
                      <th key={hi} className="whitespace-nowrap px-3 py-2">
                        {renderInlineMarkdown(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {block.rows.map((row, ri) => (
                    <tr key={ri} className="hover:bg-surface/40">
                      {row.map((cell, ci) => (
                        <td key={ci} className="whitespace-nowrap px-3 py-2 text-body">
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
        return <p key={index}>{renderInlineMarkdown(block.text)}</p>;
      })}
    </div>
  );
}

/* ─── Geometric SiteMargin Copilot Emblem ─── */

function CopilotMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="5" rx="1.8" fill="currentColor" />
      <rect x="5" y="5" width="5" height="13" rx="1.8" fill="currentColor" />
      <rect x="5" y="13.5" width="22" height="5" rx="1.8" fill="currentColor" opacity="0.88" />
      <rect x="22" y="13.5" width="5" height="13.5" rx="1.8" fill="currentColor" opacity="0.88" />
      <rect x="5" y="22" width="22" height="5" rx="1.8" fill="currentColor" opacity="0.88" />
    </svg>
  );
}

/* ─── Main Copilot Component ─── */

export function AppGuideAssistant() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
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

  const quickCards: QuickCard[] = useMemo(() => {
    if (activeProjectId) {
      return [
        {
          icon: FileText,
          title: "Draft MCR Executive Brief",
          subtitle: "Boardroom summary with live EAC, VAC & gross margin",
          prompt: "Draft a concise Monthly Cost Report (MCR) executive summary for this project with key KPIs and risks.",
          accent: "text-primary bg-primary/12 border-primary/25",
        },
        {
          icon: AlertTriangle,
          title: "Audit WBS Overruns & Risks",
          subtitle: "Identify negative VAC packages and cost drift",
          prompt: "Audit this project for WBS cost overruns, commitment variances, and margin risks in a compact table.",
          accent: "text-amber-400 bg-amber-500/12 border-amber-500/25",
        },
        {
          icon: TrendingUp,
          title: "Pending VOs & Accrual Impact",
          subtitle: "Analyze unbilled WIP and pending revenue upside",
          prompt: "Summarize active WIP accruals and pending Client Variations on this project, and explain their margin impact.",
          accent: "text-emerald-400 bg-emerald-500/12 border-emerald-500/25",
        },
      ];
    }
    return [
      {
        icon: AlertTriangle,
        title: "Portfolio Risk Audit",
        subtitle: "Flag at-risk jobs and forecast variance drivers",
        prompt: "Analyze my portfolio risks, rank projects by VAC, and highlight any at-risk projects in a clean table.",
        accent: "text-amber-400 bg-amber-500/12 border-amber-500/25",
      },
      {
        icon: TrendingUp,
        title: "Executive Portfolio Briefing",
        subtitle: "Rollup of budget, committed, actuals & EAC",
        prompt: "Give me an executive portfolio briefing summarizing total budget, commitments, actuals, EAC, and VAC.",
        accent: "text-primary bg-primary/12 border-primary/25",
      },
      {
        icon: Users,
        title: "Team & Employee Directory",
        subtitle: "Inspect active staff, trades, and hourly rates",
        prompt: "List the active employees in this workspace with their job titles and hourly rates.",
        accent: "text-sky-400 bg-sky-500/12 border-sky-500/25",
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

  // Auto-resize composer textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  async function askCopilot(question: string) {
    const trimmed = question.trim();
    if (!trimmed || isPending) return;

    const userMessage: ChatMessage = { id: messageIdRef.current++, role: "user", content: trimmed };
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
          content: err instanceof Error ? err.message : "Unable to reach SiteMargin Copilot right now.",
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
          content: `**Executed:** ${result.summary}`,
        },
      ]);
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
        content: `Cancelled **${title}**. No records were changed.`,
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
    setMessages([]);
    setInput("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    askCopilot(input);
  }

  const capSummary = myCaps.data
    ? `${myCaps.data.read_count} Read · ${
        myCaps.data.write_count > 0 ? `${myCaps.data.write_count} Actions` : "Read-Only"
      }`
    : "RBAC Governed";

  return (
    <>
      {open && (
        <section
          aria-label="SiteMargin Copilot"
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden border border-border/90 bg-surface text-body shadow-2xl shadow-black/25 transition-all duration-200 dark:shadow-black/70",
            expanded
              ? "bottom-3 right-3 top-3 w-[min(37rem,calc(100vw-1.5rem))] rounded-2xl"
              : "bottom-20 right-5 h-[min(44rem,calc(100vh-6.5rem))] w-[min(28.5rem,calc(100vw-2rem))] rounded-2xl",
          )}
        >
          {/* Subtle Luminous Top Specular Hairline */}
          <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

          {/* Executive Header */}
          <header className="flex items-center justify-between gap-3 border-b border-border/80 bg-surface/95 px-4 py-3.5 backdrop-blur">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/12 text-primary shadow-sm">
                <CopilotMark className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-[14.5px] font-semibold tracking-tight text-heading">
                    SiteMargin Copilot
                  </h2>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {activeProjectId ? "Project" : "Portfolio"}
                  </span>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <ShieldCheck className="h-3 w-3 text-primary/80" />
                  {capSummary}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {canManageRoles && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/settings");
                  }}
                  title="Configure Role AI Permissions in Settings"
                  className="cursor-pointer rounded-lg p-1.5 text-muted transition-colors hover:bg-page hover:text-heading"
                  aria-label="AI permissions settings"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                title={expanded ? "Compact view" : "Expand panel"}
                className="cursor-pointer rounded-lg p-1.5 text-muted transition-colors hover:bg-page hover:text-heading"
                aria-label={expanded ? "Compact view" : "Expand panel"}
              >
                {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="New conversation"
                  className="cursor-pointer rounded-lg p-1.5 text-muted transition-colors hover:bg-page hover:text-heading"
                  aria-label="New conversation"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close (Esc)"
                className="cursor-pointer rounded-lg p-1.5 text-muted transition-colors hover:bg-page hover:text-heading"
                aria-label="Close copilot"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Body — Empty Welcome Canvas OR Editorial Conversation Stream */}
          <div className="custom-scrollbar flex-1 overflow-y-auto bg-page/40 px-4 py-5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="pt-3 text-center">
                  <div className="relative mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/35 bg-surface text-primary shadow-md">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold tracking-tight text-heading">
                    Live Cost Control Intelligence
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[22rem] text-xs leading-relaxed text-muted">
                    Ask questions grounded in your live {activeProjectId ? "project" : "portfolio"} data, draft
                    executive briefs, or request governed actions with confirmation.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="px-1 text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                    Quick workflows · {activeProjectId ? "Active Project" : "Workspace"}
                  </p>
                  <div className="space-y-2">
                    {quickCards.map((card) => {
                      const Icon = card.icon;
                      return (
                        <button
                          key={card.title}
                          type="button"
                          onClick={() => askCopilot(card.prompt)}
                          className="group flex w-full cursor-pointer items-start gap-3 rounded-xl border border-border/80 bg-surface p-3 text-left transition-all hover:border-primary/45 hover:bg-surface/90 hover:shadow-sm"
                        >
                          <div
                            className={cn(
                              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                              card.accent,
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-semibold text-heading transition-colors group-hover:text-primary">
                              {card.title}
                            </div>
                            <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{card.subtitle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((message) =>
                  message.role === "user" ? (
                    <div key={message.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2.5 text-[13.5px] font-medium leading-relaxed text-on-primary shadow-sm">
                        {message.content}
                      </div>
                    </div>
                  ) : (
                    <div key={message.id} className="space-y-2.5">
                      {/* Editorial Assistant Turn Header */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                            <CopilotMark className="h-3.5 w-3.5" />
                          </div>
                          <span className="text-xs font-semibold text-heading">Copilot</span>
                          {message.toolsUsed && message.toolsUsed.length > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
                              <Database className="h-2.5 w-2.5 text-primary" />
                              {message.toolsUsed.length} live{" "}
                              {message.toolsUsed.length === 1 ? "query" : "queries"}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(message.id, message.content)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-muted transition-colors hover:bg-surface hover:text-heading"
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

                      {/* Structured Content Container */}
                      <div className="rounded-2xl border border-border/80 bg-surface px-4 py-3.5 shadow-sm">
                        <MessageContent content={message.content} />
                      </div>

                      {/* Human-in-the-Loop Impact & Confirmation Card */}
                      {message.pendingAction && (
                        <div
                          className={cn(
                            "overflow-hidden rounded-2xl border bg-surface shadow-md",
                            message.pendingAction.severity === "destructive"
                              ? "border-red-500/40"
                              : "border-amber-500/40",
                          )}
                        >
                          <div
                            className={cn(
                              "flex items-center justify-between gap-2 border-b px-4 py-2.5",
                              message.pendingAction.severity === "destructive"
                                ? "border-red-500/20 bg-red-500/10"
                                : "border-amber-500/20 bg-amber-500/10",
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <AlertTriangle
                                className={cn(
                                  "h-4 w-4 shrink-0",
                                  message.pendingAction.severity === "destructive"
                                    ? "text-red-400"
                                    : "text-amber-400",
                                )}
                              />
                              <span className="text-xs font-semibold text-heading">
                                {message.pendingAction.title}
                              </span>
                            </div>
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase",
                                message.pendingAction.severity === "destructive"
                                  ? "bg-red-500/20 text-red-300"
                                  : "bg-amber-500/20 text-amber-300",
                              )}
                            >
                              Approval Required
                            </span>
                          </div>

                          <div className="space-y-3 p-4">
                            <div className="rounded-xl border border-border/70 bg-page/60 px-3 py-2.5 text-xs leading-relaxed text-body">
                              <span className="font-semibold text-heading">Impact: </span>
                              {message.pendingAction.impact_summary}
                            </div>

                            {message.pendingAction.fields.length > 0 && (
                              <div className="divide-y divide-border/50 rounded-xl border border-border/70 bg-page/40 px-3 text-xs tabular-nums">
                                {message.pendingAction.fields.map((f, idx) => (
                                  <div key={idx} className="flex items-center justify-between gap-3 py-2">
                                    <span className="shrink-0 text-muted">{f.label}</span>
                                    <span className="text-right font-medium text-heading">{f.value}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center gap-2 pt-0.5">
                              {message.actionState === "confirmed" ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Confirmed &amp; applied to workspace
                                </span>
                              ) : message.actionState === "cancelled" ? (
                                <span className="text-xs font-medium text-muted">Action cancelled</span>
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
                                        Executing...
                                      </>
                                    ) : (
                                      "Confirm & Execute"
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={message.actionState === "executing"}
                                    onClick={() => handleCancelAction(message.id, message.pendingAction!.title)}
                                    className="cursor-pointer rounded-xl border border-border bg-page px-3.5 py-2 text-xs font-medium text-body transition-colors hover:text-heading disabled:opacity-60"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ),
                )}

                {isPending && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      </div>
                      <span className="text-xs font-medium text-muted">Querying live workspace data...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Sleek Studio Composer */}
          <div className="border-t border-border/80 bg-surface px-4 pb-3.5 pt-3">
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2 rounded-2xl border border-border bg-page/80 p-1.5 transition-all focus-within:border-primary/60 focus-within:bg-surface focus-within:ring-2 focus-within:ring-primary/15"
            >
              <textarea
                ref={textareaRef}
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
                  activeProjectId
                    ? "Ask about this project or request an action..."
                    : "Ask about portfolio margins, risks, or actions..."
                }
                className="custom-scrollbar max-h-[120px] min-h-[38px] flex-1 resize-none border-0 bg-transparent px-2.5 py-2 text-[13.5px] text-heading outline-none placeholder:text-muted disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!input.trim() || isPending}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm transition-all hover:opacity-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4 stroke-[2.5]" />}
              </button>
            </form>
            <div className="mt-1.5 flex items-center justify-between px-1 text-[10.5px] text-muted">
              <span>Grounded in live workspace data</span>
              <span>Enter to send · Esc to close</span>
            </div>
          </div>
        </section>
      )}

      {/* Sleek Executive Launcher Pill */}
      {!expanded && (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className={cn(
            "fixed bottom-5 right-5 z-40 flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-semibold shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5 active:scale-95 dark:shadow-black/50",
            open
              ? "border-border bg-surface text-heading hover:border-primary/50"
              : "border-primary/40 bg-surface text-heading hover:border-primary hover:shadow-glow",
          )}
          aria-label={open ? "Close SiteMargin Copilot" : "Open SiteMargin Copilot"}
        >
          {open ? (
            <>
              <X className="h-4 w-4 text-muted" />
              <span>Close</span>
            </>
          ) : (
            <>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Copilot</span>
            </>
          )}
        </button>
      )}
    </>
  );
}

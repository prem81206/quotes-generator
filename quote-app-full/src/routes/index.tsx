import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Sparkles,
  Quote as QuoteIcon,
  Loader2,
  History,
  RefreshCw,
  Database,
  Server,
  Globe,
  AlertCircle,
  Trash2,
  Clock,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import {
  generateQuote,
  fetchHistory,
  isUsingMock,
  type Quote,
} from "@/lib/quote-api";

export const Route = createFileRoute("/")({
  component: Index,
});

function timeAgo(iso: string) {
  const d = (Date.now() - new Date(iso).getTime()) / 1000;
  if (d < 60) return `${Math.floor(d)}s ago`;
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

function Index() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [history, setHistory] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const h = await fetchHistory();
      setHistory(h);
      if (!quote && h.length) setQuote(h[0]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onGenerate = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const q = await generateQuote();
      setQuote(q);
      setHistory((h) => [q, ...h]);
      toast.success("New quote saved", {
        description: `— ${q.author}`,
      });
    } catch (e) {
      setError((e as Error).message);
      toast.error("Failed to generate", { description: (e as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const clearLocalHistory = () => {
    setHistory([]);
    toast("Local view cleared", { description: "Backend records are kept." });
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Toaster position="top-center" theme="dark" richColors />
      <div className="absolute inset-0 grid-bg" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl glass animate-glow">
              <Sparkles className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                Dashboard · v1.0
              </p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Quantum <span className="font-serif-app text-accent">Quotes</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span
              className={`inline-block h-2 w-2 rounded-full pulse-dot ${
                isUsingMock() ? "bg-amber-400" : "bg-emerald-400"
              }`}
            />
            {isUsingMock() ? "Demo mode (Flask offline)" : "Connected to Flask · SQLite"}
          </div>
        </header>

        {/* Workflow visualization */}
        <WorkflowStrip />

        {/* Main grid */}
        <main className="mt-8 grid gap-6 lg:grid-cols-5">
          {/* Quote card + generator */}
          <section className="lg:col-span-3">
            <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-10">
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
              <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />

              <div className="relative">
                <div className="mb-6 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/30 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    <QuoteIcon className="h-3 w-3" /> Latest quote
                  </span>
                  {quote && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" /> {timeAgo(quote.created_at)}
                    </span>
                  )}
                </div>

                <div className="min-h-[180px]">
                  {!quote && !loading && (
                    <p className="font-serif-app text-2xl text-muted-foreground sm:text-3xl">
                      Press <span className="text-accent">Generate</span> to summon your first quote…
                    </p>
                  )}
                  {loading && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Loader2 className="h-5 w-5 animate-spin text-accent" />
                      Channeling the wisdom of the network…
                    </div>
                  )}
                  {quote && !loading && (
                    <div key={quote.id} className="animate-fade-up">
                      <p className="font-serif-app text-3xl leading-snug text-foreground sm:text-4xl">
                        “{quote.quote}”
                      </p>
                      <p className="mt-5 font-mono text-sm uppercase tracking-[0.2em] text-accent">
                        — {quote.author}
                      </p>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="mt-6 flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    onClick={onGenerate}
                    disabled={loading}
                    className="btn-neon inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    Generate New Quote
                  </button>
                  <button
                    onClick={loadHistory}
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/30 px-4 py-3 text-sm text-foreground transition hover:bg-background/50"
                  >
                    <RefreshCw className="h-4 w-4" /> Refresh
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* History */}
          <aside className="lg:col-span-2">
            <div className="glass flex h-full flex-col overflow-hidden rounded-3xl">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-accent" />
                  <h2 className="text-sm font-semibold tracking-wide">History</h2>
                  <span className="rounded-full bg-background/40 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {history.length}
                  </span>
                </div>
                <button
                  onClick={clearLocalHistory}
                  className="rounded-md p-1.5 text-muted-foreground transition hover:bg-background/40 hover:text-foreground"
                  aria-label="Clear local view"
                  title="Clear local view"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="thin-scroll max-h-[520px] flex-1 overflow-y-auto p-3">
                {historyLoading && (
                  <div className="flex items-center justify-center py-10 text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
                  </div>
                )}
                {!historyLoading && history.length === 0 && (
                  <p className="px-3 py-10 text-center text-sm text-muted-foreground">
                    No quotes yet. Generate one to start your archive.
                  </p>
                )}
                <ul className="space-y-2">
                  {history.map((h) => (
                    <li
                      key={h.id}
                      className="group cursor-pointer rounded-2xl border border-transparent bg-background/20 p-3 transition hover:border-border hover:bg-background/40"
                      onClick={() => setQuote(h)}
                    >
                      <p className="line-clamp-2 text-sm text-foreground">“{h.quote}”</p>
                      <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                        <span className="truncate text-accent">— {h.author}</span>
                        <span>{timeAgo(h.created_at)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </main>

        <footer className="mt-10 text-center font-mono text-[11px] text-muted-foreground">
          React · Vite · Flask · SQLite · api.quotable.io
        </footer>
      </div>
    </div>
  );
}

function WorkflowStrip() {
  const steps = [
    { icon: Globe, label: "Frontend", sub: "React + Vite" },
    { icon: Server, label: "Backend", sub: "Python Flask" },
    { icon: Database, label: "Database", sub: "SQLite" },
  ];
  return (
    <div className="glass relative overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="grid grid-cols-3 items-center gap-2 sm:gap-4">
        {steps.map((s, i) => (
          <div key={s.label} className="relative flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-background/40 text-accent">
              <s.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{s.label}</p>
              <p className="truncate font-mono text-[11px] text-muted-foreground">{s.sub}</p>
            </div>
            {i < steps.length - 1 && (
              <svg
                className="pointer-events-none absolute right-[-40%] top-1/2 hidden h-6 w-[80%] -translate-y-1/2 sm:block"
                viewBox="0 0 100 20"
                fill="none"
              >
                <path
                  d="M2 10 H 98"
                  stroke="url(#g)"
                  strokeWidth="1.5"
                  className="flow-path"
                />
                <path d="M92 4 L 98 10 L 92 16" stroke="url(#g)" strokeWidth="1.5" fill="none" />
                <defs>
                  <linearGradient id="g" x1="0" x2="1">
                    <stop offset="0%" stopColor="oklch(0.78 0.18 290)" />
                    <stop offset="100%" stopColor="oklch(0.82 0.16 215)" />
                  </linearGradient>
                </defs>
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

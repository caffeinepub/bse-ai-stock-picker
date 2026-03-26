import { Skeleton } from "@/components/ui/skeleton";
import { Activity, TrendingDown, TrendingUp } from "lucide-react";
import type { MarketOverview } from "../backend.d";

interface TickerItem {
  label: string;
  value: string;
  change: string;
  positive: boolean;
}

interface MarketTickerProps {
  data: MarketOverview | undefined;
  isLoading: boolean;
}

const FALLBACK_TICKERS: TickerItem[] = [
  { label: "SENSEX", value: "79,648.52", change: "+0.42%", positive: true },
  { label: "NIFTY 50", value: "24,131.10", change: "+0.38%", positive: true },
  {
    label: "NIFTY BANK",
    value: "51,240.85",
    change: "-0.12%",
    positive: false,
  },
  { label: "RELIANCE", value: "₹2,904.10", change: "+1.14%", positive: true },
  { label: "TCS", value: "₹3,720.55", change: "-0.56%", positive: false },
  { label: "INFOSYS", value: "₹1,568.40", change: "+0.81%", positive: true },
  { label: "HDFC BANK", value: "₹1,742.20", change: "+0.29%", positive: true },
  { label: "ITC", value: "₹498.75", change: "+0.63%", positive: true },
];

export function MarketTicker({ data, isLoading }: MarketTickerProps) {
  const tickers: TickerItem[] = data
    ? [
        ...(data.sensexValue != null
          ? [
              {
                label: "SENSEX",
                value: data.sensexValue.toLocaleString("en-IN"),
                change: data.marketSentiment,
                positive: !data.marketSentiment.startsWith("-"),
              },
            ]
          : [{ label: "SENSEX", value: "N/A", change: "–", positive: true }]),
        ...data.topGainers.map((s) => ({
          label: s.ticker,
          value: s.companyName.split(" ")[0],
          change: "+↑",
          positive: true,
        })),
        ...data.topLosers.map((s) => ({
          label: s.ticker,
          value: s.companyName.split(" ")[0],
          change: "-↓",
          positive: false,
        })),
        ...FALLBACK_TICKERS.slice(0, 4),
      ]
    : FALLBACK_TICKERS;

  const doubled = [...tickers, ...tickers];

  if (isLoading) {
    return (
      <div className="ticker-strip w-full py-2 px-4 flex gap-4 overflow-hidden">
        {["a", "b", "c", "d", "e", "f"].map((k) => (
          <Skeleton key={k} className="h-6 w-28 shrink-0 rounded" />
        ))}
      </div>
    );
  }

  return (
    <div className="ticker-strip w-full overflow-hidden py-2.5">
      <div
        className="flex items-center gap-1 animate-ticker-scroll"
        style={{ width: "max-content" }}
      >
        {doubled.map((ticker, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: ticker strip intentionally uses index for doubled array
          <div
            key={`${ticker.label}-${i}`}
            className="shrink-0 flex items-center gap-2 px-3 py-1 rounded mx-1"
            style={{ background: "oklch(0.19 0.025 252)" }}
          >
            {ticker.positive ? (
              <TrendingUp
                className="w-3.5 h-3.5"
                style={{ color: "oklch(0.72 0.185 145)" }}
              />
            ) : (
              <TrendingDown
                className="w-3.5 h-3.5"
                style={{ color: "oklch(0.604 0.218 25)" }}
              />
            )}
            <span className="text-xs font-semibold text-foreground">
              {ticker.label}
            </span>
            <span className="text-xs text-muted-foreground">
              {ticker.value}
            </span>
            <span
              className="text-xs font-medium"
              style={{
                color: ticker.positive
                  ? "oklch(0.72 0.185 145)"
                  : "oklch(0.604 0.218 25)",
              }}
            >
              {ticker.change}
            </span>
          </div>
        ))}
      </div>
      {/* Market sentiment badge */}
      {data && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 items-center gap-1.5 text-xs font-medium hidden md:flex">
          <Activity className="w-3.5 h-3.5 text-primary" />
          <span className="text-muted-foreground">Sentiment:</span>
          <span className="text-foreground">{data.marketSentiment}</span>
        </div>
      )}
    </div>
  );
}

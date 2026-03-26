import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity,
  BarChart3,
  Globe,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useMarketOverview } from "../hooks/useQueries";

const MOCK_INSIGHTS = [
  {
    title: "IT Sector Momentum",
    summary:
      "Indian IT companies are seeing renewed interest as global tech spending recovers. TCS, Infosys, and Wipro lead the rally.",
    tag: "Bullish",
    positive: true,
  },
  {
    title: "Banking Sector Caution",
    summary:
      "Rising NPA concerns and RBI's hawkish stance may pressure banking stocks in the near term. Monitor HDFC Bank and ICICI closely.",
    tag: "Cautious",
    positive: false,
  },
  {
    title: "Energy Sector Outlook",
    summary:
      "Reliance Industries and ONGC benefit from stable crude prices. Renewable energy pivot adds long-term value.",
    tag: "Positive",
    positive: true,
  },
  {
    title: "FMCG Defensive Play",
    summary:
      "Consumption stocks remain resilient amid market volatility. HUL and ITC offer stability for conservative portfolios.",
    tag: "Neutral",
    positive: true,
  },
];

const SKELETON_KEYS = ["s1", "s2", "s3", "s4"];

export function MarketInsightsView() {
  const { data, isLoading } = useMarketOverview();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Market Insights
        </h2>
        <p className="text-muted-foreground text-sm">
          AI-curated analysis of BSE market trends and sector movements.
        </p>
      </div>

      {/* Market Overview card */}
      <div
        className="rounded-xl p-6"
        style={{
          background: "oklch(0.155 0.022 252)",
          border: "1px solid oklch(0.565 0.22 262 / 0.25)",
        }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">
            Market Overview
          </h3>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {SKELETON_KEYS.map((k) => (
              <Skeleton key={k} className="h-20 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div
              className="rounded-lg p-4"
              style={{ background: "oklch(0.19 0.025 252)" }}
            >
              <p className="text-xs text-muted-foreground mb-1">SENSEX</p>
              <p className="text-xl font-bold text-foreground">
                {data?.sensexValue != null
                  ? data.sensexValue.toLocaleString("en-IN")
                  : "N/A"}
              </p>
            </div>
            <div
              className="rounded-lg p-4"
              style={{ background: "oklch(0.19 0.025 252)" }}
            >
              <p className="text-xs text-muted-foreground mb-1">Sentiment</p>
              <div className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-primary" />
                <p className="text-sm font-semibold text-foreground">
                  {data?.marketSentiment ?? "N/A"}
                </p>
              </div>
            </div>
            <div
              className="rounded-lg p-4"
              style={{ background: "oklch(0.19 0.025 252)" }}
            >
              <p className="text-xs text-muted-foreground mb-2">Top Gainers</p>
              <div className="flex flex-col gap-1">
                {(data?.topGainers ?? []).slice(0, 2).map((s) => (
                  <div key={s.ticker} className="flex items-center gap-1">
                    <TrendingUp
                      className="w-3 h-3"
                      style={{ color: "oklch(0.72 0.185 145)" }}
                    />
                    <span className="text-xs text-foreground font-mono">
                      {s.ticker}
                    </span>
                  </div>
                ))}
                {(data?.topGainers ?? []).length === 0 && (
                  <span className="text-xs text-muted-foreground">–</span>
                )}
              </div>
            </div>
            <div
              className="rounded-lg p-4"
              style={{ background: "oklch(0.19 0.025 252)" }}
            >
              <p className="text-xs text-muted-foreground mb-2">Top Losers</p>
              <div className="flex flex-col gap-1">
                {(data?.topLosers ?? []).slice(0, 2).map((s) => (
                  <div key={s.ticker} className="flex items-center gap-1">
                    <TrendingDown
                      className="w-3 h-3"
                      style={{ color: "oklch(0.604 0.218 25)" }}
                    />
                    <span className="text-xs text-foreground font-mono">
                      {s.ticker}
                    </span>
                  </div>
                ))}
                {(data?.topLosers ?? []).length === 0 && (
                  <span className="text-xs text-muted-foreground">–</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Insights grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {MOCK_INSIGHTS.map((insight, i) => (
          <div
            key={insight.title}
            className="rounded-xl p-5"
            style={{
              background: "oklch(0.155 0.022 252)",
              border: insight.positive
                ? "1px solid oklch(0.565 0.22 262 / 0.2)"
                : "1px solid oklch(0.604 0.218 25 / 0.2)",
            }}
            data-ocid={`insights.item.${i + 1}`}
          >
            <div className="flex items-start justify-between mb-3">
              <h4 className="font-semibold text-foreground text-sm">
                {insight.title}
              </h4>
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ml-2"
                style={{
                  background: insight.positive
                    ? "oklch(0.72 0.185 145 / 0.15)"
                    : "oklch(0.78 0.17 80 / 0.15)",
                  color: insight.positive
                    ? "oklch(0.72 0.185 145)"
                    : "oklch(0.78 0.17 80)",
                }}
              >
                {insight.tag}
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {insight.summary}
            </p>
            <div className="mt-3 flex items-center gap-1 text-xs text-primary">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>AI Insight · Updated today</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { AlertTriangle, RefreshCw, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Footer } from "./components/Footer";
import { HeroSection } from "./components/HeroSection";
import { InvestorInspiration } from "./components/InvestorInspiration";
import { MarketInsightsView } from "./components/MarketInsightsView";
import { MarketTicker } from "./components/MarketTicker";
import { Navbar } from "./components/Navbar";
import { PortfolioView } from "./components/PortfolioView";
import { ScreenerView } from "./components/ScreenerView";
import { StockCard } from "./components/StockCard";
import { StockCardSkeleton } from "./components/StockCardSkeleton";
import { useMarketOverview, useTopRecommendations } from "./hooks/useQueries";

const SKELETON_KEYS = ["sk1", "sk2", "sk3", "sk4", "sk5", "sk6"];

function useWatchlist() {
  const [watchlist, setWatchlist] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem("bse_watchlist");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  const toggle = (ticker: string) => {
    setWatchlist((prev) => {
      const next = new Set(prev);
      if (next.has(ticker)) {
        next.delete(ticker);
      } else {
        next.add(ticker);
      }
      try {
        localStorage.setItem("bse_watchlist", JSON.stringify([...next]));
      } catch {}
      return next;
    });
  };

  return { watchlist, toggle };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSector, setFilterSector] = useState("all");
  const [sortBy, setSortBy] = useState("score");

  const {
    data: recommendations,
    isLoading: recsLoading,
    isError: recsError,
  } = useTopRecommendations();
  const { data: marketOverview, isLoading: marketLoading } =
    useMarketOverview();
  const { watchlist, toggle: toggleWatchlist } = useWatchlist();

  const sectors = useMemo(() => {
    const s = new Set(recommendations.map((r) => r.stock.sector));
    return ["all", ...Array.from(s)];
  }, [recommendations]);

  const filteredRecs = useMemo(() => {
    let list = [...recommendations];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.stock.companyName.toLowerCase().includes(q) ||
          r.stock.ticker.toLowerCase().includes(q) ||
          r.stock.bseCode.includes(q),
      );
    }

    if (filterSector !== "all") {
      list = list.filter((r) => r.stock.sector === filterSector);
    }

    if (sortBy === "score") {
      list.sort((a, b) => b.aiScore - a.aiScore);
    } else if (sortBy === "price_asc") {
      list.sort((a, b) => (a.lastPrice ?? 0) - (b.lastPrice ?? 0));
    } else if (sortBy === "price_desc") {
      list.sort((a, b) => (b.lastPrice ?? 0) - (a.lastPrice ?? 0));
    } else if (sortBy === "recommendation") {
      const order = ["STRONG BUY", "BUY", "HOLD", "SELL"];
      list.sort(
        (a, b) =>
          order.indexOf(a.recommendation) - order.indexOf(b.recommendation),
      );
    }

    return list;
  }, [recommendations, searchQuery, filterSector, sortBy]);

  return (
    <div className="min-h-screen bg-background font-inter">
      <Navbar
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === "Dashboard" && (
        <>
          <HeroSection />

          {/* Market ticker strip */}
          <div className="relative">
            <MarketTicker data={marketOverview} isLoading={marketLoading} />
          </div>

          {/* Main content */}
          <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
            {/* Section header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  Featured AI Stock Picks
                  <span
                    className="text-sm font-normal px-2 py-0.5 rounded text-primary"
                    style={{
                      background: "oklch(0.565 0.22 262 / 0.12)",
                      border: "1px solid oklch(0.565 0.22 262 / 0.25)",
                    }}
                  >
                    BSE
                  </span>
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  AI-ranked picks based on technical analysis, fundamentals, and
                  market sentiment
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Select value={filterSector} onValueChange={setFilterSector}>
                  <SelectTrigger
                    className="w-36 h-8 text-xs bg-muted/40 border-border/60"
                    data-ocid="stocks.select"
                  >
                    <SelectValue placeholder="Sector" />
                  </SelectTrigger>
                  <SelectContent>
                    {sectors.map((s) => (
                      <SelectItem key={s} value={s} className="text-xs">
                        {s === "all" ? "All Sectors" : s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger
                    className="w-36 h-8 text-xs bg-muted/40 border-border/60"
                    data-ocid="stocks.select"
                  >
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="score" className="text-xs">
                      AI Score
                    </SelectItem>
                    <SelectItem value="recommendation" className="text-xs">
                      Recommendation
                    </SelectItem>
                    <SelectItem value="price_desc" className="text-xs">
                      Price: High → Low
                    </SelectItem>
                    <SelectItem value="price_asc" className="text-xs">
                      Price: Low → High
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Error state */}
            {recsError && (
              <div
                className="rounded-xl p-8 text-center mb-8"
                style={{
                  background: "oklch(0.155 0.022 252)",
                  border: "1px solid oklch(0.604 0.218 25 / 0.3)",
                }}
                data-ocid="stocks.error_state"
              >
                <AlertTriangle
                  className="w-10 h-10 mx-auto mb-3"
                  style={{ color: "oklch(0.604 0.218 25)" }}
                />
                <h3 className="font-semibold text-foreground mb-1">
                  Failed to load recommendations
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  The AI engine is initialising. Please try refreshing.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.location.reload()}
                  className="border-destructive/30 text-destructive hover:bg-destructive/10"
                  data-ocid="stocks.button"
                >
                  <RefreshCw className="w-4 h-4 mr-2" /> Retry
                </Button>
              </div>
            )}

            {/* Stock cards grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {recsLoading ? (
                SKELETON_KEYS.map((k) => <StockCardSkeleton key={k} />)
              ) : filteredRecs.length === 0 && !recsError ? (
                <div
                  className="col-span-full rounded-xl p-12 text-center"
                  style={{
                    background: "oklch(0.155 0.022 252)",
                    border: "1px solid oklch(0.565 0.22 262 / 0.15)",
                  }}
                  data-ocid="stocks.empty_state"
                >
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold text-foreground mb-2">
                    No recommendations found
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Try adjusting your filters or search query.
                  </p>
                </div>
              ) : (
                filteredRecs.map((rec, i) => (
                  <motion.div
                    key={rec.stock.ticker}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.07 }}
                  >
                    <StockCard
                      rec={rec}
                      index={i + 1}
                      inWatchlist={watchlist.has(rec.stock.ticker)}
                      onToggleWatchlist={toggleWatchlist}
                    />
                  </motion.div>
                ))
              )}
            </div>

            {/* Watchlist summary */}
            {watchlist.size > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-10 rounded-xl p-5"
                style={{
                  background: "oklch(0.155 0.022 252)",
                  border: "1px solid oklch(0.78 0.17 80 / 0.3)",
                }}
              >
                <h3 className="font-semibold text-foreground mb-2 text-sm flex items-center gap-2">
                  <span style={{ color: "oklch(0.78 0.17 80)" }}>★</span>
                  Watchlist ({watchlist.size} stock
                  {watchlist.size !== 1 ? "s" : ""})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Array.from(watchlist).map((ticker) => (
                    <span
                      key={ticker}
                      className="text-xs px-2.5 py-1 rounded-full font-mono font-medium"
                      style={{
                        background: "oklch(0.78 0.17 80 / 0.15)",
                        color: "oklch(0.78 0.17 80)",
                        border: "1px solid oklch(0.78 0.17 80 / 0.3)",
                      }}
                    >
                      {ticker}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Investor Inspiration */}
            <InvestorInspiration />
          </main>
        </>
      )}

      {activeTab === "Market Insights" && (
        <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <MarketInsightsView />
        </main>
      )}

      {activeTab === "Screener" && (
        <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <ScreenerView />
        </main>
      )}

      {activeTab === "Portfolio" && (
        <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <PortfolioView />
        </main>
      )}

      <Toaster richColors theme="dark" />
      <Footer />
    </div>
  );
}

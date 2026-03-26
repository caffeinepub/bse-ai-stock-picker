import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Brain,
  Loader2,
  Plus,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { PriceData } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useAllStocks, useTopRecommendations } from "../hooks/useQueries";

interface Holding {
  ticker: string;
  companyName: string;
  sector: string;
  quantity: number;
  buyPrice: number;
}

const STORAGE_KEY = "bse_portfolio";

function loadHoldings(): Holding[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveHoldings(holdings: Holding[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(holdings));
  } catch {}
}

const REC_NOTES: Record<string, string> = {
  "STRONG BUY": "Rated Strong Buy — consider adding to your position",
  BUY: "Rated Buy — a solid holding to keep",
  HOLD: "Rated Hold — monitor closely before adding more",
  SELL: "Rated Sell — review your position",
  "STRONG SELL": "Rated Strong Sell — consider exiting this position",
};

const REC_COLORS: Record<string, string> = {
  "STRONG BUY": "oklch(0.696 0.17 145)",
  BUY: "oklch(0.72 0.13 145)",
  HOLD: "oklch(0.78 0.17 80)",
  SELL: "oklch(0.604 0.218 25)",
  "STRONG SELL": "oklch(0.55 0.24 25)",
};

export function PortfolioView() {
  const [holdings, setHoldings] = useState<Holding[]>(loadHoldings);
  const [selectedTicker, setSelectedTicker] = useState("");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [prices, setPrices] = useState<Record<string, PriceData>>({});
  const [pricesLoading, setPricesLoading] = useState(false);

  const { data: allStocks } = useAllStocks();
  const { data: recommendations } = useTopRecommendations();
  const { actor } = useActor();

  const fetchPrices = async (holdingList: Holding[]) => {
    if (!actor || holdingList.length === 0) return;
    setPricesLoading(true);
    try {
      const tickers = [...new Set(holdingList.map((h) => h.ticker))];
      const results = await Promise.all(
        tickers.map((t) =>
          actor
            .getStockPrice(t)
            .then((d) => ({ t, d }))
            .catch(() => null),
        ),
      );
      const map: Record<string, PriceData> = {};
      for (const r of results) {
        if (r) map[r.t] = r.d;
      }
      setPrices(map);
    } finally {
      setPricesLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally runs only when actor changes
  useEffect(() => {
    if (!actor || holdings.length === 0) return;
    setPricesLoading(true);
    const tickers = [...new Set(holdings.map((h) => h.ticker))];
    Promise.all(
      tickers.map((t) =>
        actor
          .getStockPrice(t)
          .then((d) => ({ t, d }))
          .catch(() => null),
      ),
    )
      .then((results) => {
        const map: Record<string, PriceData> = {};
        for (const r of results) {
          if (r) map[r.t] = r.d;
        }
        setPrices(map);
      })
      .finally(() => setPricesLoading(false));
  }, [actor]);

  const addHolding = () => {
    const stock = allStocks.find((s) => s.ticker === selectedTicker);
    if (!stock || !quantity || !buyPrice) return;
    const qty = Number.parseFloat(quantity);
    const price = Number.parseFloat(buyPrice);
    if (Number.isNaN(qty) || Number.isNaN(price) || qty <= 0 || price <= 0)
      return;

    const newHolding: Holding = {
      ticker: stock.ticker,
      companyName: stock.companyName,
      sector: stock.sector,
      quantity: qty,
      buyPrice: price,
    };

    const updated = [...holdings, newHolding];
    setHoldings(updated);
    saveHoldings(updated);
    setSelectedTicker("");
    setQuantity("");
    setBuyPrice("");
    if (actor) fetchPrices(updated);
  };

  const removeHolding = (index: number) => {
    const updated = holdings.filter((_, i) => i !== index);
    setHoldings(updated);
    saveHoldings(updated);
  };

  const summary = useMemo(() => {
    let totalInvested = 0;
    let currentValue = 0;
    for (const h of holdings) {
      totalInvested += h.quantity * h.buyPrice;
      const price = prices[h.ticker]?.lastPrice ?? h.buyPrice;
      currentValue += h.quantity * price;
    }
    const pnl = currentValue - totalInvested;
    const pnlPct = totalInvested > 0 ? (pnl / totalInvested) * 100 : 0;
    return { totalInvested, currentValue, pnl, pnlPct };
  }, [holdings, prices]);

  const recMap = useMemo(() => {
    const m: Record<string, (typeof recommendations)[0]> = {};
    for (const r of recommendations) {
      m[r.stock.ticker] = r;
    }
    return m;
  }, [recommendations]);

  const holdingTickers = new Set(holdings.map((h) => h.ticker));
  const insightRecs = recommendations.filter((r) =>
    holdingTickers.has(r.stock.ticker),
  );

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Wallet className="w-6 h-6 text-primary" />
            My Portfolio
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Track your BSE holdings with AI-powered performance insights
          </p>
        </div>
        {holdings.length > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => fetchPrices(holdings)}
            disabled={pricesLoading}
            className="border-primary/30 text-primary hover:bg-primary/10 h-8"
            data-ocid="portfolio.button"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${pricesLoading ? "animate-spin" : ""}`}
            />
            {pricesLoading ? "Updating…" : "Refresh Prices"}
          </Button>
        )}
      </div>

      {/* Add Holding Form */}
      <Card
        className="border-border/60"
        style={{ background: "oklch(0.155 0.022 252)" }}
        data-ocid="portfolio.card"
      >
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="w-4 h-4 text-primary" />
            Add Holding
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Stock</Label>
              <Select value={selectedTicker} onValueChange={setSelectedTicker}>
                <SelectTrigger
                  className="bg-muted/40 border-border/60 text-sm"
                  data-ocid="portfolio.select"
                >
                  <SelectValue placeholder="Select a stock…" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {allStocks.map((s) => (
                    <SelectItem
                      key={s.ticker}
                      value={s.ticker}
                      className="text-sm"
                    >
                      <span className="font-mono text-primary mr-2">
                        {s.ticker}
                      </span>
                      {s.companyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Quantity</Label>
              <Input
                type="number"
                min="0"
                placeholder="e.g. 10"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="bg-muted/40 border-border/60 text-sm"
                data-ocid="portfolio.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Buy Price (₹)
              </Label>
              <Input
                type="number"
                min="0"
                placeholder="e.g. 2450.00"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                className="bg-muted/40 border-border/60 text-sm"
                data-ocid="portfolio.input"
              />
            </div>
          </div>
          <Button
            className="mt-4 bg-primary/90 hover:bg-primary text-white"
            onClick={addHolding}
            disabled={!selectedTicker || !quantity || !buyPrice}
            data-ocid="portfolio.submit_button"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add to Portfolio
          </Button>
        </CardContent>
      </Card>

      {/* Holdings */}
      {holdings.length === 0 ? (
        <div
          className="rounded-xl p-12 text-center"
          style={{
            background: "oklch(0.155 0.022 252)",
            border: "1px solid oklch(0.565 0.22 262 / 0.15)",
          }}
          data-ocid="portfolio.empty_state"
        >
          <Wallet className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="font-semibold text-foreground mb-2">
            No holdings yet
          </h3>
          <p className="text-sm text-muted-foreground">
            Add your first stock above to start tracking your portfolio.
          </p>
        </div>
      ) : (
        <>
          {/* Summary Bar */}
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 rounded-xl"
            style={{
              background: "oklch(0.155 0.022 252)",
              border: "1px solid oklch(0.565 0.22 262 / 0.2)",
            }}
            data-ocid="portfolio.panel"
          >
            <div>
              <p className="text-xs text-muted-foreground mb-1">
                Total Invested
              </p>
              <p className="text-lg font-bold text-foreground">
                ₹{fmt(summary.totalInvested)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">
                Current Value
              </p>
              <p className="text-lg font-bold text-foreground">
                ₹{fmt(summary.currentValue)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Overall P&L</p>
              <p
                className="text-lg font-bold"
                style={{
                  color:
                    summary.pnl >= 0
                      ? "oklch(0.696 0.17 145)"
                      : "oklch(0.604 0.218 25)",
                }}
              >
                {summary.pnl >= 0 ? "+" : ""}₹{fmt(summary.pnl)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Return %</p>
              <p
                className="text-lg font-bold flex items-center gap-1"
                style={{
                  color:
                    summary.pnlPct >= 0
                      ? "oklch(0.696 0.17 145)"
                      : "oklch(0.604 0.218 25)",
                }}
              >
                {summary.pnlPct >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {summary.pnlPct >= 0 ? "+" : ""}
                {summary.pnlPct.toFixed(2)}%
              </p>
            </div>
          </div>

          {/* Holding Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {holdings.map((h, i) => {
                const priceData = prices[h.ticker];
                const currentPrice = priceData?.lastPrice ?? null;
                const currentValue =
                  currentPrice !== null ? h.quantity * currentPrice : null;
                const invested = h.quantity * h.buyPrice;
                const pnl =
                  currentValue !== null ? currentValue - invested : null;
                const pnlPct =
                  pnl !== null && invested > 0 ? (pnl / invested) * 100 : null;
                const isGain = pnl !== null && pnl >= 0;
                const gainColor = "oklch(0.696 0.17 145)";
                const lossColor = "oklch(0.604 0.218 25)";

                return (
                  <motion.div
                    key={`${h.ticker}-${i}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                    data-ocid={`portfolio.item.${i + 1}`}
                  >
                    <Card
                      className="relative border-border/60 hover:border-primary/30 transition-colors"
                      style={{ background: "oklch(0.155 0.022 252)" }}
                    >
                      <CardContent className="pt-5 pb-4">
                        {/* Remove button */}
                        <button
                          type="button"
                          onClick={() => removeHolding(i)}
                          className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          data-ocid={`portfolio.delete_button.${i + 1}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        {/* Stock name + sector */}
                        <div className="pr-6 mb-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm font-semibold text-primary">
                              {h.ticker}
                            </span>
                            {recMap[h.ticker] && (
                              <Badge
                                className="text-[10px] px-1.5 py-0 font-medium"
                                style={{
                                  background: `${REC_COLORS[recMap[h.ticker].recommendation] ?? gainColor}22`,
                                  color:
                                    REC_COLORS[
                                      recMap[h.ticker].recommendation
                                    ] ?? gainColor,
                                  border: `1px solid ${REC_COLORS[recMap[h.ticker].recommendation] ?? gainColor}44`,
                                }}
                              >
                                {recMap[h.ticker].recommendation}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm font-medium text-foreground leading-tight">
                            {h.companyName}
                          </p>
                          <Badge
                            variant="secondary"
                            className="text-[10px] mt-1"
                          >
                            {h.sector}
                          </Badge>
                        </div>

                        {/* Price data grid */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">Qty</span>
                            <p className="font-semibold text-foreground">
                              {h.quantity}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Buy Price
                            </span>
                            <p className="font-semibold text-foreground">
                              ₹{fmt(h.buyPrice)}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Current Price
                            </span>
                            {pricesLoading && currentPrice === null ? (
                              <p className="font-semibold">
                                <Loader2 className="w-3 h-3 animate-spin inline" />
                              </p>
                            ) : (
                              <p className="font-semibold text-foreground">
                                {currentPrice !== null
                                  ? `₹${fmt(currentPrice)}`
                                  : "—"}
                              </p>
                            )}
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Cur. Value
                            </span>
                            <p className="font-semibold text-foreground">
                              {currentValue !== null
                                ? `₹${fmt(currentValue)}`
                                : "—"}
                            </p>
                          </div>
                        </div>

                        {/* P&L */}
                        {pnl !== null && (
                          <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              P&L
                            </span>
                            <span
                              className="text-sm font-bold flex items-center gap-1"
                              style={{ color: isGain ? gainColor : lossColor }}
                            >
                              {isGain ? (
                                <TrendingUp className="w-3.5 h-3.5" />
                              ) : (
                                <TrendingDown className="w-3.5 h-3.5" />
                              )}
                              {pnl >= 0 ? "+" : ""}₹{fmt(pnl)}
                              {pnlPct !== null && (
                                <span className="text-xs opacity-80">
                                  ({pnlPct >= 0 ? "+" : ""}
                                  {pnlPct.toFixed(1)}%)
                                </span>
                              )}
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* AI Insights Panel */}
          <div
            className="rounded-xl p-6"
            style={{
              background: "oklch(0.155 0.022 252)",
              border: "1px solid oklch(0.565 0.22 262 / 0.2)",
            }}
            data-ocid="portfolio.panel"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              AI Insights for Your Portfolio
            </h3>

            {insightRecs.length === 0 ? (
              <p
                className="text-sm text-muted-foreground"
                data-ocid="portfolio.empty_state"
              >
                No AI insights available for your current holdings yet.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {insightRecs.map((rec) => {
                  const color =
                    REC_COLORS[rec.recommendation] ?? "oklch(0.696 0.17 145)";
                  const note =
                    REC_NOTES[rec.recommendation] ?? "Review this position";
                  return (
                    <div
                      key={rec.stock.ticker}
                      className="rounded-lg p-4"
                      style={{
                        background: `${color}0D`,
                        border: `1px solid ${color}33`,
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className="font-mono text-sm font-semibold"
                          style={{ color }}
                        >
                          {rec.stock.ticker}
                        </span>
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: `${color}22`,
                            color,
                          }}
                        >
                          {rec.aiScore}/100
                        </span>
                      </div>
                      <p className="text-xs text-foreground font-medium mb-1">
                        {rec.stock.companyName}
                      </p>
                      <p className="text-xs text-muted-foreground">{note}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

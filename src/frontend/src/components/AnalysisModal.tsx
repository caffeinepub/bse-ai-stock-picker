import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Bookmark,
  BookmarkCheck,
  Brain,
  Building2,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { StockRecommendation } from "../backend.d";

interface AnalysisModalProps {
  open: boolean;
  onClose: () => void;
  rec: StockRecommendation;
  inWatchlist: boolean;
  onToggleWatchlist: (ticker: string) => void;
}

function getRecommendationStyle(rec: string) {
  switch (rec.toUpperCase()) {
    case "STRONG BUY":
      return {
        color: "oklch(0.72 0.185 145)",
        bg: "oklch(0.72 0.185 145 / 0.15)",
      };
    case "BUY":
      return {
        color: "oklch(0.68 0.16 155)",
        bg: "oklch(0.68 0.16 155 / 0.15)",
      };
    case "HOLD":
      return { color: "oklch(0.78 0.17 80)", bg: "oklch(0.78 0.17 80 / 0.15)" };
    case "SELL":
      return {
        color: "oklch(0.604 0.218 25)",
        bg: "oklch(0.604 0.218 25 / 0.15)",
      };
    default:
      return {
        color: "oklch(0.565 0.22 262)",
        bg: "oklch(0.565 0.22 262 / 0.15)",
      };
  }
}

function getScoreColor(score: number) {
  if (score >= 7) return "oklch(0.72 0.185 145)";
  if (score >= 5) return "oklch(0.78 0.17 80)";
  return "oklch(0.604 0.218 25)";
}

export function AnalysisModal({
  open,
  onClose,
  rec,
  inWatchlist,
  onToggleWatchlist,
}: AnalysisModalProps) {
  const recStyle = getRecommendationStyle(rec.recommendation);
  const scoreColor = getScoreColor(rec.aiScore);
  const isPositive = rec.recommendation.toLowerCase().includes("buy");

  const reasoningPoints = rec.reasoning
    .split(/[.\n]|(?<=\w);/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-xl w-full p-0 overflow-hidden"
        style={{
          background: "oklch(0.155 0.022 252)",
          border: "1px solid oklch(0.565 0.22 262 / 0.25)",
          boxShadow: "0 0 60px oklch(0.565 0.22 262 / 0.15)",
        }}
        data-ocid="stocks.dialog"
      >
        {/* Header */}
        <div
          className="px-6 pt-6 pb-4"
          style={{ borderBottom: "1px solid oklch(0.565 0.22 262 / 0.15)" }}
        >
          <DialogHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <DialogTitle className="text-lg font-bold text-foreground">
                  {rec.stock.companyName}
                </DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-mono text-muted-foreground">
                    {rec.stock.bseCode}
                  </span>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="text-xs text-muted-foreground">
                    {rec.stock.sector}
                  </span>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="text-xs font-mono text-muted-foreground">
                    {rec.stock.ticker}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className="text-sm font-bold px-3 py-1 rounded-full"
                  style={{ background: recStyle.bg, color: recStyle.color }}
                >
                  {rec.recommendation}
                </span>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div
              className="rounded-lg p-3 text-center"
              style={{ background: "oklch(0.19 0.025 252)" }}
            >
              <div className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
                <Target className="w-3 h-3" /> AI Score
              </div>
              <div
                className="text-2xl font-extrabold"
                style={{ color: scoreColor }}
              >
                {rec.aiScore.toFixed(1)}
                <span className="text-sm font-normal text-muted-foreground">
                  /10
                </span>
              </div>
            </div>
            <div
              className="rounded-lg p-3 text-center"
              style={{ background: "oklch(0.19 0.025 252)" }}
            >
              <div className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
                {isPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                Price
              </div>
              <div className="text-lg font-bold text-foreground">
                {rec.lastPrice != null
                  ? `₹${rec.lastPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
                  : "N/A"}
              </div>
            </div>
            <div
              className="rounded-lg p-3 text-center"
              style={{ background: "oklch(0.19 0.025 252)" }}
            >
              <div className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
                <Building2 className="w-3 h-3" /> Sector
              </div>
              <div className="text-sm font-semibold text-foreground truncate">
                {rec.stock.sector}
              </div>
            </div>
          </div>

          {/* AI Analysis */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-primary" />
              <h4 className="text-sm font-semibold text-foreground">
                AI Analysis
              </h4>
            </div>
            <div className="flex flex-col gap-2">
              {reasoningPoints.map((point, idx) => (
                <div
                  key={point.slice(0, 20)}
                  className="flex items-start gap-3 p-3 rounded-lg text-sm"
                  style={{ background: "oklch(0.19 0.025 252)" }}
                >
                  <span
                    className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold mt-0.5"
                    style={{
                      background: "oklch(0.565 0.22 262 / 0.2)",
                      color: "oklch(0.565 0.22 262)",
                    }}
                  >
                    {idx + 1}
                  </span>
                  <p className="text-muted-foreground leading-relaxed">
                    {point}
                  </p>
                </div>
              ))}
              {reasoningPoints.length === 0 && (
                <p className="text-muted-foreground text-sm">
                  No detailed analysis available yet.
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
              data-ocid="stocks.confirm_button"
            >
              Add to Portfolio
            </Button>
            <Button
              variant="outline"
              className={`gap-2 border-border/60 ${
                inWatchlist
                  ? "text-yellow-400 border-yellow-400/30 bg-yellow-400/10"
                  : "text-muted-foreground"
              }`}
              onClick={() => onToggleWatchlist(rec.stock.ticker)}
              data-ocid="stocks.toggle"
            >
              {inWatchlist ? (
                <BookmarkCheck className="w-4 h-4" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
              {inWatchlist ? "Saved" : "Watchlist"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

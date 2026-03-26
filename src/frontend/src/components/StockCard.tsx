import { Button } from "@/components/ui/button";
import {
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import type { StockRecommendation } from "../backend.d";
import { AnalysisModal } from "./AnalysisModal";

interface StockCardProps {
  rec: StockRecommendation;
  index: number;
  inWatchlist: boolean;
  onToggleWatchlist: (ticker: string) => void;
}

function getScoreColor(score: number) {
  if (score >= 7)
    return {
      ring: "score-ring-green",
      color: "oklch(0.72 0.185 145)",
      bg: "oklch(0.72 0.185 145 / 0.12)",
    };
  if (score >= 5)
    return {
      ring: "score-ring-yellow",
      color: "oklch(0.78 0.17 80)",
      bg: "oklch(0.78 0.17 80 / 0.12)",
    };
  return {
    ring: "score-ring-red",
    color: "oklch(0.604 0.218 25)",
    bg: "oklch(0.604 0.218 25 / 0.12)",
  };
}

function getRecommendationStyle(rec: string) {
  switch (rec.toUpperCase()) {
    case "STRONG BUY":
      return {
        bg: "oklch(0.72 0.185 145 / 0.18)",
        color: "oklch(0.72 0.185 145)",
        border: "oklch(0.72 0.185 145 / 0.4)",
      };
    case "BUY":
      return {
        bg: "oklch(0.65 0.16 155 / 0.15)",
        color: "oklch(0.68 0.16 155)",
        border: "oklch(0.68 0.16 155 / 0.35)",
      };
    case "HOLD":
      return {
        bg: "oklch(0.78 0.17 80 / 0.15)",
        color: "oklch(0.78 0.17 80)",
        border: "oklch(0.78 0.17 80 / 0.35)",
      };
    case "SELL":
      return {
        bg: "oklch(0.604 0.218 25 / 0.15)",
        color: "oklch(0.604 0.218 25)",
        border: "oklch(0.604 0.218 25 / 0.35)",
      };
    default:
      return {
        bg: "oklch(0.565 0.22 262 / 0.15)",
        color: "oklch(0.565 0.22 262)",
        border: "oklch(0.565 0.22 262 / 0.35)",
      };
  }
}

const SECTOR_COLORS: Record<string, string> = {
  IT: "oklch(0.565 0.22 262)",
  Finance: "oklch(0.78 0.17 80)",
  Energy: "oklch(0.7 0.18 40)",
  Healthcare: "oklch(0.68 0.16 155)",
  FMCG: "oklch(0.65 0.18 290)",
  Metals: "oklch(0.72 0.12 220)",
  Auto: "oklch(0.7 0.17 200)",
};

function getSectorColor(sector: string) {
  for (const key of Object.keys(SECTOR_COLORS)) {
    if (sector.toLowerCase().includes(key.toLowerCase()))
      return SECTOR_COLORS[key];
  }
  return "oklch(0.66 0.02 255)";
}

function reasoningBullets(reasoning: string): string[] {
  const parts = reasoning
    .split(/[.\n]|(?<=\w);/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
  return parts.slice(0, 3);
}

function MiniSparkline({ positive }: { positive: boolean }) {
  const points = positive
    ? "0,30 15,25 30,18 45,22 60,12 75,8 90,5"
    : "0,5 15,10 30,8 45,18 60,22 75,26 90,30";
  const color = positive ? "oklch(0.72 0.185 145)" : "oklch(0.604 0.218 25)";
  const fillPoints = positive
    ? "0,30 15,25 30,18 45,22 60,12 75,8 90,5 90,35 0,35"
    : "0,5 15,10 30,8 45,18 60,22 75,26 90,30 90,35 0,35";
  return (
    <svg
      width="90"
      height="35"
      viewBox="0 0 90 35"
      fill="none"
      className="opacity-70"
      aria-hidden="true"
    >
      <polyline
        points={points}
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points={fillPoints}
        fill={color}
        fillOpacity="0.08"
        stroke="none"
      />
    </svg>
  );
}

export function StockCard({
  rec,
  index,
  inWatchlist,
  onToggleWatchlist,
}: StockCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const scoreStyle = getScoreColor(rec.aiScore);
  const recStyle = getRecommendationStyle(rec.recommendation);
  const bullets = reasoningBullets(rec.reasoning);
  const price = rec.lastPrice;
  const isPositive = rec.recommendation.toLowerCase().includes("buy");
  const sectorColor = getSectorColor(rec.stock.sector);
  const initials = rec.stock.companyName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  return (
    <>
      <article
        className="card-border-glow rounded-xl p-5 flex flex-col gap-4 hover:border-primary/40 transition-all duration-300"
        style={{ background: "oklch(0.155 0.022 252)" }}
        data-ocid={`stocks.item.${index}`}
      >
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
              style={{
                background: `${sectorColor}26`,
                color: sectorColor,
                border: `2px solid ${sectorColor}40`,
              }}
            >
              {initials}
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-sm leading-snug">
                {rec.stock.companyName}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs text-muted-foreground font-mono">
                  {rec.stock.bseCode}
                </span>
                <span className="text-muted-foreground/50">·</span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded font-medium"
                  style={{ background: `${sectorColor}20`, color: sectorColor }}
                >
                  {rec.stock.sector}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`w-12 h-12 rounded-full flex flex-col items-center justify-center shrink-0 ${scoreStyle.ring}`}
            style={{ background: scoreStyle.bg }}
          >
            <span
              className="text-sm font-bold leading-none"
              style={{ color: scoreStyle.color }}
            >
              {rec.aiScore.toFixed(1)}
            </span>
            <span className="text-[9px] text-muted-foreground leading-none mt-0.5">
              /10
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-full"
            style={{
              background: recStyle.bg,
              color: recStyle.color,
              border: `1px solid ${recStyle.border}`,
            }}
          >
            {rec.recommendation}
          </span>
          <div className="text-right">
            <div className="text-base font-bold text-foreground">
              {price != null
                ? `₹${price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
                : "N/A"}
            </div>
            <div className="flex items-center gap-1 justify-end">
              {isPositive ? (
                <TrendingUp
                  className="w-3 h-3"
                  style={{ color: "oklch(0.72 0.185 145)" }}
                />
              ) : (
                <TrendingDown
                  className="w-3 h-3"
                  style={{ color: "oklch(0.604 0.218 25)" }}
                />
              )}
              <MiniSparkline positive={isPositive} />
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-1.5">
          {bullets.map((b) => (
            <li
              key={b.slice(0, 20)}
              className="flex items-start gap-2 text-xs text-muted-foreground"
            >
              <span
                className="mt-1 w-1.5 h-1.5 rounded-full shrink-0"
                style={{ background: scoreStyle.color }}
              />
              <span className="leading-snug">{b}</span>
            </li>
          ))}
          {bullets.length === 0 && (
            <li className="text-xs text-muted-foreground">
              AI analysis processing…
            </li>
          )}
        </ul>

        <div className="flex items-center gap-2 mt-auto pt-1">
          <Button
            type="button"
            size="sm"
            className="flex-1 h-8 text-xs bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 gap-1.5"
            onClick={() => setModalOpen(true)}
            data-ocid={`stocks.edit_button.${index}`}
          >
            View Analysis <ChevronRight className="w-3.5 h-3.5" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className={`h-8 w-8 p-0 shrink-0 border-border/60 transition-colors ${
              inWatchlist
                ? "text-yellow-400 border-yellow-400/30 bg-yellow-400/10"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => onToggleWatchlist(rec.stock.ticker)}
            data-ocid={`stocks.toggle.${index}`}
            title={inWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
          >
            {inWatchlist ? (
              <BookmarkCheck className="w-3.5 h-3.5" />
            ) : (
              <Bookmark className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      </article>

      <AnalysisModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        rec={rec}
        inWatchlist={inWatchlist}
        onToggleWatchlist={onToggleWatchlist}
      />
    </>
  );
}

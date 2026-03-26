import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  Clock,
  LayoutGrid,
  Lightbulb,
  Quote,
  RefreshCw,
  Shield,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

// ─── Data ───────────────────────────────────────────────────────────────────

const QUOTES = [
  {
    text: "The stock market is a device for transferring money from the impatient to the patient.",
    author: "Warren Buffett",
    title: "Chairman, Berkshire Hathaway",
    initials: "WB",
    color: "oklch(0.565 0.22 262)",
  },
  {
    text: "The big money is not in the buying and the selling, but in the waiting.",
    author: "Charlie Munger",
    title: "Vice-Chairman, Berkshire Hathaway",
    initials: "CM",
    color: "oklch(0.72 0.185 145)",
  },
  {
    text: "Know what you own, and know why you own it.",
    author: "Peter Lynch",
    title: "Former Manager, Magellan Fund",
    initials: "PL",
    color: "oklch(0.78 0.17 80)",
  },
  {
    text: "I always believe that prices are not correct. There is always mispricing in the market.",
    author: "Rakesh Jhunjhunwala",
    title: "The Big Bull of India",
    initials: "RJ",
    color: "oklch(0.65 0.18 290)",
  },
  {
    text: "Risk comes from not knowing what you are doing.",
    author: "Warren Buffett",
    title: "Chairman, Berkshire Hathaway",
    initials: "WB",
    color: "oklch(0.565 0.22 262)",
  },
  {
    text: "An investment in knowledge pays the best interest.",
    author: "Benjamin Franklin",
    title: "Founding Father & Polymath",
    initials: "BF",
    color: "oklch(0.7 0.18 40)",
  },
  {
    text: "The four most dangerous words in investing are: 'This time it's different.'",
    author: "Sir John Templeton",
    title: "Pioneer of Global Investing",
    initials: "JT",
    color: "oklch(0.68 0.16 155)",
  },
  {
    text: "In investing, what is comfortable is rarely profitable.",
    author: "Robert Arnott",
    title: "Chairman, Research Affiliates",
    initials: "RA",
    color: "oklch(0.7 0.17 200)",
  },
  {
    text: "The individual investor should act consistently as an investor and not as a speculator.",
    author: "Benjamin Graham",
    title: "Father of Value Investing",
    initials: "BG",
    color: "oklch(0.72 0.12 220)",
  },
];

const FACTS = [
  "The BSE (Bombay Stock Exchange) is Asia's oldest stock exchange, founded in 1875.",
  "Compounding at 15% annual return doubles your money in approximately 5 years.",
  "The BSE lists over 5,000 companies — more than any other exchange in the world.",
  "Sensex was launched on 1 January 1986 with a base value of 100 points.",
  "India's stock market became the world's 4th largest by market cap in 2024.",
  "The 'Rule of 72': divide 72 by your annual return to find how long to double money.",
  "Warren Buffett made 99% of his wealth after his 50th birthday — patience pays.",
  "Systematic Investment Plans (SIPs) average out market volatility over time.",
  "The Nifty 50 index has delivered ~12% CAGR since its inception in 1996.",
  "Dividend reinvestment can contribute up to 40% of long-term equity returns.",
];

const WISDOM = [
  {
    icon: Shield,
    title: "Buy Quality",
    desc: "Focus on businesses with strong moats, consistent earnings, and low debt. Quality compounds — junk compounds too, just downward.",
    color: "oklch(0.565 0.22 262)",
    bg: "oklch(0.565 0.22 262 / 0.1)",
  },
  {
    icon: Clock,
    title: "Stay Patient",
    desc: "Time in the market beats timing the market. The greatest returns come to those who hold through cycles and resist panic.",
    color: "oklch(0.72 0.185 145)",
    bg: "oklch(0.72 0.185 145 / 0.1)",
  },
  {
    icon: LayoutGrid,
    title: "Diversify",
    desc: "Spread across sectors, market caps, and asset classes. No single stock, however great, should put your financial future at risk.",
    color: "oklch(0.78 0.17 80)",
    bg: "oklch(0.78 0.17 80 / 0.1)",
  },
];

// ─── Subcomponents ──────────────────────────────────────────────────────────

function QuoteCard({
  quote,
  order,
}: { quote: (typeof QUOTES)[0]; order: number }) {
  return (
    <motion.div
      key={quote.author + quote.text.slice(0, 10)}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.35, delay: order * 0.07 }}
      className="rounded-xl p-5 flex flex-col gap-4 h-full"
      style={{
        background: "oklch(0.155 0.022 252)",
        border: `1px solid ${quote.color}30`,
        boxShadow: `0 0 20px ${quote.color}0d`,
      }}
    >
      <Quote
        className="w-6 h-6 shrink-0"
        style={{ color: quote.color, opacity: 0.7 }}
      />
      <p className="text-foreground text-sm leading-relaxed flex-1 italic">
        &ldquo;{quote.text}&rdquo;
      </p>
      <div className="flex items-center gap-3 mt-auto">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
          style={{
            background: `${quote.color}22`,
            color: quote.color,
            border: `1.5px solid ${quote.color}44`,
          }}
        >
          {quote.initials}
        </div>
        <div>
          <p className="text-xs font-semibold text-foreground">
            {quote.author}
          </p>
          <p className="text-[11px] text-muted-foreground">{quote.title}</p>
        </div>
      </div>
    </motion.div>
  );
}

function FactStrip() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((prev) => (prev + 1) % FACTS.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className="rounded-xl px-5 py-4 flex items-center gap-4"
      style={{
        background: "oklch(0.14 0.022 252)",
        border: "1px solid oklch(0.565 0.22 262 / 0.25)",
      }}
      data-ocid="inspiration.panel"
    >
      <div
        className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
        style={{
          background: "oklch(0.565 0.22 262 / 0.18)",
          border: "1px solid oklch(0.565 0.22 262 / 0.35)",
        }}
      >
        <Lightbulb
          className="w-4 h-4"
          style={{ color: "oklch(0.78 0.17 80)" }}
        />
      </div>

      <div className="flex-1 overflow-hidden">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-0.5">
          Did You Know?
        </p>
        <div className="h-5 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.p
              key={idx}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="text-sm text-foreground absolute inset-0 whitespace-nowrap overflow-hidden text-ellipsis"
            >
              {FACTS[idx]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Dot indicators */}
      <div className="hidden sm:flex items-center gap-1 shrink-0">
        {FACTS.map((_, i) => (
          <button
            key={i.toString()}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Fact ${i + 1}`}
            className="w-1.5 h-1.5 rounded-full transition-all"
            style={{
              background:
                i === idx ? "oklch(0.565 0.22 262)" : "oklch(0.35 0.02 252)",
              transform: i === idx ? "scale(1.4)" : "scale(1)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function WisdomCards() {
  return (
    <div className="grid sm:grid-cols-3 gap-4">
      {WISDOM.map((w, i) => (
        <motion.div
          key={w.title}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
          className="rounded-xl p-5 flex flex-col gap-3"
          style={{
            background: w.bg,
            border: `1px solid ${w.color}30`,
          }}
          data-ocid={`inspiration.item.${i + 1}`}
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{
              background: `${w.color}22`,
              border: `1px solid ${w.color}44`,
            }}
          >
            <w.icon className="w-5 h-5" style={{ color: w.color }} />
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-1">{w.title}</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {w.desc}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function InvestorInspiration() {
  const [page, setPage] = useState(0);
  const perPage = 3;
  const total = QUOTES.length;
  const start = (page * perPage) % total;
  const visible = [
    QUOTES[start % total],
    QUOTES[(start + 1) % total],
    QUOTES[(start + 2) % total],
  ];

  const handleNext = () => setPage((p) => p + 1);

  return (
    <section className="mt-16" data-ocid="inspiration.section">
      {/* Section header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Quote className="w-6 h-6 text-primary" />
            Investor Inspiration
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Timeless wisdom from the world's greatest investors
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleNext}
          className="border-primary/30 text-primary hover:bg-primary/10 gap-2"
          data-ocid="inspiration.button"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:block">Next Quotes</span>
          <ChevronRight className="w-3.5 h-3.5 sm:hidden" />
        </Button>
      </div>

      {/* Quote cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <AnimatePresence mode="wait">
          {visible.map((q, i) => (
            <QuoteCard
              key={q.author + q.text.slice(0, 15)}
              quote={q}
              order={i}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Did You Know strip */}
      <div className="mb-8">
        <FactStrip />
      </div>

      {/* Market Wisdom */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Lightbulb
            className="w-5 h-5"
            style={{ color: "oklch(0.78 0.17 80)" }}
          />
          Market Wisdom
        </h3>
        <WisdomCards />
      </div>
    </section>
  );
}

import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";

const CANDLES = [0, 1, 2, 3, 4, 5];

export function HeroSection() {
  return (
    <section className="gradient-hero w-full py-20 md:py-28 relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, oklch(0.565 0.22 262 / 0.3) 0px, oklch(0.565 0.22 262 / 0.3) 1px, transparent 1px, transparent 80px), repeating-linear-gradient(0deg, oklch(0.565 0.22 262 / 0.3) 0px, oklch(0.565 0.22 262 / 0.3) 1px, transparent 1px, transparent 80px)",
        }}
      />
      {/* Candlestick decorative blobs */}
      <div className="absolute top-8 right-8 md:right-20 opacity-10 pointer-events-none">
        <svg
          width="180"
          height="160"
          viewBox="0 0 180 160"
          fill="none"
          aria-hidden="true"
          role="img"
        >
          <title>Decorative candlestick chart</title>
          {CANDLES.map((i) => (
            <g key={i} transform={`translate(${i * 30}, 0)`}>
              <rect
                x="8"
                y={20 + Math.sin(i * 1.3) * 30}
                width="14"
                height={40 + Math.cos(i) * 20}
                rx="2"
                fill="oklch(0.565 0.22 262)"
                opacity="0.6"
              />
              <line
                x1="15"
                y1={10 + Math.sin(i * 1.3) * 30}
                x2="15"
                y2={70 + Math.cos(i) * 20}
                stroke="oklch(0.565 0.22 262)"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-6"
            style={{
              background: "oklch(0.565 0.22 262 / 0.12)",
              border: "1px solid oklch(0.565 0.22 262 / 0.3)",
              color: "oklch(0.75 0.14 262)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Powered by Advanced AI Models
          </div>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold mb-5 tracking-tight leading-tight">
            <span className="text-gradient">AI-Powered BSE</span>
            <br />
            <span className="text-foreground">Stock Recommendations</span>
          </h1>

          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-8 leading-relaxed">
            Our AI engine continuously analyses BSE-listed equities, processes
            market signals, and surfaces high-conviction trade ideas — in real
            time.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 h-12 rounded-lg gap-2 glow-blue"
              data-ocid="hero.primary_button"
            >
              Start Free Trial <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/40 h-12 px-6"
              data-ocid="hero.secondary_button"
            >
              View Demo
            </Button>
          </div>

          <div className="mt-10 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            {["5000+ BSE Stocks", "Real-time AI Analysis", "98% Uptime"].map(
              (stat) => (
                <div key={stat} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-success/70" />
                  {stat}
                </div>
              ),
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

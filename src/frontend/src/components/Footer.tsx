import { Github, Linkedin, TrendingUp, Twitter } from "lucide-react";

const SOCIAL_LINKS = [
  { Icon: Github, label: "GitHub" },
  { Icon: Twitter, label: "Twitter" },
  { Icon: Linkedin, label: "LinkedIn" },
];

const NAV_LINKS = ["Market", "Analysis", "About", "Blog"];

export function Footer() {
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(
    typeof window !== "undefined" ? window.location.hostname : "",
  );
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`;

  return (
    <footer
      className="w-full mt-16"
      style={{
        borderTop: "1px solid oklch(0.565 0.22 262 / 0.15)",
        background: "oklch(0.13 0.02 252)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-primary/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <span className="font-bold text-foreground">BSETrends AI</span>
          </div>

          {/* Nav links */}
          <nav className="flex items-center flex-wrap gap-x-6 gap-y-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link}
                href="/"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-ocid="footer.link"
              >
                {link}
              </a>
            ))}
          </nav>

          {/* Social icons */}
          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map(({ Icon, label }) => (
              <a
                key={label}
                href="/"
                aria-label={label}
                className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                style={{
                  background: "oklch(0.19 0.025 252)",
                  border: "1px solid oklch(0.565 0.22 262 / 0.2)",
                }}
                data-ocid="footer.link"
              >
                <Icon className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div
          className="mt-6 pt-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-muted-foreground"
          style={{ borderTop: "1px solid oklch(0.565 0.22 262 / 0.1)" }}
        >
          <p className="max-w-2xl leading-relaxed">
            <strong className="text-foreground/60">Disclaimer:</strong>{" "}
            BSETrends AI provides stock analysis for informational purposes
            only. This is not financial advice. Always conduct your own research
            and consult a SEBI-registered advisor before investing. Past
            performance is not indicative of future results.
          </p>
          <p className="shrink-0">
            © {year}.{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Built with ♥ using caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

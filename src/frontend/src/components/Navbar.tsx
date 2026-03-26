import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BarChart3,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useRefreshData } from "../hooks/useQueries";

interface NavbarProps {
  onSearch: (q: string) => void;
  searchQuery: string;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const NAV_LINKS = ["Dashboard", "Market Insights", "Screener", "Portfolio"];

export function Navbar({
  onSearch,
  searchQuery,
  activeTab,
  onTabChange,
}: NavbarProps) {
  const { mutate: refreshData, isPending } = useRefreshData();
  const { identity, clear, login, loginStatus } = useInternetIdentity();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleRefresh = () => {
    refreshData(undefined, {
      onSuccess: () => toast.success("Market data refreshed!"),
      onError: () => toast.error("Failed to refresh data."),
    });
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Main nav */}
      <nav
        className="w-full px-4 md:px-8 py-3 flex items-center justify-between gap-4"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.14 0.022 252) 0%, oklch(0.12 0.018 252) 100%)",
          borderBottom: "1px solid oklch(0.565 0.22 262 / 0.2)",
        }}
      >
        {/* Brand */}
        <button
          type="button"
          className="flex items-center gap-2 shrink-0"
          onClick={() => onTabChange("Dashboard")}
          data-ocid="nav.link"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          <span className="font-bold text-lg text-foreground hidden sm:block">
            BSE<span className="text-primary">Trends</span> AI
          </span>
        </button>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <button
              key={link}
              type="button"
              data-ocid="nav.tab"
              onClick={() => onTabChange(link)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === link
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {link}
            </button>
          ))}
        </div>

        {/* Right area: user + mobile menu */}
        <div className="flex items-center gap-2">
          {identity ? (
            <div className="hidden md:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="text-xs">
                <p className="text-foreground font-medium">User</p>
                <button
                  type="button"
                  onClick={clear}
                  className="text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
                  data-ocid="nav.button"
                >
                  <LogOut className="w-3 h-3" /> Log Out
                </button>
              </div>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="hidden md:flex border-primary/30 text-primary hover:bg-primary/10"
              onClick={login}
              disabled={loginStatus === "logging-in"}
              data-ocid="nav.button"
            >
              Sign In
            </Button>
          )}
          <button
            type="button"
            className="md:hidden p-2 rounded-md hover:bg-muted/50 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            data-ocid="nav.toggle"
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Utility bar */}
      <div
        className="w-full px-4 md:px-8 py-2 flex items-center justify-between gap-3"
        style={{
          background: "oklch(0.13 0.02 252)",
          borderBottom: "1px solid oklch(0.565 0.22 262 / 0.12)",
        }}
      >
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-ocid="nav.search_input"
            placeholder="Search stocks e.g., RELIANCE…"
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-9 bg-muted/40 border-border/60 text-sm h-8 focus:ring-primary/50"
          />
        </div>
        <Button
          size="sm"
          onClick={handleRefresh}
          disabled={isPending}
          className="shrink-0 bg-primary/90 hover:bg-primary text-white gap-2 h-8"
          data-ocid="nav.button"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:block">
            {isPending ? "Refreshing…" : "Refresh Data"}
          </span>
        </Button>
        <Button
          size="sm"
          className="shrink-0 bg-gradient-to-r from-primary to-chart-5 text-white border-0 h-8 hidden sm:flex"
          data-ocid="nav.primary_button"
        >
          <BarChart3 className="w-3.5 h-3.5 mr-1" />
          Go Premium
        </Button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="md:hidden px-4 py-3 flex flex-col gap-1"
          style={{
            background: "oklch(0.14 0.022 252)",
            borderBottom: "1px solid oklch(0.565 0.22 262 / 0.2)",
          }}
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link}
              type="button"
              onClick={() => {
                onTabChange(link);
                setMenuOpen(false);
              }}
              className={`px-3 py-2 rounded-md text-sm text-left transition-colors ${
                activeTab === link
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground"
              }`}
              data-ocid="nav.tab"
            >
              {link}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

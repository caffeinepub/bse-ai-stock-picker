import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, TrendingUp } from "lucide-react";
import { useState } from "react";
import { useAllStocks } from "../hooks/useQueries";

const SECTORS = [
  "All",
  "IT",
  "Finance",
  "Energy",
  "Healthcare",
  "FMCG",
  "Metals",
  "Auto",
];

const SKELETON_ROW_KEYS = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"];

export function ScreenerView() {
  const { data: stocks, isLoading } = useAllStocks();
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState("All");

  const filtered = stocks.filter((s) => {
    const matchSearch =
      s.companyName.toLowerCase().includes(search.toLowerCase()) ||
      s.ticker.toLowerCase().includes(search.toLowerCase()) ||
      s.bseCode.includes(search);
    const matchSector =
      sector === "All" || s.sector.toLowerCase().includes(sector.toLowerCase());
    return matchSearch && matchSector;
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Stock Screener
        </h2>
        <p className="text-muted-foreground text-sm">
          Browse and filter all BSE-listed stocks in our database.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, ticker, or BSE code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-muted/30 border-border/60"
            data-ocid="screener.search_input"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {SECTORS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSector(s)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                sector === s
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted/70 border border-border/40"
              }`}
              data-ocid="screener.tab"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{ border: "1px solid oklch(0.565 0.22 262 / 0.2)" }}
      >
        <Table data-ocid="screener.table">
          <TableHeader style={{ background: "oklch(0.19 0.025 252)" }}>
            <TableRow style={{ borderColor: "oklch(0.565 0.22 262 / 0.15)" }}>
              <TableHead className="text-muted-foreground font-semibold">
                Company
              </TableHead>
              <TableHead className="text-muted-foreground font-semibold">
                BSE Code
              </TableHead>
              <TableHead className="text-muted-foreground font-semibold">
                Ticker
              </TableHead>
              <TableHead className="text-muted-foreground font-semibold">
                Sector
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              SKELETON_ROW_KEYS.map((k) => (
                <TableRow
                  key={k}
                  style={{ borderColor: "oklch(0.565 0.22 262 / 0.08)" }}
                >
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center py-12 text-muted-foreground"
                  data-ocid="screener.empty_state"
                >
                  No stocks match your filters.
                </TableCell>
              </TableRow>
            ) : (
              filtered.slice(0, 50).map((s) => (
                <TableRow
                  key={s.ticker}
                  className="hover:bg-muted/20 transition-colors cursor-pointer"
                  style={{ borderColor: "oklch(0.565 0.22 262 / 0.08)" }}
                  data-ocid="screener.row"
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-3.5 h-3.5 text-primary/60" />
                      <span className="font-medium text-foreground text-sm">
                        {s.companyName}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {s.bseCode}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-primary">
                    {s.ticker}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="text-xs border-border/50 text-muted-foreground"
                    >
                      {s.sector}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {!isLoading && filtered.length > 50 && (
          <div
            className="px-4 py-3 text-xs text-muted-foreground text-center"
            style={{ borderTop: "1px solid oklch(0.565 0.22 262 / 0.1)" }}
          >
            Showing first 50 of {filtered.length} results
          </div>
        )}
      </div>
    </div>
  );
}

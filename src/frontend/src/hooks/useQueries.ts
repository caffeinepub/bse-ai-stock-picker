import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  MarketOverview,
  PriceData,
  Stock,
  StockRecommendation,
} from "../backend.d";
import { useActor } from "./useActor";

export function useTopRecommendations() {
  const { actor, isFetching } = useActor();
  const { data, isLoading, isError, error } = useQuery<StockRecommendation[]>({
    queryKey: ["topRecommendations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTopRecommendations();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
  return { data: data ?? [], isLoading, isError, error };
}

export function useMarketOverview() {
  const { actor, isFetching } = useActor();
  const { data, isLoading, isError } = useQuery<MarketOverview>({
    queryKey: ["marketOverview"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getMarketOverview();
    },
    enabled: !!actor && !isFetching,
    staleTime: 2 * 60 * 1000,
  });
  return { data, isLoading, isError };
}

export function useAllStocks() {
  const { actor, isFetching } = useActor();
  const { data, isLoading } = useQuery<Stock[]>({
    queryKey: ["allStocks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStocks();
    },
    enabled: !!actor && !isFetching,
    staleTime: 10 * 60 * 1000,
  });
  return { data: data ?? [], isLoading };
}

export function useStockPrice(ticker: string, enabled = true) {
  const { actor, isFetching } = useActor();
  const { data, isLoading } = useQuery<PriceData>({
    queryKey: ["stockPrice", ticker],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getStockPrice(ticker);
    },
    enabled: enabled && !!ticker && !!actor && !isFetching,
    staleTime: 60 * 1000,
  });
  return { data, isLoading };
}

export function useRefreshData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.refreshData();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["topRecommendations"] });
      queryClient.invalidateQueries({ queryKey: ["marketOverview"] });
    },
  });
}

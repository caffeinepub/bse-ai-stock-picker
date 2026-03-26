import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PriceData {
    lastPrice: number;
    priceTimestamp: Time;
    volume: bigint;
    percentChange: number;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface StockRecommendation {
    lastPrice?: number;
    reasoning: string;
    stock: Stock;
    recommendation: string;
    aiScore: number;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Stock {
    ticker: string;
    bseCode: string;
    sector: string;
    companyName: string;
}
export interface MarketOverview {
    topLosers: Array<Stock>;
    sensexValue?: number;
    marketSentiment: string;
    topGainers: Array<Stock>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface backendInterface {
    fetchYahooPrice(ticker: string): Promise<string | null>;
    getAllStocks(): Promise<Array<Stock>>;
    getMarketOverview(): Promise<MarketOverview>;
    getStockPrice(ticker: string): Promise<PriceData>;
    getTopRecommendations(): Promise<Array<StockRecommendation>>;
    refreshData(): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}

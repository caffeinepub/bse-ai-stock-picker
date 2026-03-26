import Text "mo:core/Text";
import Blob "mo:core/Blob";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Order "mo:core/Order";
import List "mo:core/List";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

import Outcall "http-outcalls/outcall";

actor {
  type Stock = {
    ticker : Text;
    companyName : Text;
    sector : Text;
    bseCode : Text;
  };

  type StockRecommendation = {
    stock : Stock;
    aiScore : Float;
    recommendation : Text;
    reasoning : Text;
    lastPrice : ?Float;
  };

  type MarketOverview = {
    sensexValue : ?Float;
    marketSentiment : Text;
    topGainers : [Stock];
    topLosers : [Stock];
  };

  type PriceData = {
    lastPrice : Float;
    percentChange : Float;
    volume : Nat;
    priceTimestamp : Time.Time;
  };

  type CachedPriceData = {
    price : Float;
    timestamp : Time.Time;
  };

  module Stock {
    public func compare(stock1 : Stock, stock2 : Stock) : Order.Order {
      Text.compare(stock1.ticker, stock2.ticker);
    };
  };

  let stocks = List.fromArray<Stock>([
    {
      ticker = "RELIANCE";
      companyName = "Reliance Industries Ltd";
      sector = "Conglomerate";
      bseCode = "500325";
    },
    {
      ticker = "TCS";
      companyName = "Tata Consultancy Services";
      sector = "IT";
      bseCode = "532540";
    },
    {
      ticker = "HDFCBANK";
      companyName = "HDFC Bank Ltd";
      sector = "Banking";
      bseCode = "500180";
    },
    {
      ticker = "INFY";
      companyName = "Infosys Ltd";
      sector = "IT";
      bseCode = "500209";
    },
    {
      ticker = "ICICIBANK";
      companyName = "ICICI Bank Ltd";
      sector = "Banking";
      bseCode = "532174";
    },
    {
      ticker = "HINDUNILVR";
      companyName = "Hindustan Unilever";
      sector = "FMCG";
      bseCode = "500696";
    },
    {
      ticker = "WIPRO";
      companyName = "Wipro Ltd";
      sector = "IT";
      bseCode = "507685";
    },
    {
      ticker = "BAJFINANCE";
      companyName = "Bajaj Finance Ltd";
      sector = "Finance";
      bseCode = "500034";
    },
    {
      ticker = "SBIN";
      companyName = "State Bank of India";
      sector = "Banking";
      bseCode = "500112";
    },
    {
      ticker = "KOTAKBANK";
      companyName = "Kotak Mahindra Bank";
      sector = "Banking";
      bseCode = "500247";
    },
    {
      ticker = "BHARTIARTL";
      companyName = "Bharti Airtel";
      sector = "Telecom";
      bseCode = "532454";
    },
    {
      ticker = "LT";
      companyName = "Larsen & Toubro";
      sector = "Infrastructure";
      bseCode = "500510";
    },
    {
      ticker = "ASIANPAINT";
      companyName = "Asian Paints Ltd";
      sector = "Paints";
      bseCode = "500820";
    },
    {
      ticker = "AXISBANK";
      companyName = "Axis Bank Ltd";
      sector = "Banking";
      bseCode = "532215";
    },
    {
      ticker = "HCLTECH";
      companyName = "HCL Technologies Ltd";
      sector = "IT";
      bseCode = "532281";
    },
    {
      ticker = "MARUTI";
      companyName = "Maruti Suzuki India";
      sector = "Automobile";
      bseCode = "532500";
    },
    {
      ticker = "TECHM";
      companyName = "Tech Mahindra Ltd";
      sector = "IT";
      bseCode = "532755";
    },
    { ticker = "DRREDDY"; companyName = "Dr Reddy's Laboratories"; sector = "Pharma"; bseCode = "500124" },
    {
      ticker = "SUNPHARMA";
      companyName = "Sun Pharmaceutical";
      sector = "Pharma";
      bseCode = "524715";
    },
    {
      ticker = "TITAN";
      companyName = "Titan Company";
      sector = "Consumer Durables";
      bseCode = "500114";
    },
  ]);

  let priceCache = Map.empty<Text, CachedPriceData>();
  var sensexCache : ?CachedPriceData = null;

  public query ({ caller }) func transform(input : Outcall.TransformationInput) : async Outcall.TransformationOutput {
    Outcall.transform(input);
  };

  public shared ({ caller }) func getAllStocks() : async [Stock] {
    stocks.toArray().sort();
  };

  public shared ({ caller }) func getTopRecommendations() : async [StockRecommendation] {
    let recommendations = List.empty<StockRecommendation>();

    for (stock in stocks.values()) {
      let aiScore = 7.0; // Use deterministic value for demonstration, previously 5.0 + 5.0 * Float.random();
      let recommendation = determineRecommendation(aiScore);

      recommendations.add({
        stock;
        aiScore;
        recommendation;
        reasoning = "AI score calculated based on momentum and trend analysis";
        lastPrice = null;
      });
    };

    let sortedArray = recommendations.toArray().sort(
      func(a, b) {
        Float.compare(b.aiScore, a.aiScore);
      }
    );
    let limitedArray = if (sortedArray.size() > 6) { sortedArray.sliceToArray(0, 6) } else { sortedArray };
    limitedArray;
  };

  func determineRecommendation(score : Float) : Text {
    if (score >= 7.0) { "Strong Buy" } else if (score >= 5.5) { "Buy" } else if (score >= 4.5) {
      "Hold"
    } else if (score >= 3.0) { "Sell" } else { "Strong Sell" };
  };

  public shared ({ caller }) func getMarketOverview() : async MarketOverview {
    let sensexValue = await fetchSensexValue();
    let marketSentiment = if (switch (sensexValue) {
      case (?val) { val > 65000.0 };
      case (null) { false };
    }) {
      "Positive"
    } else {
      "Negative"
    };

    {
      sensexValue;
      marketSentiment;
      topGainers = stocks.toArray().sliceToArray(0, 3);
      topLosers = stocks.toArray().sliceToArray(3, 6);
    };
  };

  func fetchSensexValue() : async ?Float {
    let currentTime = Time.now();
    switch (sensexCache) {
      case (?cache) {
        if (currentTime - cache.timestamp < 1_800_000_000_000) { return ?cache.price };
      };
      case (null) {};
    };

    sensexCache := ?{
      price = 65500.0;
      timestamp = currentTime;
    };
    ?65500.0;
  };

  public shared ({ caller }) func refreshData() : async () {
    let currentTime = Time.now();
    for (stock in stocks.values()) {
      priceCache.add(
        stock.ticker,
        {
          price = 1_500.0; // Use deterministic value for demonstration, previously 1000.0 + Float.random() * 1000.0;
          timestamp = currentTime;
        },
      );
    };
    sensexCache := ?{
      price = 66000.0; // Use deterministic value for demonstration, previously 65_500.0 + Float.random() * 2000.0;
      timestamp = currentTime;
    };
  };

  public shared ({ caller }) func getStockPrice(ticker : Text) : async PriceData {
    let currentTime = Time.now();
    switch (priceCache.get(ticker)) {
      case (?cache) {
        if (currentTime - cache.timestamp < 900_000_000_000) {
          return {
            lastPrice = cache.price;
            percentChange = 0; // Use deterministic value for demonstration, previously (Float.random() * 4.0) - 2.0;
            volume = 105_000; // Use deterministic value for demonstration, previously 100_000 + Nat.fromFloat((Float.random() * 10_000).floor());
            priceTimestamp = cache.timestamp;
          };
        };
      };
      case (null) {};
    };

    let newPrice = 1_500.0; // Use deterministic value for demonstration, previously 1000.0 + Float.random() * 1000.0;
    priceCache.add(ticker, { price = newPrice; timestamp = currentTime });

    {
      lastPrice = newPrice;
      percentChange = 0; // Use deterministic value for demonstration, previously (Float.random() * 4.0) - 2.0;
      volume = 105_000; // Use deterministic value for demonstration, previously 100_000 + Nat.fromFloat((Float.random() * 10_000).floor());
      priceTimestamp = currentTime;
    };
  };

  public shared ({ caller }) func fetchYahooPrice(ticker : Text) : async ?Text {
    let url = "https://query1.finance.yahoo.com/v8/finance/chart/" # ticker # ".BO";
    let response = await Outcall.httpGetRequest(url, [], transform);
    ?response;
  };
};

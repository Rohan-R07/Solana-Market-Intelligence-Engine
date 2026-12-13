import { ComingSoon } from "./ComingSoon";

export function TokenDiscovery() {
  return (
    <ComingSoon
      title="Token Discovery"
      description="Newly launched and trending Solana meme coins."
      emptyTitle="Token ingestion is not implemented yet"
      emptyDescription="Token discovery data sources will be connected in a future cycle. No tokens are shown until then."
      columns={["Token", "Symbol", "Address", "Created", "Liquidity", "Volume 24h", "Holders", "Status"]}
    />
  );
}

export function WalletIntelligence() {
  return (
    <ComingSoon
      title="Wallet Intelligence"
      description="Wallet activity and behaviour analysis."
      emptyTitle="Wallet analysis is not implemented yet"
      emptyDescription="Wallet tracking will be added in a future cycle."
    />
  );
}

export function MarketAnalysis() {
  return (
    <ComingSoon
      title="Market Analysis"
      description="Price, liquidity and volume analysis."
      emptyTitle="Market analysis is not implemented yet"
      emptyDescription="Market data and charts will be added in a future cycle."
    />
  );
}

export function Predictions() {
  return (
    <ComingSoon
      title="Predictions"
      description="Model outputs and forecasts."
      emptyTitle="No predictions are available"
      emptyDescription="Prediction models have not been built yet. No signals are generated in this version."
    />
  );
}

export function PaperTrading() {
  return (
    <ComingSoon
      title="Paper Trading"
      description="Simulated trading against recorded market data."
      emptyTitle="Paper trading is not implemented yet"
      emptyDescription="No simulated positions or orders exist. No live trading is available."
    />
  );
}

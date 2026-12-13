import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Overview } from "./pages/Overview";
import { MarketAnalysis, PaperTrading, Predictions, TokenDiscovery, WalletIntelligence } from "./pages/pages";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="token-discovery" element={<TokenDiscovery />} />
        <Route path="wallet-intelligence" element={<WalletIntelligence />} />
        <Route path="market-analysis" element={<MarketAnalysis />} />
        <Route path="predictions" element={<Predictions />} />
        <Route path="paper-trading" element={<PaperTrading />} />
        <Route path="*" element={<p className="text-sm text-muted">Page not found.</p>} />
      </Route>
    </Routes>
  );
}

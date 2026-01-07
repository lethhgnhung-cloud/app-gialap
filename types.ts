
export interface Asset {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  icon: string;
}

export interface PortfolioItem {
  assetId: string;
  amount: number;
  avgPrice: number;
}

export interface Transaction {
  id: string;
  assetId: string;
  type: 'BUY' | 'SELL';
  amount: number;
  price: number;
  timestamp: number;
}

export interface MarketData {
  timestamp: number;
  price: number;
}

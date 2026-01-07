
import { Asset } from './types';

export const INITIAL_BALANCE = 50000; // $50k khởi đầu

export const ASSETS: Asset[] = [
  { id: 'btc', name: 'Bitcoin', symbol: 'BTC', price: 65420.50, change24h: 2.45, icon: '₿' },
  { id: 'eth', name: 'Ethereum', symbol: 'ETH', price: 3450.20, change24h: -1.20, icon: 'Ξ' },
  { id: 'sol', name: 'Solana', symbol: 'SOL', price: 145.75, change24h: 5.60, icon: 'S' },
  { id: 'bnb', name: 'BNB', symbol: 'BNB', price: 580.15, change24h: 0.15, icon: 'B' },
  { id: 'ada', name: 'Cardano', symbol: 'ADA', price: 0.45, change24h: -3.10, icon: 'A' },
];

export const generateMockHistory = (basePrice: number) => {
  return Array.from({ length: 20 }, (_, i) => ({
    time: i,
    price: basePrice + (Math.random() - 0.5) * (basePrice * 0.05)
  }));
};

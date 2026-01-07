
import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  Wallet, 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownRight, 
  History, 
  BrainCircuit,
  PieChart as PieChartIcon,
  ChevronRight,
  Menu,
  X,
  RefreshCcw
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { ASSETS, INITIAL_BALANCE, generateMockHistory } from './constants';
import { Asset, PortfolioItem, Transaction } from './types';
import { getMarketInsight } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset>(ASSETS[0]);
  const [tradeAmount, setTradeAmount] = useState<string>('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [marketHistory, setMarketHistory] = useState<any[]>([]);

  // Update history when asset changes
  useEffect(() => {
    setMarketHistory(generateMockHistory(selectedAsset.price));
  }, [selectedAsset]);

  // Derived Stats
  const portfolioValue = useMemo(() => {
    return portfolio.reduce((acc, item) => {
      const asset = ASSETS.find(a => a.id === item.assetId);
      return acc + (item.amount * (asset?.price || 0));
    }, 0);
  }, [portfolio]);

  const totalWealth = balance + portfolioValue;

  // Actions
  const handleTrade = (type: 'BUY' | 'SELL') => {
    const amount = parseFloat(tradeAmount);
    if (isNaN(amount) || amount <= 0) return;

    const totalCost = amount * selectedAsset.price;

    if (type === 'BUY') {
      if (totalCost > balance) {
        alert("Số dư không đủ!");
        return;
      }
      setBalance(prev => prev - totalCost);
      setPortfolio(prev => {
        const existing = prev.find(p => p.assetId === selectedAsset.id);
        if (existing) {
          return prev.map(p => p.assetId === selectedAsset.id 
            ? { ...p, amount: p.amount + amount, avgPrice: (p.avgPrice + selectedAsset.price) / 2 } 
            : p
          );
        }
        return [...prev, { assetId: selectedAsset.id, amount, avgPrice: selectedAsset.price }];
      });
    } else {
      const existing = portfolio.find(p => p.assetId === selectedAsset.id);
      if (!existing || existing.amount < amount) {
        alert("Không đủ tài sản để bán!");
        return;
      }
      setBalance(prev => prev + totalCost);
      setPortfolio(prev => {
        return prev.map(p => p.assetId === selectedAsset.id 
          ? { ...p, amount: p.amount - amount } 
          : p
        ).filter(p => p.amount > 0);
      });
    }

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      assetId: selectedAsset.id,
      type,
      amount,
      price: selectedAsset.price,
      timestamp: Date.now()
    };
    setTransactions(prev => [newTx, ...prev]);
    setTradeAmount('');
  };

  const fetchAIInsight = async () => {
    setIsAiLoading(true);
    const insight = await getMarketInsight(ASSETS);
    setAiInsight(insight);
    setIsAiLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col md:flex-row">
      
      {/* Sidebar Mobile Toggle */}
      <div className="md:hidden p-4 flex justify-between items-center bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <TrendingUp className="text-blue-500" />
          <span className="font-bold text-xl">ProTrade AI</span>
        </div>
        <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`${isMenuOpen ? 'flex' : 'hidden'} md:flex flex-col w-full md:w-64 bg-slate-900 border-r border-slate-800 p-6 fixed md:sticky top-0 h-screen z-40 transition-all`}>
        <div className="hidden md:flex items-center gap-3 mb-10">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <TrendingUp className="text-blue-500 w-6 h-6" />
          </div>
          <span className="font-bold text-xl tracking-tight">ProTrade AI</span>
        </div>

        <nav className="space-y-2 flex-1">
          <SidebarLink icon={<LayoutDashboard size={20} />} label="Tổng quan" active />
          <SidebarLink icon={<PieChartIcon size={20} />} label="Danh mục" />
          <SidebarLink icon={<History size={20} />} label="Lịch sử" />
          <SidebarLink icon={<BrainCircuit size={20} />} label="AI Phân tích" />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <div className="bg-slate-800/50 p-4 rounded-xl">
            <p className="text-xs text-slate-400 mb-1">Tài sản hiện tại</p>
            <p className="text-lg font-bold">${totalWealth.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">Thị trường hôm nay</h1>
            <p className="text-slate-400">Chào mừng trở lại, nhà giao dịch!</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-full border border-slate-800">
                <Wallet className="text-blue-400" size={18} />
                <span className="font-medium">${balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
             </div>
             <button 
              onClick={fetchAIInsight}
              disabled={isAiLoading}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-full flex items-center gap-2 transition-all disabled:opacity-50"
             >
               {isAiLoading ? <RefreshCcw className="animate-spin" size={18} /> : <BrainCircuit size={18} />}
               <span className="hidden sm:inline">Phân tích AI</span>
             </button>
          </div>
        </header>

        {/* AI Insight Banner */}
        {aiInsight && (
          <div className="mb-8 p-6 bg-blue-600/10 border border-blue-500/30 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <BrainCircuit size={64} className="text-blue-500" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2 text-blue-400 font-semibold">
                <BrainCircuit size={18} />
                <span>AI Insight</span>
              </div>
              <p className="text-slate-200 leading-relaxed italic">{aiInsight}</p>
            </div>
          </div>
        )}

        {/* Market Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Chart & Selection */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold text-blue-400">
                    {selectedAsset.icon}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{selectedAsset.name}</h2>
                    <p className="text-slate-400 text-sm uppercase">{selectedAsset.symbol} / USD</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">${selectedAsset.price.toLocaleString()}</p>
                  <p className={`text-sm flex items-center justify-end gap-1 ${selectedAsset.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {selectedAsset.change24h >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {Math.abs(selectedAsset.change24h)}%
                  </p>
                </div>
              </div>

              {/* Chart */}
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={marketHistory}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                    <XAxis dataKey="time" hide />
                    <YAxis domain={['auto', 'auto']} hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                      itemStyle={{ color: '#f8fafc' }}
                      labelStyle={{ display: 'none' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorPrice)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Market List */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                <h3 className="font-semibold">Danh sách tài sản</h3>
                <button className="text-blue-500 text-sm font-medium">Xem tất cả</button>
              </div>
              <div className="divide-y divide-slate-800">
                {ASSETS.map((asset) => (
                  <div 
                    key={asset.id} 
                    onClick={() => setSelectedAsset(asset)}
                    className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${selectedAsset.id === asset.id ? 'bg-blue-600/10' : 'hover:bg-slate-800/50'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 font-bold">
                        {asset.icon}
                      </div>
                      <div>
                        <p className="font-medium">{asset.name}</p>
                        <p className="text-xs text-slate-400 uppercase">{asset.symbol}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${asset.price.toLocaleString()}</p>
                      <p className={`text-xs ${asset.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {asset.change24h > 0 ? '+' : ''}{asset.change24h}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Trade & Portfolio */}
          <div className="space-y-6">
            {/* Trade Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-6 flex items-center gap-2">
                <RefreshCcw size={18} className="text-blue-500" />
                Giao dịch
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-2">Số lượng ({selectedAsset.symbol})</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      value={tradeAmount}
                      onChange={(e) => setTradeAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all text-lg font-bold"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">
                      {selectedAsset.symbol}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-dashed border-slate-800">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">Ước tính (USD):</span>
                    <span className="font-bold">${(parseFloat(tradeAmount || '0') * selectedAsset.price).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Phí giao dịch (0.1%):</span>
                    <span className="text-slate-300">${(parseFloat(tradeAmount || '0') * selectedAsset.price * 0.001).toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => handleTrade('BUY')}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
                  >
                    MUA
                  </button>
                  <button 
                    onClick={() => handleTrade('SELL')}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-rose-900/20 active:scale-95"
                  >
                    BÁN
                  </button>
                </div>
              </div>
            </div>

            {/* Mini Portfolio */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold flex items-center gap-2">
                  <PieChartIcon size={18} className="text-blue-500" />
                  Danh mục của bạn
                </h3>
              </div>
              
              {portfolio.length === 0 ? (
                <div className="text-center py-8">
                  <div className="bg-slate-800/50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Wallet size={20} className="text-slate-500" />
                  </div>
                  <p className="text-sm text-slate-400">Chưa có tài sản. Hãy bắt đầu giao dịch ngay!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {portfolio.map((item) => {
                    const asset = ASSETS.find(a => a.id === item.assetId);
                    if (!asset) return null;
                    return (
                      <div key={item.assetId} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center font-bold text-xs">
                            {asset.icon}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{asset.name}</p>
                            <p className="text-[10px] text-slate-400 uppercase">{item.amount.toFixed(4)} {asset.symbol}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold">${(item.amount * asset.price).toLocaleString()}</p>
                          <p className={`text-[10px] ${asset.price >= item.avgPrice ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {asset.price >= item.avgPrice ? '+' : ''}
                            {(((asset.price - item.avgPrice) / item.avgPrice) * 100).toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Transactions */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <History size={18} className="text-blue-500" />
                Lịch sử gần đây
              </h3>
              <div className="space-y-3">
                {transactions.slice(0, 3).map((tx) => {
                  const asset = ASSETS.find(a => a.id === tx.assetId);
                  return (
                    <div key={tx.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/50">
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded ${tx.type === 'BUY' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'}`}>
                          {tx.type === 'BUY' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        </div>
                        <div>
                          <p className="text-xs font-medium">{tx.type === 'BUY' ? 'Mua' : 'Bán'} {asset?.symbol}</p>
                          <p className="text-[10px] text-slate-500">{new Date(tx.timestamp).toLocaleTimeString()}</p>
                        </div>
                      </div>
                      <p className="text-xs font-bold">${(tx.amount * tx.price).toLocaleString()}</p>
                    </div>
                  );
                })}
                {transactions.length === 0 && <p className="text-xs text-slate-500 text-center">Chưa có giao dịch nào.</p>}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

// Sub-components
const SidebarLink: React.FC<{ icon: React.ReactNode, label: string, active?: boolean }> = ({ icon, label, active }) => (
  <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
    {icon}
    <span className="font-medium">{label}</span>
    {active && <ChevronRight size={16} className="ml-auto" />}
  </button>
);

export default App;

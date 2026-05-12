import { useState, useEffect } from "react";
import { 
  DollarSign, 
  TrendingUp, 
  Package, 
  ArrowUpRight, 
  ArrowDownRight,
  ShoppingCart,
  Calendar,
  Users,
  Plus,
  Search,
  X
} from "lucide-react";
import { Product, ProductService, InventoryLog, InventoryService, Sale } from "../lib/services";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [pData, lData] = await Promise.all([
      ProductService.getAll(),
      InventoryService.getLogs(100)
    ]);
    setProducts(pData);
    setLogs(lData);
    setSales(lData.filter(l => l.type === 'sale') as any);
    setLoading(false);
  };

  // Filter logs for the last 7 days
  const recentLogs = logs.filter(log => {
    if (!log.createdAt?.toDate) return false;
    const logDate = log.createdAt.toDate();
    const now = new Date();
    const diffDays = (now.getTime() - logDate.getTime()) / (1000 * 3600 * 24);
    return diffDays <= 7;
  });

  const totalSalesAmount = recentLogs.reduce((acc, log) => 
    acc + (log.type === 'exit' || log.type === 'sale' ? (log.totalValue || 0) : 0), 0);
  
  const totalProfit = recentLogs.reduce((acc, log) => 
    acc + (log.totalProfit || 0), 0);

  const totalInventoryCost = products.reduce((acc, p) => acc + (p.costPrice * p.stockQuantity), 0);
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.sellPrice * p.stockQuantity), 0);

  // Prepare chart data (Group revenue/profit by date)
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toLocaleDateString('pt-BR', { weekday: 'short' });
    const dayLogs = recentLogs.filter(log => {
      const logDate = log.createdAt?.toDate();
      return logDate && logDate.toDateString() === d.toDateString();
    });
    return {
      name: dateStr,
      vendas: dayLogs.reduce((acc, log) => acc + (log.type === 'exit' || log.type === 'sale' ? (log.totalValue || 0) : 0), 0),
      lucro: dayLogs.reduce((acc, log) => acc + (log.totalProfit || 0), 0)
    };
  });

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-light text-white tracking-tight uppercase">Painel de <span className="font-bold">Controle</span></h1>
          <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1 italic">Gestão Inteligente BardoTite</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-bg-panel border border-border-subtle px-4 py-3 rounded-2xl text-zinc-500 text-[10px] font-black uppercase tracking-widest cursor-default">
            <Calendar size={14} className="text-brand-primary" />
            <span>Últimos 7 dias</span>
          </div>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Vendas Totais", value: `R$ ${totalSalesAmount.toFixed(2)}`, color: "text-white" },
          { label: "Lucro Estimado", value: `R$ ${totalProfit.toFixed(2)}`, color: "text-brand-accent" },
          { label: "Ativo em Estoque", value: `R$ ${totalInventoryValue.toFixed(2)}`, color: "text-white" },
          { label: "Itens no Catálogo", value: products.length, color: "text-white" },
        ].map((metric, i) => (
          <div key={i} className="bg-bg-panel border border-border-subtle p-6 rounded-2xl relative shadow-sm hover:border-zinc-800 transition-colors">
            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-3">{metric.label}</p>
            <h3 className={cn("text-2xl font-light tracking-tight", metric.color)}>{metric.value}</h3>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Alerts */}
        <div className="bg-bg-panel border border-border-subtle p-8 rounded-3xl shadow-2xl">
          <div className="flex items-center justify-between mb-8">
             <div>
                <h2 className="text-xl font-bold text-white uppercase tracking-tighter">Estoque Crítico</h2>
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">Produtos abaixo do mínimo</p>
             </div>
             <div className="w-10 h-10 bg-rose-500/10 rounded-xl flex items-center justify-center text-rose-500 border border-rose-500/20">
                <ArrowDownRight size={20} />
             </div>
          </div>
          
          <div className="space-y-4">
            {products.filter(p => p.stockQuantity <= p.minStock).slice(0, 5).map((p, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-zinc-800/30 rounded-2xl border border-zinc-800/50">
                 <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-rose-500" />
                    <span className="text-sm font-bold text-white uppercase tracking-tight">{p.name}</span>
                 </div>
                 <div className="text-right">
                    <p className="text-rose-400 font-mono text-xs font-bold">{p.stockQuantity} un</p>
                    <p className="text-zinc-600 text-[9px] font-black uppercase">Mín: {p.minStock}</p>
                 </div>
              </div>
            ))}
            {products.filter(p => p.stockQuantity <= p.minStock).length === 0 && (
              <div className="py-12 text-center">
                 <p className="text-zinc-600 font-bold uppercase text-[10px] tracking-widest italic">Estoque saudável</p>
              </div>
            )}
          </div>
        </div>

        {/* Inventory Summary */}
        <div className="bg-bg-panel border border-border-subtle p-8 rounded-3xl shadow-2xl flex flex-col">
          <div className="mb-10">
            <h2 className="text-xl font-bold text-white uppercase tracking-tighter">Balanço de Inventário</h2>
            <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">Visão geral financeira</p>
          </div>
          
          <div className="space-y-8 flex-1 flex flex-col justify-center">
            <div className="p-6 bg-zinc-800/20 rounded-2xl border border-zinc-800/30">
               <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Custo de Aquisição</p>
               <h4 className="text-3xl font-light text-white tracking-tight">R$ {totalInventoryCost.toFixed(2)}</h4>
            </div>

            <div className="p-6 bg-brand-primary/5 rounded-2xl border border-brand-primary/10">
               <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest mb-2">Valor de Venda</p>
               <h4 className="text-3xl font-light text-brand-primary tracking-tight">R$ {totalInventoryValue.toFixed(2)}</h4>
            </div>

            <div className="p-6 bg-brand-accent/5 rounded-2xl border border-brand-accent/10 mt-auto">
              <div className="flex justify-between items-center">
                 <div>
                    <p className="text-brand-accent text-[10px] font-black uppercase tracking-widest mb-1">Lucro Projetado</p>
                    <h4 className="text-3xl font-light text-white tracking-tighter">
                      R$ {(totalInventoryValue - totalInventoryCost).toFixed(2)}
                    </h4>
                 </div>
                 <div className="text-right">
                    <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest">Margem</p>
                    <p className="text-xl font-light text-white leading-none">
                       {totalInventoryValue > 0 ? (((totalInventoryValue - totalInventoryCost) / totalInventoryValue) * 100).toFixed(1) : 0}%
                    </p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

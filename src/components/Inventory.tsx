import { useState, useEffect, FormEvent } from "react";
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  History, 
  Search, 
  Plus, 
  ClipboardCheck,
  AlertCircle,
  X
} from "lucide-react";
import { Product, ProductService, InventoryLog, InventoryService } from "../lib/services";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [initialType, setInitialType] = useState<'entry' | 'exit' | 'count'>('entry');
  const [loading, setLoading] = useState(true);

  // Filtros do Histórico
  const [logSearch, setLogSearch] = useState("");
  const [logType, setLogType] = useState<string>("all");
  const [logDays, setLogDays] = useState("30");

  useEffect(() => {
    loadData();
  }, [logDays]);

  const loadData = async () => {
    setLoading(true);
    try {
      const pData = await ProductService.getAll();
      setProducts(pData);
      
      const lData = await InventoryService.getLogs();
      setLogs(lData);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.productName.toLowerCase().includes(logSearch.toLowerCase());
    const matchesType = logType === "all" || 
                       (logType === "entry" && log.type === "entry") ||
                       (logType === "exit" && (log.type === "exit" || log.type === "sale"));
    
    // Data filter
    if (logDays !== "all" && log.createdAt?.toDate) {
      const logDate = log.createdAt.toDate();
      const now = new Date();
      const diff = (now.getTime() - logDate.getTime()) / (1000 * 3600 * 24);
      if (diff > parseInt(logDays)) return false;
    }

    return matchesSearch && matchesType;
  });

  const openAdjustment = (type: 'entry' | 'exit' | 'count' = 'entry') => {
    setInitialType(type);
    setIsAdjusting(true);
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-white tracking-tight uppercase">Controle de <span className="font-bold">Estoque</span></h1>
          <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1">Realize entradas, saídas e conferências semanais</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => openAdjustment('count')}
            className="bg-brand-primary hover:bg-amber-400 text-black px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/10 active:scale-95 text-xs uppercase tracking-widest"
          >
            <ClipboardCheck size={16} />
            <span>Conferência de Estoque</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
            <div className="flex items-center gap-2">
              <History size={16} className="text-brand-primary" />
              <h2 className="text-lg font-bold text-white uppercase tracking-tight">Histórico</h2>
            </div>
            {/* Mobile Filters */}
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
                <input 
                  placeholder="Pesquisar produto..."
                  className="w-full sm:w-64 bg-zinc-900 border border-zinc-800 rounded-xl py-2 pl-9 pr-4 text-[10px] font-black uppercase text-white placeholder:text-zinc-700"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <select 
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] font-black uppercase text-zinc-500"
                  value={logType}
                  onChange={(e) => setLogType(e.target.value)}
                >
                  <option value="all">TODOS TIPOS</option>
                  <option value="entry">ENTRADAS</option>
                  <option value="exit">SAÍDAS</option>
                </select>
                <select 
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] font-black uppercase text-zinc-500"
                  value={logDays}
                  onChange={(e) => setLogDays(e.target.value)}
                >
                  <option value="7">7 DIAS</option>
                  <option value="15">15 DIAS</option>
                  <option value="30">30 DIAS</option>
                  <option value="all">TUDO</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="bg-bg-panel border border-border-subtle rounded-3xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle bg-zinc-800/10">
                    <th className="px-5 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Produto</th>
                    <th className="px-5 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Mov</th>
                    <th className="px-5 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {loading ? (
                    <tr><td colSpan={3} className="px-6 py-12 text-center text-zinc-600 animate-pulse text-[10px] font-bold uppercase tracking-widest">Buscando...</td></tr>
                  ) : filteredLogs.length === 0 ? (
                    <tr><td colSpan={3} className="px-6 py-12 text-center text-zinc-600 font-bold uppercase text-[10px] tracking-widest">Nada encontrado</td></tr>
                  ) : filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-800/20 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-bold text-white uppercase tracking-tight text-[11px] leading-tight">{log.productName}</div>
                        <div className="text-[9px] text-zinc-700 font-black uppercase mt-1">
                          {log.createdAt?.toDate 
                            ? log.createdAt.toDate().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) 
                            : 'Recente'}
                        </div>
                      </td>
                      <td className={cn(
                        "px-5 py-4 text-right font-mono font-bold text-xs tracking-tight",
                        log.type === 'entry' ? "text-brand-accent" : 
                        log.type === 'count' ? "text-blue-500" : "text-brand-danger"
                      )}>
                        {log.type === 'entry' ? '+' : log.type === 'count' ? '=' : '-'}{log.quantity}
                      </td>
                      <td className="px-5 py-4 text-right font-mono font-bold text-xs text-white tracking-tight">
                        {log.newStock}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Low Stock Alerts Sidebar */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle size={16} className="text-brand-danger" />
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">Alertas Críticos</h2>
          </div>
          <div className="space-y-3">
            {products.filter(p => p.type === 'unit' && p.stockQuantity <= p.minStock).length === 0 ? (
              <div className="p-10 bg-zinc-900 border border-border-subtle rounded-3xl text-center flex flex-col items-center gap-3">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center text-brand-accent">
                  <ClipboardCheck size={24} />
                </div>
                <p className="text-zinc-600 font-bold uppercase text-[10px] tracking-widest leading-relaxed">Estoque saudável.<br/>Monitoramento em dia.</p>
              </div>
            ) : products.filter(p => p.type === 'unit' && p.stockQuantity <= p.minStock).map(p => (
              <div key={p.id} className="bg-bg-panel border border-border-subtle p-5 rounded-2xl flex items-center justify-between group hover:border-zinc-700 transition-all">
                <div>
                  <h4 className="font-bold text-white group-hover:text-brand-primary transition-colors uppercase tracking-tight text-xs leading-none mb-2">{p.name}</h4>
                  <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Saldo: <span className="text-brand-danger">{p.stockQuantity}</span> / Mín: {p.minStock}</p>
                </div>
                <button 
                  onClick={() => openAdjustment('entry')}
                  className="p-2.5 bg-zinc-800 text-zinc-500 hover:text-white hover:bg-zinc-700 rounded-xl transition-all"
                >
                  <Plus size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 p-6 bg-zinc-900 border border-border-subtle rounded-3xl">
              <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">Lançamento Rápido</h4>
             <div className="grid grid-cols-2 gap-3">
                <button onClick={() => openAdjustment('entry')} className="flex flex-col items-center gap-2 p-4 bg-bg-panel border border-border-subtle rounded-2xl hover:border-brand-primary transition-colors hover:bg-zinc-800/50">
                  <ArrowUpRight size={16} className="text-brand-accent" />
                  <span className="text-[9px] font-black uppercase text-zinc-500">Entrada</span>
                </button>
                <button onClick={() => openAdjustment('exit')} className="flex flex-col items-center gap-2 p-4 bg-bg-panel border border-border-subtle rounded-2xl hover:border-brand-danger transition-colors hover:bg-zinc-800/50">
                  <ArrowDownLeft size={16} className="text-brand-danger" />
                  <span className="text-[9px] font-black uppercase text-zinc-500">Saída</span>
                </button>
             </div>
             <p className="mt-4 text-[9px] text-zinc-600 font-bold uppercase tracking-widest leading-relaxed text-center italic">
               * Use "Entrada" para compras e "Saída" para quebras ou consumo próprio.
             </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isAdjusting && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdjusting(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-[#16191F] border border-slate-800 w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl"
            >
              <AdjustStockForm 
                products={products} 
                initialType={initialType}
                onClose={() => { setIsAdjusting(false); loadData(); }} 
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AdjustStockForm({ products, initialType, onClose }: { products: Product[], initialType: 'entry' | 'exit' | 'count', onClose: () => void }) {
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [type, setType] = useState<'entry' | 'exit' | 'count'>(initialType);
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  // Sugestões filtradas
  const searchResults = products.filter(p => 
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
    p.code.toLowerCase().includes(productSearch.toLowerCase())
  ).slice(0, 5);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || quantity <= 0) return;

    setLoading(true);
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    let newStock = product.stockQuantity;
    if (type === 'entry') newStock += quantity;
    else if (type === 'exit') newStock -= quantity;
    else newStock = quantity;

    // Only updating unit type stock
    if (product.type === 'unit' || type === 'count') {
      await ProductService.update(selectedProductId, { stockQuantity: newStock });
    }

    let totalValue = 0;
    let totalProfit = 0;

    if (type === 'entry') {
      // Entry is purchase (Negative flow)
      totalValue = -(product.costPrice * quantity);
      totalProfit = 0;
    } else if (type === 'exit') {
      // Exit is sale (Positive flow)
      totalValue = +(product.sellPrice * quantity);
      totalProfit = (product.sellPrice - product.costPrice) * quantity;
    } else if (type === 'count') {
      const diff = quantity - product.stockQuantity;
      if (diff < 0) {
        totalProfit = product.costPrice * diff;
      }
    }

    await InventoryService.log({
      productId: selectedProductId,
      productName: product.name,
      type,
      quantity,
      previousStock: product.stockQuantity,
      newStock: product.type === 'unit' ? newStock : 0,
      reason: reason || (type === 'exit' ? 'Venda realizada' : (type === 'entry' ? 'Compra de mercadoria' : 'Ajuste de estoque')),
      costPrice: product.costPrice,
      sellPrice: product.sellPrice,
      totalValue,
      totalProfit,
    });

    setLoading(false);
    onClose();
  };

  return (
    <div className="p-6 md:p-8 space-y-6 md:space-y-8">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-xl font-bold text-white uppercase tracking-tight text-lg">Ajuste de Estoque</h2>
           <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Registrar fluxo de mercadoria</p>
        </div>
        <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2 flex flex-col relative">
          <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Pesquisar Produto</label>
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700" />
            <input 
              placeholder="NOME OU CÓDIGO..."
              className="w-full bg-bg-panel border border-border-subtle rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-zinc-800 focus:outline-none focus:border-brand-primary transition-colors text-xs font-bold uppercase"
              value={productSearch}
              onChange={(e) => {
                setProductSearch(e.target.value);
                if (selectedProductId) setSelectedProductId(null);
              }}
            />
            {productSearch && !selectedProductId && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-zinc-900 border border-zinc-800 rounded-2xl z-50 shadow-2xl overflow-hidden max-h-[250px] overflow-y-auto">
                {searchResults.map(p => (
                  <button 
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProductId(p.id!);
                      setProductSearch(p.name);
                    }}
                    className="w-full text-left p-4 hover:bg-zinc-800 border-b border-zinc-800 last:border-0 transition-colors"
                  >
                    <p className="text-[10px] font-black text-white uppercase tracking-tight">{p.name}</p>
                    <p className="text-[9px] text-zinc-600 font-mono mt-1">ESTOQUE ATUAL: {p.stockQuantity} | CÓD: {p.code}</p>
                  </button>
                ))}
                {searchResults.length === 0 && (
                  <div className="p-4 text-[10px] text-zinc-700 uppercase font-black tracking-widest text-center italic">Ops! Nada encontrado</div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={cn(
          "grid gap-2",
          type === 'count' ? "grid-cols-1" : "grid-cols-2"
        )}>
          {type !== 'count' ? (['entry', 'exit'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "p-4 rounded-xl border transition-all text-[10px] font-black uppercase tracking-widest flex items-center justify-center text-center",
                type === t 
                  ? "border-brand-primary bg-brand-primary/5 text-brand-primary shadow-lg shadow-brand-primary/5" 
                  : "border-border-subtle bg-bg-panel text-zinc-500 hover:border-zinc-700"
              )}
            >
              {t === 'entry' ? 'Compra (+ Estoque)' : 'Venda (- Estoque)'}
            </button>
          )) : (
            <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/5 text-blue-400 text-[10px] font-black uppercase tracking-widest text-center">
              Ajuste Inventário (Contagem Real)
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">{type === 'count' ? 'Qtd Real' : 'Quantidade'}</label>
            <input 
              type="number"
              required
              className="bg-bg-panel border border-border-subtle rounded-xl p-4 text-white focus:outline-none focus:border-brand-primary transition-colors text-lg font-black"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Observação (Opcional)</label>
            <input 
              placeholder={type === 'exit' ? 'Ex: Balcão...' : 'Ex: Reposição...'}
              className="bg-bg-panel border border-border-subtle rounded-xl p-4 text-white placeholder:text-zinc-800 focus:outline-none focus:border-brand-primary transition-colors text-sm font-bold h-[62px]"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button 
            onClick={onClose}
            type="button"
            className="flex-1 px-6 py-4 border border-border-subtle rounded-2xl text-zinc-500 font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all text-[10px]"
          >
            Cancelar
          </button>
          <button 
            type="submit"
            disabled={loading}
            className="flex-1 bg-brand-primary hover:bg-amber-400 disabled:opacity-30 text-black px-6 py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl shadow-brand-primary/10"
          >
            {loading ? 'Processando...' : 'Confirmar Registro'}
          </button>
        </div>
      </form>
    </div>
  );
}


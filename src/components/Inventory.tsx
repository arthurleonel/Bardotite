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
  const [initialType, setInitialType] = useState<'entry' | 'exit'>('entry');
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

  const openAdjustment = (type: 'entry' | 'exit' = 'entry') => {
    setInitialType(type);
    setIsAdjusting(true);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-[1600px] mx-auto pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-light text-zinc-950 tracking-tight uppercase">Controle de <span className="font-bold">Estoque</span></h1>
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mt-1">Gerencie a entrada e saída de mercadorias no sistema</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => openAdjustment('entry')}
            className="bg-brand-accent hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-black transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95 text-xs uppercase tracking-widest"
          >
            <Plus size={15} strokeWidth={3} />
            <span>Registrar Entrada</span>
          </button>
          <button 
            onClick={() => openAdjustment('exit')}
            className="bg-brand-danger hover:bg-rose-705 text-white px-5 py-3 rounded-xl font-black transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95 text-xs uppercase tracking-widest"
          >
            <ArrowDownLeft size={15} strokeWidth={3} />
            <span>Registrar Saída</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
            <div className="flex items-center gap-2">
              <History size={16} className="text-brand-primary" />
              <h2 className="text-lg font-bold text-zinc-900 uppercase tracking-tight">Histórico de Movimentações</h2>
            </div>
            {/* Table Filters */}
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input 
                  placeholder="Pesquisar produto..."
                  className="w-full sm:w-64 bg-white border border-border-subtle rounded-xl py-2.5 pl-9 pr-4 text-[10px] font-black uppercase text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-brand-primary transition-colors"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <select 
                  className="flex-1 bg-white border border-border-subtle rounded-xl px-3 py-2 text-[10px] font-black uppercase text-zinc-650 outline-none"
                  value={logType}
                  onChange={(e) => setLogType(e.target.value)}
                >
                  <option value="all">TODOS OS FLUXOS</option>
                  <option value="entry">ENTRADAS</option>
                  <option value="exit">SAÍDAS</option>
                </select>
                <select 
                  className="flex-1 bg-white border border-border-subtle rounded-xl px-3 py-2 text-[10px] font-black uppercase text-zinc-650 outline-none"
                  value={logDays}
                  onChange={(e) => setLogDays(e.target.value)}
                >
                  <option value="7">ÚLTIMOS 7 DIAS</option>
                  <option value="15">ÚLTIMOS 15 DIAS</option>
                  <option value="30">ÚLTIMOS 30 DIAS</option>
                  <option value="all">TODO PERÍODO</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-border-subtle rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50">
                    <th className="px-5 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest leading-none">Produto</th>
                    <th className="px-5 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest text-right leading-none">Quantidade</th>
                    <th className="px-5 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest text-right leading-none">Novo Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {loading ? (
                    <tr><td colSpan={3} className="px-6 py-12 text-center text-zinc-400 animate-pulse text-[10px] font-bold uppercase tracking-widest">Sincronizando...</td></tr>
                  ) : filteredLogs.length === 0 ? (
                    <tr><td colSpan={3} className="px-6 py-12 text-center text-zinc-600 font-bold uppercase text-[10px] tracking-widest italic">Nenhuma movimentação registrada</td></tr>
                  ) : filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-bold text-zinc-900 uppercase tracking-tight text-[11px] leading-tight">{log.productName}</div>
                        <div className="text-[9px] text-zinc-400 font-bold uppercase mt-1">
                          {log.createdAt?.toDate 
                            ? log.createdAt.toDate().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) 
                            : 'Recente'} {log.reason ? `• ${log.reason}` : ""}
                        </div>
                      </td>
                      <td className={cn(
                        "px-5 py-4 text-right font-mono font-bold text-xs tracking-tight",
                        log.type === 'entry' ? "text-brand-accent bg-emerald-50/30" : "text-brand-danger bg-rose-50/30"
                      )}>
                        {log.type === 'entry' ? '+' : '-'}{log.quantity}
                      </td>
                      <td className="px-5 py-4 text-right font-mono font-bold text-xs text-zinc-800 tracking-tight">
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
            <AlertCircle size={16} className="text-brand-danger" strokeWidth={2.5} />
            <h2 className="text-lg font-bold text-zinc-900 uppercase tracking-tight">Alertas Críticos</h2>
          </div>
          <div className="space-y-3">
            {products.filter(p => p.stockQuantity <= p.minStock).length === 0 ? (
              <div className="p-10 bg-white border border-border-subtle rounded-3xl text-center flex flex-col items-center gap-3 shadow-sm">
                <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-brand-accent">
                  <ClipboardCheck size={22} strokeWidth={2.5} />
                </div>
                <p className="text-zinc-600 font-bold uppercase text-[10px] tracking-widest leading-relaxed">Estoque saudável.<br/>Monitoramento em dia.</p>
              </div>
            ) : products.filter(p => p.stockQuantity <= p.minStock).map(p => (
              <div key={p.id} className="bg-white border border-border-subtle p-5 rounded-2xl flex items-center justify-between group hover:border-zinc-300 transition-all shadow-sm">
                <div>
                  <h4 className="font-extrabold text-zinc-900 group-hover:text-brand-primary transition-colors uppercase tracking-tight text-xs leading-none mb-2">{p.name}</h4>
                  <p className="text-[10px] text-zinc-450 font-bold uppercase tracking-widest">Saldo: <span className="text-brand-danger font-black">{p.stockQuantity}</span> / Mín: {p.minStock}</p>
                </div>
                <button 
                  onClick={() => openAdjustment('entry')}
                  className="p-2.5 bg-zinc-50 text-zinc-500 hover:text-white hover:bg-brand-accent rounded-xl transition-all"
                  title="Abastecer"
                >
                  <Plus size={15} strokeWidth={3} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 p-6 bg-amber-50/20 border border-amber-100 rounded-3xl">
              <h4 className="text-[10px] font-black text-amber-900 uppercase tracking-widest mb-4">Lançamento Rápido</h4>
             <div className="grid grid-cols-2 gap-3">
                <button onClick={() => openAdjustment('entry')} className="flex flex-col items-center gap-2 p-4 bg-white border border-zinc-200 rounded-2xl hover:border-brand-accent transition-all hover:bg-emerald-50/40 shadow-sm">
                  <ArrowUpRight size={16} className="text-brand-accent" strokeWidth={2.5} />
                  <span className="text-[9px] font-black uppercase text-zinc-600">Entrada</span>
                </button>
                <button onClick={() => openAdjustment('exit')} className="flex flex-col items-center gap-2 p-4 bg-white border border-zinc-200 rounded-2xl hover:border-brand-danger transition-all hover:bg-rose-50/40 shadow-sm">
                  <ArrowDownLeft size={16} className="text-brand-danger" strokeWidth={2.5} />
                  <span className="text-[9px] font-black uppercase text-zinc-600">Saída</span>
                </button>
             </div>
             <p className="mt-4 text-[9px] text-zinc-400 font-bold uppercase tracking-widest leading-relaxed text-center italic">
               * Preencha as movimentações para atualizar instantaneamente o estoque e registrar o fluxo financeiro.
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
              className="absolute inset-0 bg-black/45 backdrop-blur-sm shadow-inner"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white border border-zinc-250 w-full max-w-xl rounded-3xl overflow-hidden shadow-xl"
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

function AdjustStockForm({ products, initialType, onClose }: { products: Product[], initialType: 'entry' | 'exit', onClose: () => void }) {
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [type, setType] = useState<'entry' | 'exit'>(initialType);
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

    await ProductService.update(selectedProductId, { stockQuantity: newStock });

    let totalValue = 0;
    let totalProfit = 0;

    if (type === 'entry') {
      // Entry is purchase (Negative flow - expense)
      totalValue = -(product.costPrice * quantity);
      totalProfit = 0;
    } else if (type === 'exit') {
      // Exit is sale (Positive flow - profit)
      totalValue = +(product.sellPrice * quantity);
      totalProfit = (product.sellPrice - product.costPrice) * quantity;
    }

    await InventoryService.log({
      productId: selectedProductId,
      productName: product.name,
      type,
      quantity,
      previousStock: product.stockQuantity,
      newStock,
      reason: reason || (type === 'exit' ? 'Venda realizada' : 'Compra de mercadoria'),
      costPrice: product.costPrice,
      sellPrice: product.sellPrice,
      totalValue,
      totalProfit,
    });

    setLoading(false);
    onClose();
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-lg font-black text-zinc-900 uppercase tracking-tight">Movimentar Entrada / Saída</h2>
           <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest mt-0.5">Defina o item e o fluxo de estoque</p>
        </div>
        <button onClick={onClose} className="text-zinc-450 hover:text-zinc-950 transition-all outline-none">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2 flex flex-col relative">
          <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Pesquisar Produto do Catálogo</label>
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input 
              placeholder="DIGITE O NOME OU CÓDIGO DO INSUMO..."
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-4 pl-12 pr-4 text-zinc-900 placeholder:text-zinc-300 focus:outline-none focus:border-brand-primary focus:bg-white transition-all text-xs font-bold uppercase"
              value={productSearch}
              onChange={(e) => {
                setProductSearch(e.target.value);
                if (selectedProductId) setSelectedProductId(null);
              }}
            />
            {productSearch && !selectedProductId && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-zinc-200 rounded-2xl z-50 shadow-xl overflow-hidden max-h-[250px] overflow-y-auto">
                {searchResults.map(p => (
                  <button 
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProductId(p.id!);
                      setProductSearch(p.name);
                    }}
                    className="w-full text-left p-4 hover:bg-zinc-50 border-b border-zinc-100 last:border-0 transition-colors"
                  >
                    <p className="text-[10px] font-black text-zinc-800 uppercase tracking-tight">{p.name}</p>
                    <p className="text-[9px] text-zinc-450 font-mono mt-0.5">ESTOQUE ATUAL: {p.stockQuantity} | CÓD: {p.code}</p>
                  </button>
                ))}
                {searchResults.length === 0 && (
                  <div className="p-4 text-[10px] text-zinc-500 uppercase font-black tracking-widest text-center italic">Ops! Produto não localizado</div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(['entry', 'exit'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "p-4 rounded-xl border transition-all text-[10px] font-black uppercase tracking-widest flex items-center justify-center text-center",
                type === t 
                  ? t === 'entry'
                    ? "border-brand-accent bg-emerald-50/50 text-emerald-800 shadow-sm"
                    : "border-brand-danger bg-rose-50/50 text-rose-800 shadow-sm"
                  : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-305"
              )}
            >
              {t === 'entry' ? 'Compra (+ Estoque)' : 'Venda (- Estoque)'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Quantidade</label>
            <input 
              type="number"
              required
              className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-zinc-900 focus:outline-none focus:border-brand-primary focus:bg-white transition-all text-[15px] font-mono font-bold"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Observação (Opcional)</label>
            <input 
              placeholder={type === 'exit' ? 'Ex: Consumo, Balcão...' : 'Ex: Nota fiscal, Reposição...'}
              className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-zinc-900 placeholder:text-zinc-300 focus:outline-none focus:border-brand-primary focus:bg-white transition-all text-xs font-semibold"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button 
            onClick={onClose}
            type="button"
            className="flex-1 px-5 py-3.5 border border-zinc-300 rounded-xl text-zinc-650 font-bold uppercase tracking-widest hover:bg-zinc-100 transition-all text-[9.5px]"
          >
            Cancelar
          </button>
          <button 
            type="submit"
            disabled={loading}
            className="flex-1 bg-brand-primary hover:bg-amber-700 disabled:opacity-30 text-white px-5 py-3.5 rounded-xl font-black uppercase tracking-widest transition-all shadow-md shadow-brand-primary/10 text-[9.5px]"
          >
            {loading ? 'Processando...' : 'Confirmar Registro'}
          </button>
        </div>
      </form>
    </div>
  );
}


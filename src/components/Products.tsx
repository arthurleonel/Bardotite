import { useState, useEffect, FormEvent } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Package, 
  Beer, 
  Layers,
  Edit2,
  Trash2,
  AlertTriangle,
  X
} from "lucide-react";
import { Product, ProductService } from "../lib/services";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    const data = await ProductService.getAll();
    setProducts(data);
    setLoading(false);
  };

  const handleDelete = async (id: number | string, name: string) => {
    if (confirm(`Deseja realmente excluir o produto "${name}"?`)) {
      try {
        await ProductService.delete(id);
        // Snappy visual feedback by filtering out deleted product instantly from state
        setProducts(prev => prev.filter(p => p.id !== id));
      } catch (err: any) {
        alert(err.message || "Não foi possível excluir o produto. Verifique se ele está associado a movimentações ou vendas.");
        loadProducts(); // Sync state to be sure
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-[1600px] mx-auto pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-light text-zinc-950 tracking-tight uppercase"><span className="font-bold">Meus</span> Produtos</h1>
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mt-1">Gerenciamento de estoque e controle de preços</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-brand-primary hover:bg-amber-700 text-white px-6 py-3 rounded-xl font-black transition-all flex items-center justify-center gap-2 shadow-md shadow-brand-primary/10 active:scale-95 text-xs uppercase tracking-widest"
        >
          <Plus size={15} strokeWidth={3} />
          <span>Cadastrar Produto</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 max-w-2xl">
        {[
          { label: "Total Produtos Cadastrados", value: products.length, color: "text-zinc-900 border-l-brand-primary" },
          { label: "Itens com Estoque Baixo", value: products.filter(p => p.stockQuantity <= p.minStock).length, color: "text-brand-danger border-l-brand-danger" },
        ].map((stat, i) => (
          <div key={i} className={cn("bg-white border border-border-subtle p-5 rounded-2xl flex flex-col border-l-4 shadow-sm", stat.color)}>
              <p className="text-[9px] text-zinc-405 uppercase font-black tracking-widest mb-2">{stat.label}</p>
              <h3 className="text-2xl font-black tracking-tight">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 flex bg-white border border-border-subtle rounded-xl overflow-hidden focus-within:border-brand-primary transition-all shadow-sm">
          <div className="flex items-center px-4 bg-zinc-50 border-r border-zinc-200 text-[10px] font-mono text-zinc-500 font-bold tracking-widest">BUSCA</div>
          <input 
            type="text" 
            placeholder="NOME OU CÓDIGO DO INSUMO..." 
            className="bg-transparent border-none focus:ring-0 px-4 py-3 w-full text-zinc-800 placeholder-zinc-300 text-xs font-black uppercase tracking-widest outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Products List */}
      <div className="bg-white border border-border-subtle rounded-3xl overflow-hidden shadow-sm">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50">
                <th className="px-6 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest leading-none">Cód</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest leading-none">Produto</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest text-center leading-none">Estoque Atual</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest text-right leading-none">Preço Custo</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest text-right leading-none">Preço Venda</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest text-center leading-none">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-zinc-400 animate-pulse text-[10px] font-bold uppercase tracking-widest">Sincronizando...</td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <p className="text-zinc-600 font-bold uppercase text-[10px] tracking-widest italic">Nenhum produto cadastrado</p>
                  </td>
                </tr>
              ) : filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="px-6 py-5 font-mono text-amber-700 font-bold text-sm tracking-tight text-xs">
                    {p.code}
                  </td>
                  <td className="px-6 py-5">
                    <div>
                      <div className="font-bold text-zinc-900 uppercase tracking-tight text-xs leading-tight">{p.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className={cn(
                      "font-extrabold text-xs",
                      p.stockQuantity <= p.minStock ? "text-brand-danger" : "text-zinc-900"
                    )}>
                      {p.stockQuantity}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right text-zinc-500 font-mono text-[10px] font-semibold">
                    R$ {p.costPrice.toFixed(2)}
                  </td>
                  <td className="px-6 py-5 text-right text-zinc-800 font-mono font-bold text-xs">
                    R$ {p.sellPrice.toFixed(2)}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-center items-center gap-1">
                      <button 
                        onClick={() => setEditingProduct(p)}
                        className="p-2 text-zinc-400 hover:text-zinc-950 transition-all outline-none" title="Editar">
                        <Edit2 size={13} strokeWidth={2.5} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id!, p.name)}
                        className="p-2 text-zinc-400 hover:text-brand-danger transition-all outline-none" title="Excluir">
                        <Trash2 size={13} strokeWidth={2.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-zinc-100">
          {loading ? (
             <div className="p-12 text-center text-zinc-400 animate-pulse text-[9px] font-black uppercase">Carregando catálogo...</div>
          ) : filteredProducts.length === 0 ? (
             <div className="p-12 text-center text-zinc-650 text-[10px] font-black uppercase italic">Sem produtos</div>
          ) : filteredProducts.map(p => (
            <div key={p.id} className="p-5 flex items-center justify-between gap-4">
               <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-zinc-900 font-bold uppercase text-[11px] truncate tracking-tight">{p.name}</h3>
                  </div>
                  <p className="text-zinc-400 font-mono text-[9px] uppercase tracking-tighter">CÓD: {p.code}</p>
                  <p className="text-zinc-950 font-black font-mono text-[11px] mt-2 tracking-tight">R$ {p.sellPrice.toFixed(2)}</p>
               </div>
               <div className="flex flex-col items-end gap-3">
                  <div className={cn(
                    "bg-zinc-50 border px-2.5 py-1 rounded-lg flex items-center gap-2",
                    p.stockQuantity <= p.minStock ? "border-brand-danger/20 text-brand-danger" : "border-zinc-200 text-zinc-500"
                  )}>
                    <span className="text-[7px] font-black uppercase tracking-widest">QTD</span>
                    <span className="text-zinc-900 font-mono font-bold text-xs">{p.stockQuantity}</span>
                  </div>
                  <div className="flex gap-1">
                     <button onClick={() => setEditingProduct(p)} className="p-2 text-zinc-400 hover:text-zinc-950"><Edit2 size={15} /></button>
                     <button onClick={() => handleDelete(p.id!, p.name)} className="p-2 text-zinc-400 hover:text-brand-danger"><Trash2 size={15} /></button>
                  </div>
               </div>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {(isAdding || editingProduct) && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsAdding(false); setEditingProduct(null); }}
              className="absolute inset-0 bg-black/45 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative bg-white border border-zinc-200 w-full max-w-2xl rounded-3xl overflow-hidden shadow-xl"
            >
              <ProductForm 
                products={products}
                initialData={editingProduct || undefined} 
                onClose={() => { setIsAdding(false); setEditingProduct(null); loadProducts(); }} 
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProductForm({ products = [], initialData, onClose }: { products?: Product[], initialData?: Product, onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<Product>>(() => {
    if (initialData) return initialData;
    
    const numbers = products
      .map(p => {
        const parsed = parseInt(p.code, 10);
        return isNaN(parsed) ? 0 : parsed;
      })
      .filter(num => num > 0);
    
    const nextNum = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
    const generated = String(nextNum).padStart(2, '0');
    
    return {
      code: generated,
      type: 'unit',
      costPrice: 0,
      sellPrice: 0,
      stockQuantity: 0,
      minStock: 5
    };
  });
  const [loading, setLoading] = useState(false);

  // Currency formatted string states for friendly localized typing (e.g. 10.50 -> 10,50)
  const [costPriceStr, setCostPriceStr] = useState<string>(() => {
    if (initialData?.costPrice !== undefined) {
      return initialData.costPrice.toFixed(2).replace('.', ',');
    }
    return "0,00";
  });
  
  const [sellPriceStr, setSellPriceStr] = useState<string>(() => {
    if (initialData?.sellPrice !== undefined) {
      return initialData.sellPrice.toFixed(2).replace('.', ',');
    }
    return "0,00";
  });

  const handleCostChange = (val: string) => {
    const sanitized = val.replace(/[^0-9,.]/g, '');
    setCostPriceStr(sanitized);
    const cleanFloatStr = sanitized.replace(',', '.');
    const parsed = parseFloat(cleanFloatStr);
    setFormData(prev => ({ ...prev, costPrice: isNaN(parsed) ? 0 : parsed }));
  };

  const handleCostBlur = () => {
    const cleanFloatString = costPriceStr.replace(',', '.');
    const parsed = parseFloat(cleanFloatString);
    const valid = isNaN(parsed) ? 0 : parsed;
    setCostPriceStr(valid.toFixed(2).replace('.', ','));
    setFormData(prev => ({ ...prev, costPrice: valid }));
  };

  const handleSellChange = (val: string) => {
    const sanitized = val.replace(/[^0-9,.]/g, '');
    setSellPriceStr(sanitized);
    const cleanFloatStr = sanitized.replace(',', '.');
    const parsed = parseFloat(cleanFloatStr);
    setFormData(prev => ({ ...prev, sellPrice: isNaN(parsed) ? 0 : parsed }));
  };

  const handleSellBlur = () => {
    const cleanFloatString = sellPriceStr.replace(',', '.');
    const parsed = parseFloat(cleanFloatString);
    const valid = isNaN(parsed) ? 0 : parsed;
    setSellPriceStr(valid.toFixed(2).replace('.', ','));
    setFormData(prev => ({ ...prev, sellPrice: valid }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code) return;
    
    setLoading(true);
    // Explicitly enforce 'unit' type
    const payload = { ...formData, type: 'unit' as const };
    if (initialData?.id) {
      await ProductService.update(initialData.id, payload);
    } else {
      await ProductService.add(payload as any);
    }
    setLoading(false);
    onClose();
  };

  return (
    <div className="flex flex-col h-full max-h-[90vh]">
      <div className="p-6 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
        <div>
          <h2 className="text-lg font-black text-zinc-900 uppercase tracking-tight">
            {initialData ? 'Editar Produto' : 'Novo Produto'}
          </h2>
          <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest mt-0.5">Configure as propriedades do seu item</p>
        </div>
        <button onClick={onClose} className="text-zinc-450 hover:text-zinc-950 transition-colors">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">Código Único (Gerado Auto)</label>
            <input 
              disabled
              className="bg-zinc-100/70 border border-zinc-200 rounded-xl p-4 text-zinc-500 font-mono text-xs font-bold uppercase cursor-not-allowed select-none"
              value={formData.code || ''}
            />
          </div>
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Nome do Produto</label>
            <input 
              required
              placeholder="Ex: HEINEKEN COPO 350ML..."
              className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-zinc-900 placeholder:text-zinc-300 focus:outline-none focus:border-brand-primary focus:bg-white transition-all text-xs font-bold uppercase"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Preço de Custo (R$)</label>
            <input 
              type="text"
              required
              className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-zinc-900 focus:outline-none focus:border-brand-primary focus:bg-white transition-all text-xs font-bold font-mono"
              value={costPriceStr}
              onChange={(e) => handleCostChange(e.target.value)}
              onBlur={handleCostBlur}
              onFocus={(e) => e.target.select()}
            />
          </div>
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-brand-primary tracking-widest ml-1">Preço de Venda (R$)</label>
            <input 
              type="text"
              required
              className="bg-zinc-50 border border-brand-primary/20 rounded-xl p-4 text-zinc-900 focus:outline-none focus:border-brand-primary focus:bg-white transition-all text-sm font-black font-mono shadow-sm"
              value={sellPriceStr}
              onChange={(e) => handleSellChange(e.target.value)}
              onBlur={handleSellBlur}
              onFocus={(e) => e.target.select()}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Estoque Inicial (Saldo)</label>
            <input 
              type="number"
              required
              className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-zinc-900 focus:outline-none focus:border-brand-primary focus:bg-white transition-all text-xs font-bold font-mono"
              value={formData.stockQuantity ?? 0}
              onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) })}
              onFocus={(e) => e.target.select()}
            />
          </div>
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Estoque Mínimo (Alerta)</label>
            <input 
              type="number"
              required
              className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-zinc-900 focus:outline-none focus:border-brand-primary focus:bg-white transition-all text-xs font-bold font-mono"
              value={formData.minStock ?? 5}
              onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) })}
              onFocus={(e) => e.target.select()}
            />
          </div>
        </div>
      </form>

      <div className="p-6 border-t border-zinc-200 bg-zinc-50 flex gap-4">
        <button 
          onClick={onClose}
          type="button"
          className="flex-1 px-5 py-3.5 border border-zinc-300 rounded-xl text-zinc-650 font-bold uppercase tracking-widest hover:bg-zinc-100 transition-all text-[9px]"
        >
          Cancelar
        </button>
        <button 
          onClick={handleSubmit}
          disabled={loading}
          className="flex-1 bg-brand-primary hover:bg-amber-700 disabled:opacity-30 text-white px-5 py-3.5 rounded-xl font-black uppercase tracking-widest transition-all shadow-md shadow-brand-primary/10 text-[9px]"
        >
          {loading ? 'Salvando...' : 'Finalizar Cadastro'}
        </button>
      </div>
    </div>
  );
}


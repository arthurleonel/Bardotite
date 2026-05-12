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
      await ProductService.delete(id);
      loadProducts();
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-white tracking-tight uppercase"><span className="font-bold">Meus</span> Produtos</h1>
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">Gerenciamento de unidades e doses</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-brand-primary hover:bg-amber-400 text-black px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 active:scale-95 text-xs uppercase tracking-widest"
        >
          <Plus size={16} />
          <span>Cadastrar Produto</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Produtos", value: products.length, color: "text-white" },
          { label: "Estoque Baixo", value: products.filter(p => p.stockQuantity <= p.minStock && p.type === 'unit').length, color: "text-brand-danger" },
          { label: "Doses/Bebidas", value: products.filter(p => p.type === 'dose').length, color: "text-white" },
        ].map((stat, i) => (
          <div key={i} className="bg-bg-panel border border-border-subtle p-5 rounded-2xl flex flex-col">
              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-2">{stat.label}</p>
              <h3 className={cn("text-2xl font-light tracking-tight", stat.color)}>{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 flex bg-bg-panel border border-border-subtle rounded-xl overflow-hidden focus-within:border-brand-primary/50 transition-colors">
          <div className="flex items-center px-4 bg-zinc-800 text-[10px] font-mono text-brand-primary font-bold tracking-widest">BUSCA</div>
          <input 
            type="text" 
            placeholder="NOME OU CÓDIGO MANUAL..." 
            className="bg-transparent border-none focus:ring-0 px-4 py-3 w-full text-white placeholder-zinc-700 text-xs font-bold uppercase tracking-widest"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="bg-bg-panel border border-border-subtle text-zinc-500 px-6 py-3 rounded-xl hover:bg-zinc-800 transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
          <Filter size={14} />
          <span>Filtros</span>
        </button>
      </div>

      {/* Products List */}
      <div className="bg-bg-panel border border-border-subtle rounded-3xl overflow-hidden shadow-2xl">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle bg-zinc-800/10">
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none">Cód</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none">Produto / Tipo</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center leading-none">Saldo</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right leading-none">Custo</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right leading-none">Venda</th>
                <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center leading-none">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-zinc-600 animate-pulse text-[10px] font-bold uppercase tracking-widest">Sincronizando...</td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <p className="text-zinc-600 font-bold uppercase text-[10px] tracking-widest italic">Nenhum produto cadastrado</p>
                  </td>
                </tr>
              ) : filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-800/20 transition-colors group">
                  <td className="px-6 py-5 font-mono text-brand-primary font-bold text-sm tracking-tight text-xs">
                    {p.code}
                  </td>
                  <td className="px-6 py-5">
                    <div>
                      <div className="font-bold text-white uppercase tracking-tight text-xs leading-tight">{p.name}</div>
                      <div className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest mt-1">
                        {p.type === 'unit' ? 'Unidade' : 'Dose'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className={cn(
                      "font-bold text-xs",
                      p.type === 'unit' && p.stockQuantity <= p.minStock ? "text-brand-danger" : "text-white"
                    )}>
                      {p.type === 'unit' ? p.stockQuantity : '—'}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right text-zinc-700 font-mono text-[10px]">
                    R$ {p.costPrice.toFixed(2)}
                  </td>
                  <td className="px-6 py-5 text-right text-white font-mono font-bold text-xs">
                    R$ {p.sellPrice.toFixed(2)}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-center items-center gap-1">
                      <button 
                        onClick={() => setEditingProduct(p)}
                        className="p-2 text-zinc-700 hover:text-white transition-all outline-none" title="Editar">
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id!, p.name)}
                        className="p-2 text-zinc-700 hover:text-brand-danger transition-all outline-none" title="Excluir">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-zinc-800/50">
          {loading ? (
             <div className="p-12 text-center text-zinc-600 animate-pulse text-[9px] font-black uppercase">Carregando catálogo...</div>
          ) : filteredProducts.length === 0 ? (
             <div className="p-12 text-center text-zinc-800 text-[10px] font-black uppercase italic">Sem produtos</div>
          ) : filteredProducts.map(p => (
            <div key={p.id} className="p-5 flex items-center justify-between gap-4">
               <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-white font-bold uppercase text-[11px] truncate tracking-tight">{p.name}</h3>
                    <span className={cn(
                      "text-[7px] font-black uppercase px-1 rounded border",
                      p.type === 'unit' ? "text-zinc-500 border-zinc-800" : "text-brand-primary border-brand-primary/20"
                    )}>
                      {p.type === 'unit' ? 'UN' : 'DS'}
                    </span>
                  </div>
                  <p className="text-zinc-600 font-mono text-[9px] uppercase tracking-tighter">CÓD: {p.code}</p>
                  <p className="text-white font-bold font-mono text-[11px] mt-2 tracking-tight">R$ {p.sellPrice.toFixed(2)}</p>
               </div>
               <div className="flex flex-col items-end gap-3">
                  <div className={cn(
                    "bg-zinc-900 border px-2.5 py-1 rounded-lg flex items-center gap-2",
                    p.type === 'unit' && p.stockQuantity <= p.minStock ? "border-brand-danger/30 text-brand-danger" : "border-zinc-800 text-zinc-500"
                  )}>
                    <span className="text-[7px] font-black uppercase tracking-widest">QTD</span>
                    <span className="text-white font-mono font-bold text-xs">{p.type === 'unit' ? p.stockQuantity : '—'}</span>
                  </div>
                  <div className="flex gap-1">
                     <button onClick={() => setEditingProduct(p)} className="p-2 text-zinc-700 hover:text-white"><Edit2 size={16} /></button>
                     <button onClick={() => handleDelete(p.id!, p.name)} className="p-2 text-zinc-700 hover:text-brand-danger"><Trash2 size={16} /></button>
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
              className="absolute inset-0 bg-black/60 backdrop-blur-sm shadow-inner"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#16191F] border border-slate-800 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
            >
              <ProductForm 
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

function ProductForm({ initialData, onClose }: { initialData?: Product, onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<Product>>(initialData || {
    type: 'unit',
    costPrice: 0,
    sellPrice: 0,
    stockQuantity: 0,
    minStock: 5
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code) return;
    
    setLoading(true);
    if (initialData?.id) {
      await ProductService.update(initialData.id, formData);
    } else {
      await ProductService.add(formData as any);
    }
    setLoading(false);
    onClose();
  };

  return (
    <div className="flex flex-col h-full max-h-[90vh]">
      <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-800/20">
        <div>
          <h2 className="text-xl font-bold text-white uppercase tracking-tight">
            {initialData ? 'Editar Produto' : 'Novo Produto'}
          </h2>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Configure as propriedades do item</p>
        </div>
        <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8">
        {/* Type Selection */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Tipo de Mercadoria</label>
          <div className="grid grid-cols-2 gap-3">
            {(['unit', 'dose'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFormData({ ...formData, type: t })}
                className={cn(
                  "p-5 rounded-2xl border transition-all flex flex-col items-center gap-2",
                  formData.type === t 
                    ? "border-brand-primary bg-brand-primary/5 text-brand-primary" 
                    : "border-border-subtle bg-bg-panel text-zinc-500 hover:border-zinc-700"
                )}
              >
                {t === 'unit' ? <Package size={24} /> : <Beer size={24} />}
                <span className="text-[10px] font-black uppercase tracking-widest">{t === 'unit' ? 'Unidade' : 'Dose'}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Código Único</label>
            <input 
              required
              placeholder="Ex: CER-01"
              className="bg-bg-panel border border-border-subtle rounded-xl p-4 text-white placeholder:text-zinc-800 focus:outline-none focus:border-brand-primary transition-colors text-sm font-bold uppercase"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            />
          </div>
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Nome Completo</label>
            <input 
              required
              placeholder="Ex: Heineken LN ou Dose Jack Daniels"
              className="bg-bg-panel border border-border-subtle rounded-xl p-4 text-white placeholder:text-zinc-800 focus:outline-none focus:border-brand-primary transition-colors text-sm font-bold"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Preço de Custo (R$)</label>
            <input 
              type="number"
              step="0.01"
              required
              className="bg-bg-panel border border-border-subtle rounded-xl p-4 text-white focus:outline-none focus:border-brand-primary transition-colors text-sm font-bold"
              value={formData.costPrice || 0}
              onChange={(e) => setFormData({ ...formData, costPrice: parseFloat(e.target.value) })}
            />
          </div>
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-brand-primary tracking-widest ml-1">Preço de Venda (R$)</label>
            <input 
              type="number"
              step="0.01"
              required
              className="bg-bg-panel border border-brand-primary/20 rounded-xl p-4 text-brand-primary focus:outline-none focus:border-brand-primary transition-colors text-lg font-black"
              value={formData.sellPrice || 0}
              onChange={(e) => setFormData({ ...formData, sellPrice: parseFloat(e.target.value) })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Estoque Inicial</label>
            <input 
              type="number"
              required
              disabled={formData.type === 'dose'}
              placeholder={formData.type === 'dose' ? 'N/A para doses' : ''}
              className={cn(
                "bg-bg-panel border rounded-xl p-4 text-white focus:outline-none focus:border-brand-primary transition-colors text-sm font-bold",
                formData.type === 'dose' ? "border-zinc-800 opacity-30 cursor-not-allowed" : "border-border-subtle"
              )}
              value={formData.stockQuantity ?? 0}
              onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) })}
            />
          </div>
          {formData.type === 'unit' && (
            <div className="space-y-2 flex flex-col">
              <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Estoque Mínimo (Alerta)</label>
              <input 
                type="number"
                required
                className="bg-bg-panel border border-border-subtle rounded-xl p-4 text-white focus:outline-none focus:border-brand-primary transition-colors text-sm font-bold"
                value={formData.minStock ?? 5}
                onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) })}
              />
            </div>
          )}
        </div>
      </form>

      <div className="p-8 border-t border-zinc-800 bg-zinc-900/50 flex gap-4">
        <button 
          onClick={onClose}
          type="button"
          className="flex-1 px-6 py-4 border border-border-subtle rounded-2xl text-zinc-500 font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all text-[10px]"
        >
          Cancelar
        </button>
        <button 
          onClick={handleSubmit}
          disabled={loading}
          className="flex-1 bg-brand-primary hover:bg-amber-400 disabled:opacity-30 text-black px-6 py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl shadow-brand-primary/10"
        >
          {loading ? 'Salvando...' : 'Finalizar Cadastro'}
        </button>
      </div>
    </div>
  );
}


import { useState, useEffect } from "react";
import { 
  Download, 
  Search, 
  Calendar, 
  TrendingUp, 
  History,
  ArrowUpRight,
  ArrowDownLeft
} from "lucide-react";
import { Sale, SaleService, InventoryLog, InventoryService } from "../lib/services";
import { cn } from "../lib/utils";

export default function Reports() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("7");

  useEffect(() => {
    loadData();
  }, [timeRange]);

  const loadData = async () => {
    setLoading(true);
    const [salesData, logsData] = await Promise.all([
      SaleService.getRecent(parseInt(timeRange)),
      InventoryService.getLogs(200) // Increased limit for reports
    ]);
    setSales(salesData);
    setLogs(logsData);
    setLoading(false);
  };

  const filteredLogs = logs.filter(log => {
    // Search filter
    const term = searchTerm.toLowerCase();
    const matchesSearch = !term || log.productName.toLowerCase().includes(term) || log.reason.toLowerCase().includes(term);
    
    // Time range filter
    if (!matchesSearch) return false;
    
    if (log.createdAt?.toDate) {
      const logDate = log.createdAt.toDate();
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - parseInt(timeRange));
      return logDate >= cutoff;
    }
    return true; // Keep recent if no date (shouldn't happen)
  });

  // Calculate metrics from the filtered range of logs
  const totalRevenue = filteredLogs.reduce((acc, log) => {
    // Both 'exit' (new sale type) and 'sale' (Legacy) count as revenue
    return acc + (log.type === 'exit' || log.type === 'sale' ? (log.totalValue || 0) : 0);
  }, 0);

  const totalInvestment = filteredLogs.reduce((acc, log) => {
    // 'entry' type is stock acquisition (stored as negative value)
    return acc + (log.type === 'entry' ? Math.abs(log.totalValue || 0) : 0);
  }, 0);

  const netProfit = filteredLogs.reduce((acc, log) => {
    return acc + (log.totalProfit || 0);
  }, 0);

  const cashBalance = totalRevenue - totalInvestment;

  const margin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 max-w-[1600px] mx-auto pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-light text-white tracking-tight uppercase">Relatórios e <span className="font-bold">Finanças</span></h1>
          <p className="text-zinc-500 font-bold uppercase text-[9px] md:text-[10px] tracking-widest mt-1">Análise de movimentações e resultados</p>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 md:flex-none">
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="w-full bg-bg-panel border border-border-subtle text-zinc-500 pl-4 pr-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest focus:outline-none focus:border-brand-primary appearance-none hover:border-zinc-700 transition-colors"
            >
              <option value="7">7 dias</option>
              <option value="15">15 dias</option>
              <option value="30">30 dias</option>
              <option value="90">90 dias</option>
            </select>
            <Calendar size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-700" />
          </div>
          <button className="bg-bg-panel border border-border-subtle text-zinc-500 p-3 rounded-xl hover:bg-zinc-800 transition-colors hidden sm:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <Download size={14} />
            <span>Exportar</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        {[
          { label: "Receita Bruta", value: `R$ ${totalRevenue.toFixed(2)}`, color: "text-white" },
          { label: "Investimento", value: `R$ ${totalInvestment.toFixed(2)}`, color: "text-amber-500" },
          { label: "Lucro Líquido", value: `R$ ${netProfit.toFixed(2)}`, color: netProfit >= 0 ? "text-brand-accent" : "text-brand-danger" },
          { label: "Saldo em Caixa", value: `R$ ${cashBalance.toFixed(2)}`, color: cashBalance >= 0 ? "text-brand-primary" : "text-brand-danger" },
          { label: "Margem Média", value: `${margin.toFixed(1)}%`, color: "text-white" },
        ].map((metric, i) => (
          <div key={i} className="bg-bg-panel border border-border-subtle p-6 rounded-3xl shadow-lg border-l-4 border-l-transparent hover:border-l-brand-primary transition-all">
            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-3">{metric.label}</p>
            <div className="flex items-baseline gap-2">
              <h3 className={cn("text-2xl font-light tracking-tighter leading-none", metric.color)}>{metric.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* History Section */}
      <div className="bg-bg-panel border border-border-subtle rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-border-subtle bg-zinc-800/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <History size={16} className="text-brand-primary" />
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">Histórico de Transações</h2>
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700" />
            <input 
              placeholder="BUSCAR PRODUTO..." 
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-[10px] font-black uppercase text-white placeholder:text-zinc-800"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle bg-zinc-800/5">
                <th className="px-8 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Data / Hora</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Item</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center">Tipo</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Qtd</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Vlr. Total</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Lucro Bto.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/30">
              {loading ? (
                <tr><td colSpan={6} className="px-8 py-16 text-center text-zinc-700 uppercase text-[10px] font-black animate-pulse">Sincronizando...</td></tr>
              ) : filteredLogs.length === 0 ? (
                <tr><td colSpan={6} className="px-8 py-16 text-center text-zinc-800 uppercase text-[10px] font-black italic">Sem movimentações</td></tr>
              ) : filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-800/20 transition-all">
                  <td className="px-8 py-4">
                    <div className="text-zinc-500 font-mono text-[10px] uppercase font-bold leading-none mb-1">
                      {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleDateString('pt-BR') : 'Hoje'}
                    </div>
                    <div className="text-zinc-700 text-[9px] font-black uppercase leading-none">
                      {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <div className="font-bold text-white uppercase text-xs tracking-tight">{log.productName}</div>
                    <div className="text-[9px] text-zinc-700 font-bold uppercase mt-0.5 truncate max-w-[150px]">{log.reason}</div>
                  </td>
                  <td className="px-8 py-4 text-center">
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                      log.type === 'entry' ? "text-brand-accent bg-brand-accent/5 border border-brand-accent/20" : 
                      log.type === 'exit' ? "text-zinc-400 bg-zinc-800 border border-zinc-700" :
                      log.type === 'sale' ? "text-brand-primary bg-brand-primary/5 border border-brand-primary/20" : "text-blue-400 bg-blue-500/5 border border-blue-500/20"
                    )}>
                      {log.type === 'entry' ? 'Entrada' : 
                       log.type === 'exit' ? 'Saída' : 
                       log.type === 'sale' ? 'Venda' : 'Ajuste'}
                    </div>
                  </td>
                  <td className={cn(
                    "px-8 py-4 text-right font-mono font-bold text-xs",
                    log.type === 'entry' ? "text-brand-accent" : "text-white"
                  )}>
                    {log.type === 'entry' ? '+' : '-'}{log.quantity}
                  </td>
                  <td className={cn(
                    "px-8 py-4 text-right font-mono font-bold text-xs",
                    (log.totalValue || 0) > 0 ? "text-brand-accent" : 
                    (log.totalValue || 0) < 0 ? "text-brand-danger" : "text-white"
                  )}>
                    R$ {(log.totalValue || 0).toFixed(2)}
                  </td>
                  <td className={cn(
                    "px-8 py-4 text-right font-mono font-bold text-xs",
                    (log.totalProfit || 0) > 0 ? "text-brand-accent" : 
                    (log.totalProfit || 0) < 0 ? "text-brand-danger" : "text-zinc-700"
                  )}>
                    {(log.totalProfit || 0) !== 0 ? `${(log.totalProfit || 0) > 0 ? '+' : ''}R$ ${(log.totalProfit || 0).toFixed(2)}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile List View */}
        <div className="md:hidden divide-y divide-zinc-800/30">
          {loading ? (
             <div className="p-12 text-center text-zinc-700 uppercase text-[9px] font-black animate-pulse">Buscando...</div>
          ) : filteredLogs.length === 0 ? (
             <div className="p-12 text-center text-zinc-800 uppercase text-[9px] font-black">Vazio</div>
          ) : filteredLogs.map(log => (
            <div key={log.id} className="p-5 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1 flex items-center gap-2">
                  <span>{log.createdAt?.toDate ? log.createdAt.toDate().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'Recente'}</span>
                  <span className={cn(
                    "px-1.5 py-0.5 rounded-sm border text-[7px]",
                    log.type === 'entry' ? "border-brand-accent/20 text-brand-accent" :
                    log.type === 'sale' ? "border-brand-primary/20 text-brand-primary" : "border-zinc-800 text-zinc-500"
                  )}>
                    {log.type.toUpperCase()}
                  </span>
                </div>
                <h3 className="text-[11px] font-bold text-white uppercase truncate tracking-tight">{log.productName}</h3>
                <p className="text-[9px] text-zinc-700 uppercase font-black mt-1 truncate">{log.reason || 'S/ observação'}</p>
                <div className="mt-3 flex items-center gap-3">
                   <div className="flex flex-col">
                      <span className="text-[7px] font-black text-zinc-600 uppercase">Valor</span>
                      <span className={cn(
                        "text-[10px] font-mono font-bold",
                        (log.totalValue || 0) > 0 ? "text-brand-accent" : 
                        (log.totalValue || 0) < 0 ? "text-brand-danger" : "text-white"
                      )}>R$ {(log.totalValue || 0).toFixed(2)}</span>
                   </div>
                   <div className="flex flex-col border-l border-zinc-800 pl-3">
                      <span className="text-[7px] font-black text-zinc-600 uppercase">Lucro</span>
                      <span className={cn(
                        "text-[10px] font-mono font-bold",
                        (log.totalProfit || 0) > 0 ? "text-brand-accent" : 
                        (log.totalProfit || 0) < 0 ? "text-brand-danger" : "text-zinc-700"
                      )}>
                        {log.totalProfit !== 0 ? `R$ ${(log.totalProfit || 0).toFixed(2)}` : '—'}
                      </span>
                   </div>
                </div>
              </div>
              <div className="text-right">
                <div className={cn(
                  "p-2 rounded-xl flex flex-col items-center justify-center min-w-[44px]",
                  log.type === 'entry' ? "bg-brand-accent/10" : "bg-zinc-900"
                )}>
                  <span className={cn(
                    "text-xs font-mono font-bold",
                    log.type === 'entry' ? "text-brand-accent" : "text-white"
                  )}>
                    {log.type === 'entry' ? '+' : '-'}{log.quantity}
                  </span>
                  <span className="text-[6px] font-black text-zinc-500 uppercase mt-0.5">UNID</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

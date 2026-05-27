import { useState, useEffect } from "react";
import { 
  Download, 
  Search, 
  Calendar, 
  History,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft
} from "lucide-react";
import { Sale, SaleService, InventoryLog, InventoryService } from "../lib/services";
import { cn } from "../lib/utils";

export default function Reports() {
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("month");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const logsData = await InventoryService.getLogs(1000); // Fetch high volume for complete client-side filtering
      setLogs(logsData);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const filteredLogs = logs.filter(log => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = !term || log.productName.toLowerCase().includes(term) || (log.reason && log.reason.toLowerCase().includes(term));
    if (!matchesSearch) return false;

    if (log.createdAt?.toDate) {
      const logDate = log.createdAt.toDate();
      const now = new Date();
      
      if (timeRange === "today") {
        return logDate.toDateString() === now.toDateString();
      }
      if (timeRange === "week") {
        const cutoff = new Date();
        cutoff.setDate(now.getDate() - 7);
        return logDate >= cutoff;
      }
      if (timeRange === "month") {
        return logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear();
      }
      if (timeRange === "year") {
        return logDate.getFullYear() === now.getFullYear();
      }
      if (timeRange === "all") {
        return true;
      }
    }
    return true;
  });

  // Calculate simplified exact metrics
  const totalExpenses = filteredLogs.reduce((acc, log) => {
    return acc + (log.type === 'entry' ? Math.abs(log.totalValue || 0) : 0);
  }, 0);

  const totalProfit = filteredLogs.reduce((acc, log) => {
    return acc + (log.type === 'exit' || log.type === 'sale' ? (log.totalProfit || 0) : 0);
  }, 0);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-[1600px] mx-auto pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-light text-zinc-950 tracking-tight uppercase">Relatório <span className="font-bold">Financeiro</span></h1>
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mt-1">Acompanhamento simples de despesas e lucros</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="w-full md:w-56 bg-white border border-border-subtle text-zinc-700 pl-4 pr-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest focus:outline-none focus:border-brand-primary appearance-none hover:border-zinc-350 transition-colors shadow-sm"
            >
              <option value="today">Hoje (Dia)</option>
              <option value="week">Últimos 7 dias</option>
              <option value="month">Este Mês</option>
              <option value="year">Este Ano</option>
              <option value="all">Todo o Período</option>
            </select>
            <Calendar size={13} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400" />
          </div>
        </div>
      </div>

      {/* Simplified Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 max-w-4xl">
        <div className="bg-white border border-border-subtle p-6 rounded-2xl flex flex-col border-l-4 border-l-brand-danger shadow-sm">
          <p className="text-zinc-405 text-[9px] font-black uppercase tracking-widest mb-2">Despesas (Entradas / Compras)</p>
          <h3 className="text-2xl font-black tracking-tight text-brand-danger font-mono">
            R$ {totalExpenses.toFixed(2)}
          </h3>
          <p className="text-[9px] text-zinc-400 mt-2 font-semibold uppercase leading-none">Custo total dos produtos adquiridos para o estoque</p>
        </div>

        <div className="bg-white border border-border-subtle p-6 rounded-2xl flex flex-col border-l-4 border-l-brand-accent shadow-sm">
          <p className="text-zinc-405 text-[9px] font-black uppercase tracking-widest mb-2">Lucro Líquido Realizado (Saídas)</p>
          <h3 className="text-2xl font-black tracking-tight text-brand-accent font-mono">
            R$ {totalProfit.toFixed(2)}
          </h3>
          <p className="text-[9px] text-zinc-400 mt-2 font-semibold uppercase leading-none">Diferença de venda e custo de itens retirados</p>
        </div>
      </div>

      {/* History Section */}
      <div className="bg-white border border-border-subtle rounded-3xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-zinc-150 bg-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <History size={16} className="text-brand-primary" />
            <h2 className="text-md font-extrabold text-zinc-800 uppercase tracking-tight">Histórico de Transações</h2>
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-405" />
            <input 
              placeholder="PESQUISAR PRODUTO..." 
              className="w-full bg-white border border-zinc-200 rounded-xl py-2.5 pl-10 pr-4 text-[10px] font-black uppercase text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-brand-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50">
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest">Data / Hora</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest">Item</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest text-center">Tipo</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest text-right">Qtd</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest text-right">Preço de Custo</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest text-right">Lucro Bto.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr><td colSpan={6} className="px-8 py-16 text-center text-zinc-400 uppercase text-[10px] font-black animate-pulse">Sincronizando...</td></tr>
              ) : filteredLogs.length === 0 ? (
                <tr><td colSpan={6} className="px-8 py-16 text-center text-zinc-400 uppercase text-[10px] font-black italic">Sem transações no período</td></tr>
              ) : filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-50/40 transition-all">
                  <td className="px-8 py-4">
                    <div className="text-zinc-800 font-mono text-[10px] uppercase font-bold leading-none mb-1">
                      {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleDateString('pt-BR') : 'Hoje'}
                    </div>
                    <div className="text-zinc-450 text-[9px] font-black uppercase leading-none">
                      {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <div className="font-bold text-zinc-900 uppercase text-xs tracking-tight">{log.productName}</div>
                    <div className="text-[9px] text-zinc-400 font-extrabold uppercase mt-0.5 truncate max-w-[200px]">{log.reason}</div>
                  </td>
                  <td className="px-8 py-4 text-center">
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                      log.type === 'entry' ? "text-brand-danger bg-rose-50 border border-brand-danger/20" : "text-brand-accent bg-emerald-50 border border-brand-accent/20"
                    )}>
                      {log.type === 'entry' ? 'Entrada (Compra)' : 'Saída (Venda)'}
                    </div>
                  </td>
                  <td className="px-8 py-4 text-right font-mono font-bold text-xs text-zinc-800">
                    {log.type === 'entry' ? '+' : '-'}{log.quantity}
                  </td>
                  <td className="px-8 py-4 text-right font-mono text-[10px] text-zinc-500 font-semibold">
                    R$ {(log.costPrice || 0).toFixed(2)}
                  </td>
                  <td className={cn(
                    "px-8 py-4 text-right font-mono font-bold text-xs",
                    log.type === 'entry' ? "text-zinc-400" : "text-brand-accent"
                  )}>
                    {log.type === 'entry' ? '—' : `R$ ${(log.totalProfit || 0).toFixed(2)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile List View */}
        <div className="md:hidden divide-y divide-zinc-100">
          {loading ? (
             <div className="p-12 text-center text-zinc-400 uppercase text-[9px] font-black animate-pulse">Sincronizando...</div>
          ) : filteredLogs.length === 0 ? (
             <div className="p-12 text-center text-zinc-400 uppercase text-[9px] font-black">Vazio</div>
          ) : filteredLogs.map(log => (
            <div key={log.id} className="p-5 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                  <span>{log.createdAt?.toDate ? log.createdAt.toDate().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'Recente'}</span>
                  <span className={cn(
                    "px-1.5 py-0.5 rounded-sm border text-[6.5px]",
                    log.type === 'entry' ? "border-brand-danger/25 text-brand-danger bg-rose-50/40" : "border-brand-accent/25 text-brand-accent bg-emerald-50/40"
                  )}>
                    {log.type === 'entry' ? 'COMPRA' : 'VENDA'}
                  </span>
                </div>
                <h3 className="text-[11px] font-bold text-zinc-900 uppercase truncate tracking-tight">{log.productName}</h3>
                <p className="text-[9px] text-zinc-450 uppercase font-bold mt-1 truncate">{log.reason || 'S/ observação'}</p>
                <div className="mt-3 flex items-center gap-3">
                   <div className="flex flex-col">
                      <span className="text-[7px] font-black text-zinc-400 uppercase leading-none">Preço Unitário</span>
                      <span className="text-[10px] font-mono font-bold text-zinc-650 mt-1">R$ {(log.costPrice || 0).toFixed(2)}</span>
                   </div>
                   <div className="flex flex-col border-l border-zinc-200 pl-3">
                      <span className="text-[7px] font-black text-zinc-400 uppercase leading-none">Lucro Bruto</span>
                      <span className={cn(
                        "text-[10px] font-mono font-bold mt-1",
                        log.type === 'entry' ? "text-zinc-400" : "text-brand-accent"
                      )}>
                        {log.type === 'entry' ? '—' : `R$ ${(log.totalProfit || 0).toFixed(2)}`}
                      </span>
                   </div>
                </div>
              </div>
              <div className="text-right">
                <div className={cn(
                  "p-2.5 rounded-xl flex flex-col items-center justify-center min-w-[44px]",
                  log.type === 'entry' ? "bg-rose-50" : "bg-emerald-50"
                )}>
                  <span className={cn(
                    "text-xs font-mono font-black",
                    log.type === 'entry' ? "text-brand-danger" : "text-brand-accent"
                  )}>
                    {log.type === 'entry' ? '+' : '-'}{log.quantity}
                  </span>
                  <span className="text-[6px] font-black text-zinc-400 uppercase mt-0.5">UNID</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { 
  Search, 
  Calendar, 
  History,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { InventoryLog, InventoryService } from "../lib/services";
import { cn } from "../lib/utils";

export default function Reports() {
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("month");
  
  // Custom date range state
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Accordion state to collapse/expand transactions to make it clean visually
  const [expandedLogs, setExpandedLogs] = useState<Record<number, boolean>>({});

  useEffect(() => {
    loadData();
    
    // Set default custom dates (current month)
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const formatDate = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    setStartDate(formatDate(firstDay));
    setEndDate(formatDate(lastDay));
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

  const toggleLog = (id: number) => {
    setExpandedLogs(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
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
        // Current month
        return logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear();
      }
      if (timeRange === "year") {
        return logDate.getFullYear() === now.getFullYear();
      }
      if (timeRange === "custom") {
        if (startDate) {
          const start = new Date(startDate + "T00:00:00");
          if (logDate < start) return false;
        }
        if (endDate) {
          const end = new Date(endDate + "T23:59:59");
          if (logDate > end) return false;
        }
        return true;
      }
      if (timeRange === "all") {
        return true;
      }
    }
    return true;
  });

  // Calculate simplified exact metrics reflecting the selected time/filters
  const totalExpenses = filteredLogs.reduce((acc, log) => {
    if (log.type === 'entry') {
      const val = log.totalValue !== undefined && log.totalValue !== null && log.totalValue !== 0
        ? Math.abs(log.totalValue) 
        : (log.costPrice * log.quantity);
      return acc + val;
    }
    return acc;
  }, 0);

  const totalProfit = filteredLogs.reduce((acc, log) => {
    if (log.type === 'exit' || log.type === 'sale') {
      const val = log.totalProfit !== undefined && log.totalProfit !== null && log.totalProfit !== 0
        ? log.totalProfit 
        : ((log.sellPrice - log.costPrice) * log.quantity);
      return acc + val;
    }
    return acc;
  }, 0);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-[1600px] mx-auto pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-light text-zinc-950 tracking-tight uppercase">Relatório <span className="font-bold">Financeiro</span></h1>
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mt-1">Acompanhamento de despesas, receitas e rentabilidade</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <select 
              value={timeRange}
              onChange={(e) => {
                setTimeRange(e.target.value);
                setExpandedLogs({}); // Reset accordions on period change
              }}
              className="w-full sm:w-64 bg-white border border-border-subtle text-zinc-700 pl-4 pr-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest focus:outline-none focus:border-brand-primary appearance-none hover:border-zinc-350 transition-colors shadow-sm cursor-pointer"
            >
              <option value="month">Este Mês</option>
              <option value="today">Hoje</option>
              <option value="week">Últimos 7 dias</option>
              <option value="year">Este Ano</option>
              <option value="custom">Filtrar por Período (Calendário)</option>
              <option value="all">Todo o Período</option>
            </select>
            <Calendar size={13} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400" />
          </div>

          {timeRange === "custom" && (
            <div className="flex items-center gap-2 animate-fade-in">
              <div className="flex items-center gap-1.5 bg-white border border-border-subtle rounded-xl px-3 py-1.5 shadow-sm">
                <span className="text-[8px] font-black uppercase text-zinc-400">De</span>
                <input 
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-transparent border-none text-[10px] font-bold text-zinc-800 outline-none p-1 focus:ring-0 uppercase cursor-pointer"
                />
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-border-subtle rounded-xl px-3 py-1.5 shadow-sm">
                <span className="text-[8px] font-black uppercase text-zinc-400">Até</span>
                <input 
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-transparent border-none text-[10px] font-bold text-zinc-800 outline-none p-1 focus:ring-0 uppercase cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Simplified Financial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-white border border-border-subtle p-6 rounded-2xl flex flex-col border-l-4 border-l-brand-danger shadow-sm">
          <p className="text-zinc-400 text-[9px] font-black uppercase tracking-widest mb-1">Despesas no Período</p>
          <h3 className="text-2xl font-black tracking-tight text-brand-danger font-mono">
            R$ {totalExpenses.toFixed(2)}
          </h3>
          <p className="text-[9px] text-zinc-450 mt-2 font-bold uppercase leading-none">Custo total das aquisições e compras do estoque</p>
        </div>

        <div className="bg-white border border-border-subtle p-6 rounded-2xl flex flex-col border-l-4 border-l-brand-accent shadow-sm">
          <p className="text-zinc-400 text-[9px] font-black uppercase tracking-widest mb-1">Lucro Líquido Realizado</p>
          <h3 className="text-2xl font-black tracking-tight text-brand-accent font-mono">
            R$ {totalProfit.toFixed(2)}
          </h3>
          <p className="text-[9px] text-zinc-450 mt-2 font-bold uppercase leading-none">Margem bruta deduzida do custo original das saídas</p>
        </div>
      </div>

      {/* History Section */}
      <div className="bg-white border border-border-subtle rounded-3xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-zinc-150 bg-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <History size={16} className="text-brand-primary" />
            <h2 className="text-md font-extrabold text-zinc-800 uppercase tracking-tight">Histórico de Transações do Período</h2>
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input 
              placeholder="PESQUISAR PRODUTO OU MOTIVO..." 
              className="w-full bg-white border border-zinc-200 rounded-xl py-2.5 pl-10 pr-4 text-[10px] font-black uppercase text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-brand-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Desktop Table - Double collapsible cascades */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50">
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest">Data / Hora</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest">Item</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest text-center">Tipo</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest text-right">Qtd</th>
                <th className="px-8 py-4 text-[10px] font-black text-zinc-650 uppercase tracking-widest text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr><td colSpan={5} className="px-8 py-16 text-center text-zinc-400 uppercase text-[10px] font-black animate-pulse">Sincronizando...</td></tr>
              ) : filteredLogs.length === 0 ? (
                <tr><td colSpan={5} className="px-8 py-16 text-center text-zinc-400 uppercase text-[10px] font-black italic">Sem transações no período</td></tr>
              ) : filteredLogs.map((log) => {
                const isExpanded = !!expandedLogs[log.id || 0];
                return (
                  <optgroup key={log.id} label="log-group" className="contents">
                    <tr 
                      onClick={() => toggleLog(log.id || 0)} 
                      className="hover:bg-zinc-50/70 transition-all cursor-pointer border-b border-zinc-100"
                    >
                      <td className="px-8 py-4">
                        <div className="text-zinc-800 font-mono text-[10px] uppercase font-bold leading-none mb-1">
                          {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleDateString('pt-BR') : 'Hoje'}
                        </div>
                        <div className="text-zinc-450 text-[9px] font-black uppercase leading-none">
                          {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
                        </div>
                      </td>
                      <td className="px-8 py-4">
                        <div className="font-extrabold text-zinc-900 uppercase text-xs tracking-tight">{log.productName}</div>
                        <div className="text-[9px] text-zinc-400 font-bold uppercase mt-0.5 truncate max-w-[250px]">
                          {log.reason || "Sem observação"}
                        </div>
                      </td>
                      <td className="px-8 py-4 text-center">
                        <div className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[7.5px] font-black uppercase tracking-wider border",
                          log.type === 'entry' 
                            ? "text-rose-600 bg-rose-50 border-rose-100" 
                            : "text-emerald-700 bg-emerald-50 border-emerald-100"
                        )}>
                          {log.type === 'entry' ? 'Entrada (Compra)' : 'Saída (Venda)'}
                        </div>
                      </td>
                      <td className="px-8 py-4 text-right font-mono font-bold text-xs text-zinc-800">
                        {log.type === 'entry' ? '+' : '-'}{log.quantity}
                      </td>
                      <td className="px-8 py-4 text-center">
                        <button className="flex items-center justify-center gap-1 mx-auto text-[9.5px] font-black uppercase text-zinc-400 hover:text-brand-primary tracking-widest transition-colors">
                          <span>{isExpanded ? "Ocultar" : "Detalhes"}</span>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-zinc-50/60 font-medium">
                        <td colSpan={5} className="px-8 py-5 border-b border-zinc-150">
                          <div className="grid grid-cols-5 gap-6 text-[11px] uppercase tracking-wider py-1">
                            <div>
                              <div className="text-zinc-400 font-black text-[7.5px] mb-1">Preço Custo Unit.</div>
                              <div className="font-bold text-zinc-850 font-mono text-xs">R$ {(log.costPrice || 0).toFixed(2)}</div>
                            </div>
                            <div>
                              <div className="text-zinc-400 font-black text-[7.5px] mb-1">Preço Venda Unit.</div>
                              <div className="font-bold text-zinc-850 font-mono text-xs">R$ {(log.sellPrice || 0).toFixed(2)}</div>
                            </div>
                            <div>
                              <div className="text-zinc-400 font-black text-[7.5px] mb-1">Total Movimentado</div>
                              <div className="font-bold text-zinc-850 font-mono text-xs">
                                R$ {Math.abs(log.totalValue || (log.type === 'entry' ? log.costPrice * log.quantity : log.sellPrice * log.quantity) || 0).toFixed(2)}
                              </div>
                            </div>
                            <div>
                              <div className="text-zinc-400 font-black text-[7.5px] mb-1">Lucro Obtido (Saldo)</div>
                              <div className={cn(
                                "font-black font-mono text-xs",
                                log.type === 'entry' ? "text-zinc-400 animate-none" : "text-brand-accent"
                              )}>
                                {log.type === 'entry' ? "—" : `R$ ${(log.totalProfit || ((log.sellPrice - log.costPrice) * log.quantity) || 0).toFixed(2)}`}
                              </div>
                            </div>
                            <div>
                              <div className="text-zinc-400 font-black text-[7.5px] mb-1">Observação</div>
                              <div className="text-zinc-650 font-bold lowercase first-letter:uppercase text-[10.5px] truncate max-w-[200px]" title={log.reason}>
                                {log.reason || "Sem observações adicionais"}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </optgroup>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile List View - Cascade Expandable Cards */}
        <div className="md:hidden divide-y divide-zinc-100">
          {loading ? (
             <div className="p-12 text-center text-zinc-400 uppercase text-[9px] font-black animate-pulse">Sincronizando...</div>
          ) : filteredLogs.length === 0 ? (
             <div className="p-12 text-center text-zinc-400 uppercase text-[9px] font-black">Nenhuma transação localizada</div>
          ) : filteredLogs.map(log => {
            const isExpanded = !!expandedLogs[log.id || 0];
            return (
              <div 
                key={log.id} 
                onClick={() => toggleLog(log.id || 0)}
                className="p-5 flex flex-col gap-3 hover:bg-zinc-50/50 cursor-pointer transition-all"
              >
                <div className="flex items-start justify-between gap-4">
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
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <div className={cn(
                      "p-1.5 rounded-lg flex items-center justify-center gap-1.5 min-w-[50px] bg-zinc-50 border border-zinc-150"
                    )}>
                      <span className={cn(
                        "text-[10px] font-mono font-black",
                        log.type === 'entry' ? "text-brand-danger" : "text-brand-accent"
                      )}>
                        {log.type === 'entry' ? '+' : '-'}{log.quantity}
                      </span>
                      <span className="text-[6.5px] font-black text-zinc-400 uppercase">UN</span>
                    </div>
                    <button className="text-zinc-400 p-1">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="bg-zinc-50 p-4 rounded-xl space-y-3.5 border border-zinc-100 text-[10px]">
                    <div className="grid grid-cols-2 gap-3 uppercase tracking-wider">
                      <div>
                        <div className="text-[7.5px] font-black text-zinc-400 leading-none">Preço Custo Unit.</div>
                        <div className="font-mono font-bold text-zinc-700 mt-1 text-[11px]">R$ {(log.costPrice || 0).toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-[7.5px] font-black text-zinc-400 leading-none">Preço Venda Unit.</div>
                        <div className="font-mono font-bold text-zinc-700 mt-1 text-[11px]">R$ {(log.sellPrice || 0).toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-[7.5px] font-black text-zinc-400 leading-none">Total Movimentado</div>
                        <div className="font-mono font-bold text-zinc-750 mt-1 text-[11px]">
                          R$ {Math.abs(log.totalValue || (log.type === 'entry' ? log.costPrice * log.quantity : log.sellPrice * log.quantity) || 0).toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[7.5px] font-black text-zinc-400 leading-none">Lucro Líquido</div>
                        <div className="font-mono font-black text-brand-accent mt-1 text-[11px]">
                          {log.type === 'entry' ? '—' : `R$ ${(log.totalProfit || ((log.sellPrice - log.costPrice) * log.quantity) || 0).toFixed(2)}`}
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-zinc-150 pt-2">
                      <span className="text-[7.5px] font-black text-zinc-400 uppercase leading-none">Observação / Destino</span>
                      <p className="text-[10px] text-zinc-650 font-bold uppercase tracking-tight mt-1">{log.reason || "Sem observação escrita"}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

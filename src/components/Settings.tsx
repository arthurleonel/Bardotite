import { useState } from "react";
import { 
  Users, 
  UserPlus, 
  Shield, 
  Trash2, 
  Check, 
  X 
} from "lucide-react";
import { AuthService, User, SystemService } from "../lib/services";
import { cn } from "../lib/utils";

export default function Settings() {
  const [showAddUser, setShowAddUser] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // New User Form State
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "user">("user");
  const [message, setMessage] = useState({ text: "", type: "" });

  const [resetConfirmText, setResetConfirmText] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const currentUser = AuthService.getCurrentUser();

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      await AuthService.createUser({
        username: newUsername,
        password: newPassword,
        name: newName,
        role: newRole
      });
      setMessage({ text: "Usuário criado com sucesso", type: "success" });
      setShowAddUser(false);
      // Reset form
      setNewUsername("");
      setNewPassword("");
      setNewName("");
    } catch (err: any) {
      setMessage({ text: err.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleResetSystem = async () => {
    if (resetConfirmText !== "ZERAR") return;
    if (!window.confirm("ATENÇÃO: Você tem certeza de que deseja apagar todos os dados do sistema? Esta ação é irreversível!")) return;
    
    setResetLoading(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await SystemService.resetSystem();
      setMessage({ text: res.message || "Excelente! O sistema foi zerado e será reiniciado...", type: "success" });
      setResetConfirmText("");
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      setMessage({ text: err.message || "Erro ao zerar o sistema", type: "error" });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1200px] mx-auto pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-light text-zinc-950 tracking-tight uppercase">Ajustes e <span className="font-bold">Sistema</span></h1>
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mt-1">Configurações globais e controle de acessos</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card and Danger Zone */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-border-subtle p-8 rounded-[2rem] shadow-sm">
             <div className="w-20 h-20 bg-zinc-50 rounded-full mx-auto mb-6 flex items-center justify-center border border-zinc-200 shadow-inner">
                <Users size={32} className="text-brand-primary" />
             </div>
             <div className="text-center">
                <h2 className="text-lg font-bold text-zinc-900 uppercase">{currentUser?.name}</h2>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-amber-800 text-[9px] font-black uppercase tracking-widest mt-2">
                   <Shield size={10} />
                   {currentUser?.role === 'admin' ? 'Administrador' : 'Operador'}
                </div>
                <p className="text-zinc-400 text-[10px] font-bold mt-4 uppercase font-mono">{currentUser?.username}</p>
             </div>
          </div>

          {/* Danger Zone: Zerar Sistema */}
          {currentUser?.role === 'admin' && (
            <div className="bg-white border border-rose-100 p-8 rounded-[2rem] shadow-sm space-y-5">
              <div className="flex items-center gap-2 text-rose-600">
                <Trash2 size={18} strokeWidth={2.5} />
                <h3 className="font-black uppercase tracking-wider text-xs">Zona de Perigo</h3>
              </div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide leading-relaxed">
                Esta ação apagará permanentemente todos os produtos cadastrados, histórico de estoque e vendas registradas. Apenas as contas de usuários serão mantidas.
              </p>
              
              <div className="space-y-2">
                <label className="text-zinc-500 text-[9px] font-black uppercase tracking-wider block ml-1">Digite <span className="text-rose-600 font-extrabold">ZERAR</span> para confirmar:</label>
                <input 
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-zinc-900 text-xs font-bold focus:border-rose-500 outline-none focus:bg-white transition-all uppercase"
                  placeholder="EX: ZERAR"
                  value={resetConfirmText}
                  onChange={(e) => setResetConfirmText(e.target.value)}
                />
              </div>

              <button
                onClick={handleResetSystem}
                disabled={resetConfirmText !== "ZERAR" || resetLoading}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black py-3 rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest text-[9.5px] transition-all disabled:opacity-30 disabled:pointer-events-none shadow-sm"
              >
                {resetLoading ? "Processando..." : "Zerar Todo o Sistema"}
              </button>
            </div>
          )}
        </div>

        {/* User Management Section */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white border border-border-subtle rounded-[2rem] overflow-hidden shadow-sm">
              <div className="p-6 border-b border-zinc-150 flex items-center justify-between bg-zinc-50">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-brand-primary" />
                  <h2 className="text-xs font-black text-zinc-850 uppercase tracking-widest">Gestão de Usuários</h2>
                </div>
                <button 
                  onClick={() => setShowAddUser(!showAddUser)}
                  className="bg-brand-primary hover:bg-amber-400 text-black px-4 py-2 rounded-xl flex items-center gap-2 text-[9px] font-black uppercase tracking-widest transition-all shadow-sm"
                >
                  {showAddUser ? <X size={14} /> : <UserPlus size={14} />}
                  <span>{showAddUser ? "Cancelar" : "Novo Usuário"}</span>
                </button>
              </div>

              {showAddUser && (
                <div className="p-8 bg-zinc-50/50 border-b border-zinc-150">
                  <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-zinc-500 text-[9px] font-black uppercase ml-1">Username (Login)</label>
                         <input 
                           className="w-full bg-white border border-zinc-200 rounded-xl p-4 text-zinc-800 text-xs font-bold focus:border-brand-primary outline-none focus:bg-white"
                           placeholder="EX: JOAO123"
                           value={newUsername}
                           onChange={(e) => setNewUsername(e.target.value.toLowerCase())}
                           required
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-zinc-500 text-[9px] font-black uppercase ml-1">Senha</label>
                         <input 
                           type="password"
                           className="w-full bg-white border border-zinc-200 rounded-xl p-4 text-zinc-800 text-xs font-bold focus:border-brand-primary outline-none focus:bg-white"
                           placeholder="••••••••"
                           value={newPassword}
                           onChange={(e) => setNewPassword(e.target.value)}
                           required
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-zinc-500 text-[9px] font-black uppercase ml-1">Nome Completo</label>
                         <input 
                           className="w-full bg-white border border-zinc-200 rounded-xl p-4 text-zinc-800 text-xs font-bold focus:border-brand-primary outline-none focus:bg-white"
                           placeholder="EX: JOÃO SILVA"
                           value={newName}
                           onChange={(e) => setNewName(e.target.value)}
                           required
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-zinc-500 text-[9px] font-black uppercase ml-1">Cargo / Permissão</label>
                         <select 
                           className="w-full bg-white border border-zinc-200 rounded-xl p-4 text-zinc-800 text-xs font-bold focus:border-brand-primary outline-none focus:bg-white appearance-none"
                           value={newRole}
                           onChange={(e) => setNewRole(e.target.value as any)}
                         >
                           <option value="user">OPERADOR (APENAS REGISTROS)</option>
                           <option value="admin">ADMINISTRADOR (ACESSO TOTAL)</option>
                         </select>
                      </div>
                      <div className="md:col-span-2">
                         <button 
                           type="submit"
                           disabled={loading}
                           className="w-full bg-black text-white hover:bg-zinc-800 font-black py-4 rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] transition-all disabled:opacity-50"
                         >
                           <Check size={16} />
                           <span>Confirmar Cadastro de Usuário</span>
                         </button>
                      </div>
                  </form>
                </div>
              )}

              {message.text && (
                <div className={cn(
                  "p-4 text-[10px] font-black uppercase text-center border-b border-zinc-150",
                  message.type === "success" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
                )}>
                  {message.text}
                </div>
              )}

              <div className="p-4 text-center text-zinc-400 py-12 italic text-[11px] font-bold uppercase tracking-wider">
                 Apenas administradores podem gerenciar novos acessos.
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

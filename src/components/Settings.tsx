import { useState, useEffect } from "react";
import { 
  Users, 
  UserPlus, 
  Shield, 
  Trash2, 
  Settings as SettingsIcon,
  Check,
  X
} from "lucide-react";
import { AuthService, User } from "../lib/services";
import { cn } from "../lib/utils";

export default function Settings() {
  const [users, setUsers] = useState<User[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // New User Form State
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "user">("user");
  const [message, setMessage] = useState({ text: "", type: "" });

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

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light text-white tracking-tight uppercase">Ajustes e <span className="font-bold">Sistema</span></h1>
          <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1 italic">Configurações globais e acessos</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-bg-panel border border-border-subtle p-8 rounded-[2rem] shadow-xl">
             <div className="w-20 h-20 bg-zinc-800 rounded-full mx-auto mb-6 flex items-center justify-center border-4 border-zinc-900 shadow-inner">
                <Users size={32} className="text-brand-primary" />
             </div>
             <div className="text-center">
                <h2 className="text-xl font-bold text-white uppercase">{currentUser?.name}</h2>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-brand-primary text-[9px] font-black uppercase tracking-widest mt-2">
                   <Shield size={10} />
                   {currentUser?.role}
                </div>
                <p className="text-zinc-500 text-[10px] font-bold mt-4 uppercase font-mono">{currentUser?.username}</p>
             </div>
          </div>
        </div>

        {/* User Management Section */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-bg-panel border border-border-subtle rounded-[2rem] overflow-hidden shadow-xl">
              <div className="p-6 border-b border-border-subtle flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Users size={16} className="text-brand-primary" />
                  <h2 className="text-sm font-black text-white uppercase tracking-widest">Gestão de Usuários</h2>
                </div>
                <button 
                  onClick={() => setShowAddUser(!showAddUser)}
                  className="bg-brand-primary text-black px-4 py-2 rounded-xl flex items-center gap-2 text-[9px] font-black uppercase tracking-widest hover:scale-105 transition-all"
                >
                  {showAddUser ? <X size={14} /> : <UserPlus size={14} />}
                  <span>{showAddUser ? "Cancelar" : "Novo Usuário"}</span>
                </button>
              </div>

              {showAddUser && (
                <div className="p-8 bg-zinc-900/40 border-b border-border-subtle">
                  <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <label className="text-zinc-600 text-[9px] font-black uppercase ml-1">Username</label>
                        <input 
                          className="w-full bg-bg-panel border border-border-subtle rounded-xl p-4 text-white text-xs font-bold focus:border-brand-primary outline-none"
                          placeholder="EX: JOAO123"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          required
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-zinc-600 text-[9px] font-black uppercase ml-1">Senha</label>
                        <input 
                          type="password"
                          className="w-full bg-bg-panel border border-border-subtle rounded-xl p-4 text-white text-xs font-bold focus:border-brand-primary outline-none"
                          placeholder="••••••••"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-zinc-600 text-[9px] font-black uppercase ml-1">Nome Completo</label>
                        <input 
                          className="w-full bg-bg-panel border border-border-subtle rounded-xl p-4 text-white text-xs font-bold focus:border-brand-primary outline-none"
                          placeholder="EX: JOÃO SILVA"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          required
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-zinc-600 text-[9px] font-black uppercase ml-1">Cargo</label>
                        <select 
                          className="w-full bg-bg-panel border border-border-subtle rounded-xl p-4 text-white text-xs font-bold focus:border-brand-primary outline-none appearance-none"
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value as any)}
                        >
                          <option value="user">OPERADOR</option>
                          <option value="admin">ADMINISTRADOR</option>
                        </select>
                     </div>
                     <div className="md:col-span-2">
                        <button 
                          type="submit"
                          disabled={loading}
                          className="w-full bg-white text-black font-black py-4 rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] hover:bg-zinc-200 transition-all disabled:opacity-50"
                        >
                          <Check size={16} />
                          <span>Finalizar Cadastro</span>
                        </button>
                     </div>
                  </form>
                </div>
              )}

              {message.text && (
                <div className={cn(
                  "p-4 text-[10px] font-black uppercase text-center border-b border-border-subtle",
                  message.type === "success" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                )}>
                  {message.text}
                </div>
              )}

              <div className="p-4 text-center text-zinc-600 py-12 italic text-[11px] font-bold uppercase">
                 Funcionalidade de listagem de usuários requer permissão admin.
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

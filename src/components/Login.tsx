import { useState } from "react";
import { LogIn, User, Lock, Beer } from "lucide-react";
import { AuthService } from "../lib/services";
import { motion } from "motion/react";

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const { token, user } = await AuthService.login(username, password);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      onLogin();
    } catch (err: any) {
      setError(err.message || "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-[2rem] bg-brand-primary/10 border border-brand-primary/25 mb-5 shadow-sm">
            <Beer size={38} className="text-brand-primary" />
          </div>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tighter uppercase leading-none">Bardo<span className="text-zinc-400 font-normal">Tite</span></h1>
          <p className="text-zinc-500 font-bold uppercase text-[9px] tracking-widest mt-2 italic">Sistema de Gestão de Estoque</p>
        </div>

        <div className="bg-bg-panel border border-border-subtle p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-primary/50 to-transparent" />
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-zinc-500 text-[9px] font-black uppercase tracking-widest pl-1">Usuário</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input 
                  type="text"
                  required
                  placeholder="DIGITE SEU USUÁRIO..."
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-4 pl-12 pr-6 text-zinc-900 text-xs font-bold uppercase placeholder:text-zinc-300 focus:border-brand-primary focus:bg-white outline-none transition-all"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-zinc-500 text-[9px] font-black uppercase tracking-widest pl-1">Senha</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input 
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl py-4 pl-12 pr-6 text-zinc-900 text-xs font-bold placeholder:text-zinc-300 focus:border-brand-primary focus:bg-white outline-none transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p className="text-brand-danger text-[9px] font-black uppercase text-center bg-rose-50 py-3 rounded-xl border border-rose-100">
                {error}
              </p>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-brand-primary hover:bg-amber-700 text-white font-black py-4.5 rounded-2xl flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] hover:scale-[1.01] active:scale-95 transition-all shadow-md shadow-brand-primary/10 disabled:opacity-50 mt-4"
            >
              {loading ? "Autenticando..." : (
                <>
                  <span>Entrar no Sistema</span>
                  <LogIn size={14} strokeWidth={3} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-zinc-400 text-[8px] font-black uppercase tracking-widest mt-8">
          Acesso Restrito &copy; 2026 BardoTite v2.0
        </p>
      </motion.div>
    </div>
  );
}

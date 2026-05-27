/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboard, 
  Package, 
  ClipboardList, 
  TrendingUp, 
  Settings as SettingsIcon,
  Menu,
  X,
  LogOut,
  Lock,
  Beer
} from "lucide-react";
import { useState, ReactNode, useEffect } from "react";
import { cn } from "./lib/utils";
import { User, AuthService } from "./lib/services";

// Feature Components
import Dashboard from "./components/Dashboard";
import Inventory from "./components/Inventory";
import Products from "./components/Products";
import Reports from "./components/Reports";
import Settings from "./components/Settings";
import Login from "./components/Login";

function SidebarItem({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) {
  return (
    <Link 
      to={to}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group text-xs uppercase tracking-widest",
        active 
          ? "bg-amber-50 text-amber-800 font-extrabold border-l-4 border-amber-600 rounded-r-lg rounded-l-none" 
          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 font-medium"
      )}
    >
      <Icon size={16} className={cn("transition-transform duration-200", active ? "scale-110 text-amber-700" : "group-hover:scale-110 text-zinc-500")} />
      <span>{label}</span>
    </Link>
  );
}

function Layout({ children, user, onLogout }: { children: ReactNode, user: User, onLogout: () => void }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Close sidebar on mobile when navigating
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, [location.pathname]);

  const menuItems = [
    { to: "/products", icon: Package, label: "Produtos" },
    { to: "/inventory", icon: ClipboardList, label: "Estoque" },
    { to: "/reports", icon: TrendingUp, label: "Relatórios" },
  ];

  return (
    <div className="flex min-h-screen bg-bg-main text-zinc-800 font-sans overflow-x-hidden">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[45] md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-bg-panel border-r border-border-subtle transition-transform duration-300 transform md:relative md:translate-x-0 h-screen",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="p-6 flex flex-col h-full overflow-y-auto">
          <div className="flex items-center justify-between mb-10 px-2 lg:justify-start">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-brand-primary/15">
                <Beer size={18} />
              </div>
              <h1 className="text-xl font-black tracking-tight text-zinc-900 uppercase">Bardo<span className="text-zinc-400">Tite</span></h1>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-2 text-zinc-400 hover:text-zinc-900"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 flex flex-col gap-1">
            {menuItems.map((item) => {
              const { to, icon, label } = item;
              return (
                <SidebarItem 
                  key={to}
                  to={to}
                  icon={icon}
                  label={label}
                  active={location.pathname === to}
                />
              );
            })}
          </nav>

          <div className="mt-auto pt-6 border-t border-border-subtle gap-2 flex flex-col">
            <SidebarItem to="/settings" icon={SettingsIcon} label="Ajustes" active={location.pathname === "/settings"} />
            <button 
              onClick={onLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-zinc-500 hover:bg-rose-50 hover:text-rose-600 transition-all text-xs font-semibold uppercase tracking-widest"
            >
              <LogOut size={16} />
              <span>Sair do Sistema</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b border-border-subtle bg-bg-panel/90 backdrop-blur-md flex items-center px-8 sticky top-0 z-40">
          <button 
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="md:hidden p-2 text-zinc-500 hover:text-zinc-900"
          >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          
          <div className="ml-auto flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-zinc-900 uppercase tracking-widest">{user?.name}</span>
              <span className="text-[10px] text-zinc-400 font-bold uppercase">{user?.role}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-brand-primary font-black shadow-sm">
              {user?.name.charAt(0)}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="w-full h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(AuthService.getCurrentUser());
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    AuthService.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={() => setUser(AuthService.getCurrentUser())} />;
  }

  return (
    <Router>
      <Layout user={user} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<Products />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}



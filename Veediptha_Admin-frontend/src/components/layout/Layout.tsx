import React, { useState } from 'react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import { Menu, Bell, User } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-main)] text-[var(--text-main)] flex-col lg:flex-row transition-colors duration-300">
            {/* Mobile Header (App-like) */}
            <header className="lg:hidden flex items-center justify-between px-6 py-4 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-[105] shadow-2xl">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-xl border border-white/10 active:scale-90 transition-all text-slate-300"
                    >
                        <Menu size={22} />
                    </button>
                    <h1 className="text-xl font-black bg-gradient-to-br from-white to-slate-500 bg-clip-text text-transparent uppercase tracking-tighter">Videeptha</h1>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center text-slate-500 bg-white/5 rounded-xl border border-white/5">
                        <Bell size={18} />
                    </div>
                    <Link to="/settings" className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-400 active:scale-90 transition-all">
                        <User size={20} />
                    </Link>
                </div>
            </header>

            <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="flex-1 overflow-y-auto h-full p-4 md:p-8 custom-scrollbar relative pb-24 lg:pb-8">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>

            <BottomNav />
        </div>
    );
};

export default Layout;

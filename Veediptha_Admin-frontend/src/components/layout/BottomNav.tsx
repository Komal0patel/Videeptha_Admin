import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    Settings,
    Layers
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { motion } from 'framer-motion';

const BottomNav = () => {
    const navItems = [
        { icon: LayoutDashboard, label: 'Home', path: '/' },
        { icon: ShoppingCart, label: 'Orders', path: '/orders' },
        { icon: Layers, label: 'CMS', path: '/pages' },
        { icon: Package, label: 'Products', path: '/products' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <div className="lg:hidden fixed bottom-6 left-6 right-6 z-[115] animate-in slide-in-from-bottom-10 duration-700">
            <nav className="glass-morphism rounded-2xl border border-white/10 shadow-2xl shadow-black/50 overflow-hidden px-2 py-1">
                <div className="flex items-center justify-between relative">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => cn(
                                "relative flex flex-col items-center gap-1.5 p-3 flex-1 transition-all duration-300 isolate",
                                isActive ? "text-primary-400" : "text-slate-500 hover:text-slate-300"
                            )}
                        >
                            {({ isActive }) => (
                                <>
                                    {isActive && (
                                        <motion.div
                                            layoutId="hover-dot"
                                            className="absolute inset-x-2 inset-y-1.5 bg-primary-500/10 rounded-xl -z-10 border border-primary-500/20"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}
                                    <item.icon size={22} className={cn(
                                        "transition-all duration-300",
                                        isActive ? "translate-y-[-2px] scale-110" : ""
                                    )} />
                                    <span className={cn(
                                        "text-[9px] font-black uppercase tracking-widest text-center whitespace-nowrap opacity-60 transition-all",
                                        isActive ? "opacity-100 font-black" : ""
                                    )}>
                                        {item.label}
                                    </span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>
            </nav>
        </div>
    );
};

export default BottomNav;

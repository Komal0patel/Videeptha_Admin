import React from 'react';
import {
    LayoutDashboard,
    Link as LinkIcon,
    FileText,
    Package,
    Tag,
    Palette,
    Settings,
    ChevronRight,
    Shield,
    LogOut,
    ChevronLeft,
    Image,
    ShoppingCart,
    Box,
    ClipboardList,
    Layers,
    ListChecks,
    X
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
    const [isCollapsed, setIsCollapsed] = React.useState(false);
    const { user, logout } = useAuth();

    // Determine admin role
    const isSuperAdmin = user?.is_superuser || user?.profile?.user_type === 'super_admin';
    const isProductManager = user?.profile?.user_type === 'product_manager';

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Image, label: 'Hero Section', path: '/hero' },
        { icon: Tag, label: 'Banners & Offers', path: '/promotions' },
        { icon: FileText, label: 'Page Builder', path: '/pages' },
        { icon: LinkIcon, label: 'Navigation', path: '/navigation' },
        { icon: FileText, label: 'Village Stories', path: '/stories' },
        { icon: Shield, label: 'Policies', path: '/policies' },
        { icon: Package, label: 'Products', path: '/products' },
        { icon: ListChecks, label: 'Bulk Product Editor', path: '/bulk-products' },
        { icon: Layers, label: 'Main Categories', path: '/main-categories' },
        { icon: Tag, label: 'Sub Categories', path: '/sub-categories' },
        { icon: ShoppingCart, label: 'Orders', path: '/orders' },
        { icon: ClipboardList, label: 'Bulk Orders', path: '/bulk-orders' },
        { icon: Box, label: 'Stock Manager', path: '/stock' },
        { icon: Tag, label: 'Coupons', path: '/coupons' },
        { icon: Palette, label: 'Themes', path: '/theme' },
        { icon: Settings, label: 'Settings', path: '/settings' },
        { icon: Shield, label: 'Admin Users', path: '/admins' },
    ];

    // Filter items based on Role-Based Access Control
    const filteredMenuItems = menuItems.filter(item => {
        if (item.path === '/admins') return isSuperAdmin;

        // Product managers shouldn't see site structure items
        if (isProductManager) {
            const restrictedPaths = ['/hero', '/pages', '/navigation', '/theme'];
            if (restrictedPaths.includes(item.path)) return false;
        }

        return true;
    });

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] lg:hidden"
                    onClick={onClose}
                />
            )}

            <div className={cn(
                "h-screen glass border-r border-white/5 flex flex-col transition-all duration-300 z-[120]",
                "fixed lg:relative lg:translate-x-0 transition-transform duration-300",
                "bg-[var(--bg-main)]",
                isOpen ? "translate-x-0" : "-translate-x-full",
                isCollapsed ? "w-20" : "w-64"
            )}>
                <div className="p-6 flex items-center justify-between">
                    {!isCollapsed && <h1 className="text-xl font-black bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent truncate uppercase tracking-tighter">Videeptha</h1>}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setIsCollapsed(!isCollapsed)}
                            className="hidden lg:flex p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400"
                        >
                            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                        </button>
                        <button
                            onClick={onClose}
                            className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto custom-scrollbar">
                    {filteredMenuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => cn(
                                "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group",
                                isActive
                                    ? "bg-primary-500/20 text-primary-400 border border-primary-500/30"
                                    : "text-slate-500 hover:bg-primary-500/10 hover:text-primary-500"
                            )}
                        >
                            <item.icon size={22} className={cn(
                                "transition-colors flex-shrink-0",
                                isCollapsed ? "mx-auto" : ""
                            )} />
                            {!isCollapsed && <span className="font-medium truncate">{item.label}</span>}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/5 space-y-2">
                    <button onClick={logout} className="flex items-center gap-4 px-4 py-3 w-full text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all duration-200">
                        <LogOut size={22} className={cn(isCollapsed ? "mx-auto" : "", "flex-shrink-0")} />
                        {!isCollapsed && <span className="font-medium truncate">Logout</span>}
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;

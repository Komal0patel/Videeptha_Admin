import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Tag, DollarSign, ArrowUpRight, Plus, Palette, Clock, CheckCircle, Package, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product, Order } from '../types';
import BillingCard from '../components/BillingCard';
import { API_BASE } from '../config';

const WEBSITE_URL = import.meta.env.VITE_WEBSITE_URL || 'http://localhost:5176';

const resolveImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    
    let path = url.startsWith('/') ? url : `/${url}`;
    if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
        path = `/media${path}`;
    }
    return `${API_BASE}${path}`;
};

const Dashboard = () => {
    const { products, orders } = useStore();
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    // Calculate dynamic stats
    const totalProducts = products.length;
    const activeOrders = orders.filter((o: Order) => o.status !== 'cancelled');
    const totalRevenue = activeOrders.reduce((sum: number, o: Order) => sum + o.total_amount, 0);
    const pendingOrders = orders.filter((o: Order) => o.status === 'pending').length;
    const lowStockProducts = products.filter((p: Product) => p.stock < 10);

    const stats = [
        { label: 'Revenue', value: `₹${(totalRevenue / 1000).toFixed(1)}k`, change: 'TOTAL', icon: DollarSign, color: 'text-emerald-400' },
        { label: 'Active Orders', value: activeOrders.length.toString(), change: `${pendingOrders} PENDING`, icon: ShoppingBag, color: 'text-blue-400' },
        { label: 'Products', value: totalProducts.toString(), change: 'ITEMS', icon: Tag, color: 'text-purple-400' },
        { label: 'Low Stock', value: lowStockProducts.length.toString(), change: 'ALERTS', icon: ArrowUpRight, color: 'text-amber-400' },
    ];

    // Data for Daily Orders Chart (Last 7 Days)
    const getChartData = () => {
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        const counts = last7Days.map(date =>
            orders.filter((o: Order) => o.created_at.startsWith(date)).length
        );
        const max = Math.max(...counts, 1);
        return { last7Days, counts, max };
    };

    const { counts, max } = getChartData();

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'delivered': return 'text-emerald-500 bg-emerald-500/10';
            case 'pending': return 'text-amber-400 bg-amber-400/10';
            case 'processing': return 'text-blue-400 bg-blue-400/10';
            case 'shipped': return 'text-indigo-400 bg-indigo-400/10';
            default: return 'text-slate-400 bg-white/5';
        }
    };

    return (
        <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end px-1">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-slate-100">Market Overview</h1>
                    <p className="text-slate-500 text-[10px] mt-2 uppercase font-black tracking-[0.3em] leading-none opacity-60">Videeptha Foods Live Analytics Hub</p>
                </div>
                <div className="hidden lg:block text-slate-500 text-[10px] font-black uppercase tracking-widest bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                    System Hub • {new Date().toLocaleTimeString()}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                {stats.map((stat, index) => (
                    <div key={index} className="glass p-5 lg:p-7 rounded-[2rem] border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all cursor-default shadow-xl shadow-black/20">
                        <div className="flex justify-between items-start mb-4 lg:mb-6">
                            <div className={`p-3 lg:p-4 rounded-2xl bg-white/5 shadow-inner ${stat.color}`}>
                                <stat.icon size={20} className="lg:w-7 lg:h-7" />
                            </div>
                            <span className={`flex items-center text-[9px] font-black tracking-widest px-2.5 py-1 rounded-full ${stat.label === 'Low Stock' && lowStockProducts.length > 0 ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-white/10 text-slate-500'}`}>
                                {stat.change}
                            </span>
                        </div>
                        <div>
                            <h3 className="text-slate-500 text-xs font-black uppercase tracking-[0.2em]">{stat.label}</h3>
                            <p className="text-2xl lg:text-4xl font-black text-slate-100 mt-1 lg:mt-2 tracking-tighter">{stat.value}</p>
                        </div>
                        <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:opacity-[0.06] transition-all group-hover:scale-110">
                            <stat.icon size={120} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Mid Section: Chart & Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                {/* Order Activity Chart */}
                <div className="lg:col-span-2 glass rounded-[2.5rem] border border-white/5 p-8 flex flex-col shadow-2xl">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-xs font-black text-slate-100 uppercase tracking-[0.25em] flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse shadow-lg shadow-primary-500/50" />
                            Transactional Velocity (7D)
                        </h2>
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Global Order Volume</span>
                    </div>
                    <div className="flex-1 flex items-end justify-between gap-1.5 lg:gap-3 h-40 mt-4 px-2">
                        {counts.map((count, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center group relative">
                                <div
                                    className="w-full bg-primary-500/20 group-hover:bg-primary-500/40 border-t border-primary-500/30 rounded-t-xl transition-all"
                                    style={{ height: `${(count / max) * 100}%`, minHeight: '8px' }}
                                />
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 whitespace-nowrap bg-white text-slate-900 text-[10px] px-3 py-1.5 rounded-xl border border-white/10 font-black shadow-2xl">
                                    {count} ORDERS
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 flex justify-between text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] px-2 opacity-50">
                        <span>7 Days Ago</span>
                        <span>Terminal (Today)</span>
                    </div>
                </div>

                {/* Management Hub */}
                <div className="lg:col-span-1 space-y-5">
                    <h2 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] pl-4">Administrative Bridge</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <Link to="/products/new" className="p-6 rounded-[2rem] bg-primary-600/10 border border-primary-500/20 text-primary-400 hover:bg-primary-600/20 transition-all flex flex-col items-center gap-3 group shadow-2xl active:scale-95 transition-transform">
                            <Plus size={24} className="group-hover:rotate-90 transition-transform" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-center">New Product</span>
                        </Link>
                        <Link to="/orders" className="p-6 rounded-[2rem] bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 transition-all flex flex-col items-center gap-3 group shadow-2xl active:scale-95 transition-transform">
                            <ShoppingBag size={24} className="group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-center">Manage Logistics</span>
                        </Link>
                        <Link to="/stock" className="p-6 rounded-[2rem] bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20 transition-all flex flex-col items-center gap-3 group shadow-2xl active:scale-95">
                            <Tag size={24} className="group-hover:translate-x-1 transition-transform" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-center">Inventory</span>
                        </Link>
                        <Link to="/theme" className="p-6 rounded-[2rem] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all flex flex-col items-center gap-3 group shadow-2xl active:scale-95">
                            <Palette size={24} className="group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-center">Design Lab</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
                {/* Recent Orders */}
                <div className="glass rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl">
                    <div className="p-6 lg:p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                        <h2 className="text-sm lg:text-lg font-black text-slate-100 flex items-center gap-3 uppercase tracking-tighter">
                            <ShoppingBag size={20} className="text-blue-500" /> Active Operations
                        </h2>
                        <Link to="/orders" className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] hover:text-blue-400 transition-colors">See Dispatch List</Link>
                    </div>
                    <div className="divide-y divide-white/5">
                        {orders.slice(0, 5).map((order: Order) => (
                            <div 
                                key={order._id} 
                                onClick={() => setSelectedOrder(order)}
                                className="flex items-center gap-5 p-6 lg:p-7 hover:bg-white/[0.03] transition-all group cursor-pointer active:scale-[0.98] active:bg-white/[0.05]"
                            >
                                <div className="w-12 h-12 rounded-[1.2rem] bg-slate-900 border border-white/5 flex items-center justify-center text-slate-500 font-bold text-[10px] group-hover:scale-110 transition-transform group-hover:text-primary-500 group-hover:border-primary-500/30">
                                    {order.customer_name?.[0] || 'ORD'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-black text-slate-200 text-sm tracking-tight truncate">{order.customer_name}</h4>
                                    <p className="text-[10px] text-slate-600 uppercase tracking-widest font-black mt-1 flex items-center gap-2">
                                        {new Date(order.created_at).toLocaleDateString()} <span className="opacity-30">•</span> {order.items.length} PRODUCTS
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-white text-lg tracking-tighter">₹{order.total_amount?.toLocaleString()}</p>
                                    <span className={`inline-block px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-[0.1em] mt-1 ${getStatusColor(order.status)}`}>
                                        {order.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Logistics / Inventory Alerts */}
                <div className="glass rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl">
                    <div className="p-6 lg:p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                        <h2 className="text-sm lg:text-lg font-black text-slate-100 flex items-center gap-3 uppercase tracking-tighter">
                            <Truck size={20} className="text-amber-500" /> Stock Shortage
                        </h2>
                        <Link to="/stock" className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] hover:text-amber-400 transition-colors">Replenish</Link>
                    </div>
                    <div className="divide-y divide-white/5">
                        {lowStockProducts.length === 0 ? (
                            <div className="p-20 text-center text-slate-600 text-sm font-black uppercase italic tracking-widest opacity-30">Inventory Health: Optimal.</div>
                        ) : (
                            lowStockProducts.map((product: Product) => (
                                <Link
                                    key={product.id}
                                    to={`/products/edit/${product.id}`}
                                    className="flex items-center gap-5 p-6 lg:p-7 hover:bg-white/[0.03] transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-[1.2rem] bg-slate-900 border border-white/10 overflow-hidden flex-shrink-0 group-hover:scale-110 transition-transform">
                                        <img src={resolveImageUrl(product.images[0]) || ''} alt={product.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-black text-slate-200 text-sm tracking-tight truncate">{product.name}</h4>
                                        <p className="text-[10px] text-slate-600 uppercase tracking-widest font-black mt-1">CAT: {product.category_ids[0]?.slice(0, 8) || 'GLOBAL'}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-black text-slate-300 text-sm">₹{product.price}</p>
                                        <span className="text-[9px] font-black uppercase tracking-widest text-red-500 animate-pulse mt-1 inline-block">
                                            {product.stock} LEFT
                                        </span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <BillingCard 
                order={selectedOrder} 
                isOpen={!!selectedOrder} 
                onClose={() => setSelectedOrder(null)} 
            />
        </div>
    );
};

export default Dashboard;

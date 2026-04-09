import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
    ShoppingBag, Search, Eye, CheckCircle, Clock, Truck, XCircle, 
    Printer, Package, ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import type { Order } from '../types';
import BillingCard from '../components/BillingCard';

const OrderList = () => {
    const { orders } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const filteredOrders = orders.filter(order => {
        const matchesSearch =
            order._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customer_phone?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'delivered': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
            case 'pending': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
            case 'processing': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'shipped': return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
            case 'received': return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
            case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/30';
            default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'delivered': return <CheckCircle size={14} />;
            case 'pending': return <Clock size={14} />;
            case 'shipped': return <Truck size={14} />;
            case 'processing': return <Package size={14} />;
            case 'cancelled': return <XCircle size={14} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6 lg:space-y-8">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
                        <ShoppingBag size={32} className="text-primary-500" /> Managed Orders
                    </h1>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Videeptha Logistics Control Center</p>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                        type="text"
                        placeholder="Search by ID, Name or Contact Number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary-500 text-white placeholder:text-slate-600 transition-all outline-none shadow-inner"
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-slate-300 font-black text-[11px] uppercase tracking-widest focus:ring-2 focus:ring-primary-500 transition-all outline-none cursor-pointer"
                    >
                        <option value="all">Filter: All Status</option>
                        <option value="received">Ordered / New Request</option>
                        <option value="pending">Admin Verification</option>
                        <option value="processing">Production</option>
                        <option value="shipped">On Transport</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            <div className="glass rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl bg-black/20">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white/5 text-slate-500 text-[10px] font-black uppercase tracking-[0.25em]">
                                <th className="px-10 py-6">Order ID</th>
                                <th className="px-10 py-6">Customer Details</th>
                                <th className="px-10 py-6 text-center">Value</th>
                                <th className="px-10 py-6 text-center">Lifecycle</th>
                                <th className="px-10 py-6">Timestamp</th>
                                <th className="px-10 py-6 text-right">Invoice</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-slate-300">
                            {filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-10 py-40 text-center text-slate-600">
                                        <ShoppingBag size={80} className="mx-auto mb-8 opacity-[0.05]" />
                                        <p className="text-sm font-black uppercase tracking-[0.2em] opacity-40 italic">Query returned zero records.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order) => (
                                    <tr 
                                        key={order._id} 
                                        className="hover:bg-white/[0.03] transition-all group cursor-pointer border-l-4 border-l-transparent hover:border-l-primary-500"
                                        onClick={() => setSelectedOrder(order)}
                                    >
                                        <td className="px-10 py-8">
                                            <div className="flex flex-col gap-1.5 focus-within:ring-2 focus-within:ring-primary-500 rounded-lg outline-none">
                                                <span 
                                                    tabIndex={0}
                                                    onFocus={() => setSelectedOrder(order)}
                                                    className="font-mono text-xs font-black text-primary-500 group-hover:text-primary-400 transition-colors uppercase tracking-widest outline-none"
                                                >
                                                    #{order._id?.slice(-8).toUpperCase()}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                    <span className="text-[9px] text-slate-600 font-black uppercase tracking-widest">LIVE TRACKING</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center text-sm font-black text-slate-500 group-hover:bg-primary-500/10 group-hover:text-primary-500 transition-all group-hover:scale-105">
                                                    {order.customer_name?.[0] || 'U'}
                                                </div>
                                                <div>
                                                    <div className="font-black text-slate-100 whitespace-nowrap text-sm tracking-tight">{order.customer_name}</div>
                                                    <div className="text-[10px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-1.5 mt-1">
                                                        <Package size={11} className="text-slate-600" /> {order.items?.length || 0} ITEMS IN CART
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-center">
                                            <div className="flex flex-col items-center">
                                                <span className="font-black text-white text-xl tracking-tighter">
                                                    ₹{order.total_amount?.toLocaleString()}
                                                </span>
                                                <span className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-0.5">{order.currency || 'INR'} • {order.payment_details?.method || 'PREPAID'}</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex justify-center">
                                                <span className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-[10px] font-black tracking-[0.15em] border shadow-2xl transition-all ${getStatusColor(order.status)}`}>
                                                    {getStatusIcon(order.status)}
                                                    {order.status === 'received' ? 'ORDERED' : order.status?.toUpperCase()}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex flex-col whitespace-nowrap">
                                                <span className="text-xs font-black text-slate-400 uppercase tracking-tighter">{format(new Date(order.created_at), 'MMMM dd')}</span>
                                                <span className="text-[10px] text-slate-600 tracking-[0.2em] font-mono mt-1 uppercase italic">{format(new Date(order.created_at), 'h:mm a')}</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <div className="flex justify-end gap-3 translate-x-2 lg:group-hover:translate-x-0 transition-all opacity-0 lg:group-hover:opacity-100">
                                                <button 
                                                    className="p-3.5 bg-primary-600/10 hover:bg-primary-600/20 border border-primary-500/20 text-primary-400 rounded-2xl transition-all hover:scale-110"
                                                    onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                                                >
                                                    <Eye size={20} />
                                                </button>
                                                <button 
                                                    className="p-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all hover:scale-110"
                                                    onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                                                >
                                                    <Printer size={20} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile Adaptive View (Billing Cards) */}
            <div className="lg:hidden space-y-5 pb-36">
                {filteredOrders.map((order) => (
                    <div 
                        key={order._id} 
                        onClick={() => setSelectedOrder(order)}
                        className="glass p-7 rounded-[2.5rem] border border-white/10 space-y-5 active:scale-[0.98] transition-all bg-gradient-to-br from-white/[0.02] to-transparent shadow-xl shadow-black/20"
                    >
                        <div className="flex justify-between items-start">
                            <div className="space-y-1.5">
                                <span className="text-[10px] font-mono text-primary-500 font-black tracking-[0.2em]">#{order._id?.slice(-8).toUpperCase()}</span>
                                <h3 className="font-black text-slate-100 text-xl tracking-tight">{order.customer_name}</h3>
                                <div className="flex items-center gap-2">
                                    <Clock size={12} className="text-slate-600" />
                                    <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{format(new Date(order.created_at), 'MMM dd • h:mm a')}</p>
                                </div>
                            </div>
                            <span className={`px-5 py-2 rounded-full text-[9px] font-black tracking-[0.1em] border ${getStatusColor(order.status)}`}>
                                {order.status?.toUpperCase()}
                            </span>
                        </div>
                        <div className="flex justify-between items-center bg-white/5 p-5 rounded-[2rem] border border-white/5">
                            <div>
                                <p className="text-[9px] text-slate-500 uppercase font-black tracking-[0.2em] mb-1.5 opacity-50">FINAL VALUE</p>
                                <p className="text-2xl font-black text-white tracking-tighter">₹{order.total_amount?.toLocaleString()}</p>
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-primary-600/10 border border-primary-500/20 flex items-center justify-center text-primary-400">
                                <ChevronRight size={28} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <BillingCard 
                order={selectedOrder} 
                isOpen={!!selectedOrder} 
                onClose={() => setSelectedOrder(null)} 
            />
        </div>
    );
};

export default OrderList;

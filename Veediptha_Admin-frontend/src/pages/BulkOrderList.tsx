import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
    Package, MessageCircle, Clock, Search, 
    Filter, Save, Phone, MapPin, Calendar, 
    DollarSign, Edit3, ClipboardList, X, User, ExternalLink, ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import type { BulkOrder } from '../types';

const BulkOrderList = () => {
    const { bulkOrders, updateBulkOrder } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const statusFilter = 'all'; // Defaulting for now
    const [selectedOrder, setSelectedOrder] = useState<BulkOrder | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const filteredOrders = bulkOrders.filter(order => {
        const matchesSearch =
            (order.order_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (order.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (order.customer_phone || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'completed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            case 'negotiating': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            case 'confirmed': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            case 'cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOrder?._id) return;
        setIsSaving(true);
        try {
            await updateBulkOrder(selectedOrder._id, selectedOrder);
            setSelectedOrder(null);
        } catch (err) {
            alert('Update failed. Please check network/auth.');
        } finally {
            setIsSaving(false);
        }
    };

    const openWhatsApp = (order: BulkOrder) => {
        const phone = (order.customer_phone || '').replace(/\D/g, '');
        const finalPhone = phone.length === 10 ? `91${phone}` : phone;
        const msg = `Hello ${order.customer_name}, regardng your Bulk Order #${order.order_number}...`;
        window.open(`https://wa.me/${finalPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    };

    const formatDateSafe = (dateStr: string | undefined, formatStr: string) => {
        if (!dateStr) return '---';
        try {
            return format(new Date(dateStr), formatStr);
        } catch (e) {
            return '---';
        }
    };

    const BulkManagementModal = ({ order, isOpen, onClose }: { order: BulkOrder | null, isOpen: boolean, onClose: () => void }) => {
        if (!order) return null;

        return (
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
                        />
                        <motion.div 
                            initial={window.innerWidth < 1024 ? { y: '100%' } : { scale: 0.95, opacity: 0, y: 30 }}
                            animate={{ y: 0, scale: 1, opacity: 1 }}
                            exit={window.innerWidth < 1024 ? { y: '100%' } : { scale: 0.95, opacity: 0, y: 30 }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="relative w-full max-w-6xl bg-[#0a0c0e] lg:border border-white/10 lg:rounded-[3rem] shadow-2xl overflow-hidden flex flex-col lg:flex-row h-full lg:h-auto lg:max-h-[90vh]"
                        >
                            {/* Mobile Modal Header */}
                            <div className="lg:hidden flex items-center justify-between px-6 py-5 border-b border-white/5 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-[110]">
                                <button onClick={onClose} className="p-2 -ml-2 text-slate-400 active:scale-75 transition-transform">
                                    <X size={24} />
                                </button>
                                <h3 className="text-xs font-black text-white uppercase tracking-widest">Manage Batch</h3>
                                <div className="w-10" /> {/* Spacer */}
                            </div>
                            {/* Left: Professional Brief (Static/Invoice Style) */}
                            <div className="flex-1 p-8 lg:p-12 overflow-y-auto custom-scrollbar bg-white text-slate-900 lg:bg-transparent lg:text-inherit">
                                <div className="flex justify-between items-start mb-14">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg ring-4 ring-primary-500/10">B</div>
                                            <span className="text-2xl font-black tracking-tighter uppercase lg:text-white text-slate-900">Bulk Operations</span>
                                        </div>
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-30">Batch Identity</p>
                                        <h2 className="text-3xl font-black tracking-tighter lg:text-white text-slate-900">{order.order_number}</h2>
                                        <div className="flex items-center gap-3 mt-4 text-xs font-bold opacity-60">
                                            <Calendar size={14} className="text-primary-500" />
                                            Log Date: {formatDateSafe(order.created_at, 'MMMM dd, yyyy')}
                                        </div>
                                    </div>
                                    <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(order.status)}`}>
                                        {order.status === 'received' ? 'ORDERED' : order.status}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-12 mb-16 border-t border-dashed border-slate-200 py-10 lg:border-white/5">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">Account Proifle</label>
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-slate-100 lg:bg-white/5 flex items-center justify-center text-primary-500">
                                                <User size={24} />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="font-black text-lg lg:text-white text-slate-900">{order.customer_name}</h4>
                                                <p className="text-xs opacity-60 flex items-center gap-2"><Phone size={12}/> {order.customer_phone}</p>
                                                <div className="flex items-start gap-2 text-[11px] opacity-60 mt-1">
                                                    <MapPin size={12} className="shrink-0 mt-1" />
                                                    <p>{order.shipping_address?.street_address}, {order.shipping_address?.city}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">Financial Snapshot</label>
                                        <div className="bg-slate-50 lg:bg-white/5 p-6 rounded-[2rem] border border-slate-100 lg:border-white/5">
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <p className="text-[10px] font-black uppercase opacity-40 mb-1">Standard Total (100g base)</p>
                                                    <p className="text-lg font-bold line-through opacity-30">
                                                        ₹{order.items.reduce((sum, item) => {
                                                            // Calculate total based on 100g/ml base rule
                                                            // 1 unit (kg/L) = 10 * 100g
                                                            const itemTotal = (parseFloat(item.quantity) * 10) * parseFloat(item.price_at_purchase || 0);
                                                            return sum + itemTotal;
                                                        }, 0).toLocaleString()}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] font-black uppercase text-emerald-500 mb-1 tracking-widest">Negotiated Final</p>
                                                    <p className="text-3xl font-black text-emerald-500 tracking-tighter">₹{order.negotiated_price?.toLocaleString() || '---'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">Bulk Itemization</label>
                                    <div className="space-y-4">
                                        {order.items.map((item: any, i: number) => (
                                            <div key={i} className="flex items-center justify-between p-5 bg-white lg:bg-white/[0.03] border border-slate-100 lg:border-white/5 rounded-2xl shadow-sm">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center text-primary-500">
                                                        <Package size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-900 lg:text-white text-sm">{item.product_name}</p>
                                                        <p className="text-[10px] font-bold opacity-40 mt-0.5">UID: {item.product_id?.slice(-8)}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-black tracking-tighter text-slate-900 lg:text-white">x{item.quantity}</p>
                                                    <p className="text-[10px] font-bold opacity-40">Bulk Quantity</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Right: Negotiation & Handling Console */}
                            <aside className="w-full lg:w-[460px] bg-white/[0.02] border-l border-white/5 p-8 lg:p-14 flex flex-col overflow-y-auto custom-scrollbar">
                                <div className="flex justify-between items-center mb-10">
                                    <h3 className="text-xs font-black text-white uppercase tracking-[0.4em]">Manager Command</h3>
                                    <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-all text-slate-500 hover:text-white">
                                        <X size={20} />
                                    </button>
                                </div>

                                <form onSubmit={handleUpdate} className="space-y-8 flex-1">
                                    {/* Price Controller */}
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Negotiated Pricing (Live Update)</label>
                                        <div className="relative group">
                                            <DollarSign size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-primary-500" />
                                            <input 
                                                type="number"
                                                placeholder="Enter agreed bulk price..."
                                                value={order.negotiated_price || ''}
                                                onChange={e => setSelectedOrder({...order, negotiated_price: parseFloat(e.target.value)})}
                                                className="w-full bg-[#121418] border border-white/5 rounded-3xl px-14 py-6 text-xl font-black text-white outline-none focus:ring-2 focus:ring-primary-500 transition-all shadow-inner"
                                            />
                                        </div>
                                        <p className="text-[9px] text-slate-600 font-bold ml-1 uppercase italic">* Updates customer's "My Bulk Orders" profile instantly.</p>
                                    </div>

                                    {/* Logistics Modules */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Confirmed Date</label>
                                            <input 
                                                type="date"
                                                value={order.confirmed_delivery_date || ''}
                                                onChange={e => setSelectedOrder({...order, confirmed_delivery_date: e.target.value})}
                                                className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-xs text-white outline-none focus:ring-1 focus:ring-primary-500"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Delivery Time</label>
                                            <input 
                                                type="text"
                                                placeholder="e.g. 5:00 PM"
                                                value={order.confirmed_delivery_time || ''}
                                                onChange={e => setSelectedOrder({...order, confirmed_delivery_time: e.target.value})}
                                                className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-xs text-white outline-none focus:ring-1 focus:ring-primary-500"
                                            />
                                        </div>
                                    </div>

                                    {/* Logistics Dispatch */}
                                    <div className="space-y-4 py-6 border-t border-white/5">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Package size={16} className="text-primary-500" />
                                            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Logistics Dispatch</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Vehicle No.</label>
                                                <input 
                                                    type="text"
                                                    placeholder="Vehicle ID..."
                                                    value={order.transportation_info?.vehicle || ''}
                                                    onChange={e => setSelectedOrder({
                                                        ...order, 
                                                        transportation_info: { ...order.transportation_info, vehicle: e.target.value }
                                                    })}
                                                    className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-xs text-white outline-none focus:ring-1 focus:ring-primary-500"
                                                />
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Driver Detail</label>
                                                <input 
                                                    type="text"
                                                    placeholder="Name / Contact..."
                                                    value={order.transportation_info?.driver || ''}
                                                    onChange={e => setSelectedOrder({
                                                        ...order, 
                                                        transportation_info: { ...order.transportation_info, driver: e.target.value }
                                                    })}
                                                    className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-xs text-white outline-none focus:ring-1 focus:ring-primary-500"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Live Tracking / Maps Link</label>
                                            <div className="relative group">
                                                <ExternalLink size={14} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600" />
                                                <input 
                                                    type="text"
                                                    placeholder="https://track.videeptha.com/..."
                                                    value={order.tracking_link || ''}
                                                    onChange={e => setSelectedOrder({...order, tracking_link: e.target.value})}
                                                    className="w-full bg-white/5 border border-white/5 rounded-2xl pl-12 pr-5 py-4 text-xs text-white outline-none focus:ring-1 focus:ring-primary-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Customer Handling Report */}
                                    <div className="space-y-3 py-6 border-y border-white/5">
                                        <div className="flex items-center gap-2 mb-2">
                                            <ClipboardList size={16} className="text-primary-500" />
                                            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Customer Handling Report</span>
                                        </div>
                                        <textarea 
                                            rows={6}
                                            placeholder="Write internal manager instructions and handling history here..."
                                            value={order.manager_instructions || ''}
                                            onChange={e => setSelectedOrder({...order, manager_instructions: e.target.value})}
                                            className="w-full bg-black/40 border border-white/5 rounded-[2rem] px-6 py-6 text-xs text-white placeholder:text-slate-800 outline-none focus:ring-1 focus:ring-primary-500/50 resize-none shadow-inner leading-relaxed"
                                        />
                                    </div>

                                    {/* Controls */}
                                    <div className="space-y-4 pt-4">
                                        <div className="flex gap-4">
                                            <button 
                                                type="button"
                                                onClick={() => openWhatsApp(order)}
                                                className="flex-1 flex items-center justify-center gap-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 py-5 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all"
                                            >
                                                <MessageCircle size={18} /> WhatsApp
                                            </button>
                                            <button 
                                                type="submit"
                                                disabled={isSaving}
                                                className="flex-[2] flex items-center justify-center gap-3 bg-primary-600 hover:bg-primary-500 text-white py-5 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all shadow-2xl shadow-primary-500/20 disabled:opacity-50"
                                            >
                                                {isSaving ? <Clock size={18} className="animate-spin" /> : <Save size={18} />}
                                                Synchronize Update
                                            </button>
                                        </div>
                                        
                                        <button 
                                            type="button"
                                            onClick={() => setSelectedOrder({...order, status: 'Completed', is_completed: true})}
                                            className="w-full bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white py-4 rounded-2xl text-[9px] font-black uppercase tracking-[0.3em] transition-all border border-transparent hover:border-white/10"
                                        >
                                            Mark Requirement as Fulfilled
                                        </button>
                                    </div>
                                </form>
                            </aside>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        );
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-white flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-600 rounded-[1.2rem] flex items-center justify-center shadow-xl">
                            <ClipboardList size={28} className="text-white" />
                        </div>
                        Bulk Order Desk
                    </h1>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mt-3 ml-1">Videeptha Enterprise & Bulk Management console</p>
                </div>
                <div className="hidden lg:flex items-center gap-3 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] bg-white/5 px-6 py-3 rounded-2xl border border-white/5">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Managing {bulkOrders.length} Business Accounts
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-primary-500 transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search Volume requests by ID, Client or Number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-14 pr-6 py-5 bg-white/5 border border-white/10 rounded-3xl focus:ring-2 focus:ring-primary-500 text-white placeholder:text-slate-700 transition-all outline-none shadow-inner text-sm"
                    />
                </div>
                <div className="flex gap-2">
                    <button className="bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-3">
                        <Filter size={16} /> Filter Ops
                    </button>
                </div>
            </div>

            <div className="hidden lg:block glass rounded-[3rem] border border-white/10 overflow-hidden shadow-2xl bg-[#0a0c0e]/50 backdrop-blur-3xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white/5 text-slate-600 text-[10px] font-black uppercase tracking-[0.4em]">
                                <th className="px-12 py-8">Batch ID</th>
                                <th className="px-12 py-8">Corporate Client</th>
                                <th className="px-12 py-8 text-center">Negotiated Quote</th>
                                <th className="px-12 py-8 text-center">Lifecycle</th>
                                <th className="px-12 py-8 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-12 py-48 text-center">
                                        <ClipboardList size={100} className="mx-auto mb-10 opacity-[0.03] text-primary-500" />
                                        <p className="text-xs font-black uppercase tracking-[0.5em] text-slate-700 italic">Static Channel: No Active Requests</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order) => (
                                    <tr 
                                        key={order._id} 
                                        className="hover:bg-white/[0.03] transition-all group cursor-pointer border-l-4 border-l-transparent hover:border-l-primary-500"
                                        onClick={() => setSelectedOrder(order)}
                                    >
                                        <td className="px-12 py-10">
                                            <div className="flex flex-col gap-2">
                                                <span className="font-mono text-xs font-black text-primary-500 tracking-[0.2em] uppercase">#{order.order_number?.slice(-8)}</span>
                                                <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">{formatDateSafe(order.created_at, 'dd MMM • HH:mm')}</p>
                                            </div>
                                        </td>
                                        <td className="px-12 py-10">
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center text-primary-500/50 font-black group-hover:bg-primary-500/10 group-hover:text-primary-500 transition-all">
                                                    {order.customer_name?.[0]}
                                                </div>
                                                <div>
                                                    <div className="font-black text-slate-100 text-base tracking-tight">{order.customer_name}</div>
                                                    <div className="text-[10px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-2 mt-1">
                                                        <Package size={12} className="text-primary-500/30" /> {order.items?.length} BATCH ITEMS
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-12 py-10 text-center">
                                            <div className="flex flex-col items-center">
                                                <span className="text-xl font-black text-white tracking-tighter">
                                                    ₹{order.negotiated_price?.toLocaleString() || order.total_amount?.toLocaleString()}
                                                </span>
                                                <span className="text-[9px] text-emerald-500 font-black uppercase tracking-[0.2em] mt-1 italic">
                                                    {order.negotiated_price ? 'NEGOTIATED' : 'QUOTED ESTIMATE'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-12 py-10">
                                            <div className="flex justify-center">
                                                <span className={`inline-flex items-center gap-3 px-6 py-2.5 rounded-full text-[9px] font-black tracking-[0.25em] border shadow-2xl transition-all ${getStatusColor(order.status)}`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse bg-current`} />
                                                    {order.status?.toLowerCase().includes('received') ? 'ORDERED' : order.status?.toUpperCase()}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-12 py-10 text-right">
                                            <div className="flex justify-end gap-3 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all">
                                                <button 
                                                    className="p-4 bg-primary-600/10 hover:bg-primary-600/20 text-primary-400 rounded-2xl transition-all hover:scale-110 border border-primary-500/10"
                                                    onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                                                >
                                                    <Edit3 size={18} />
                                                </button>
                                                <button 
                                                    className="p-4 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-2xl transition-all hover:scale-110 border border-emerald-500/10"
                                                    onClick={(e) => { e.stopPropagation(); openWhatsApp(order); }}
                                                >
                                                    <MessageCircle size={18} />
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

            {/* Mobile Adaptive View (Volume Request Cards) */}
            <div className="lg:hidden space-y-5 pb-36 px-1">
                {filteredOrders.length === 0 ? (
                    <div className="py-20 text-center opacity-20 italic font-black uppercase text-[10px] tracking-widest text-slate-500">No Active requests</div>
                ) : (
                    filteredOrders.map((order) => (
                        <div 
                            key={order._id} 
                            onClick={() => setSelectedOrder(order)}
                            className="glass p-7 rounded-[2.5rem] border border-white/10 space-y-6 active:scale-[0.97] transition-all bg-gradient-to-br from-white/[0.03] to-transparent shadow-xl"
                        >
                            <div className="flex justify-between items-start">
                                <div className="space-y-1.5">
                                    <span className="text-[10px] font-mono text-primary-500 font-black tracking-[0.2em] uppercase">#{order.order_number?.slice(-8)}</span>
                                    <h3 className="font-black text-slate-100 text-xl tracking-tight leading-tight">{order.customer_name}</h3>
                                    <div className="flex items-center gap-2">
                                        <Clock size={12} className="text-slate-600" />
                                        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{formatDateSafe(order.created_at, 'dd MMM • HH:mm')}</p>
                                    </div>
                                </div>
                                <span className={`px-5 py-2 rounded-full text-[9px] font-black tracking-[0.1em] border ${getStatusColor(order.status)}`}>
                                    {order.status?.toLowerCase().includes('received') ? 'ORDERED' : order.status?.toUpperCase()}
                                </span>
                            </div>

                            <div className="flex items-center justify-between bg-white/[0.02] p-5 rounded-[2rem] border border-white/5 active:bg-white/10 transition-colors">
                                <div>
                                    <p className="text-[9px] text-slate-600 uppercase font-black tracking-[0.2em] mb-1 opacity-60 italic">{order.negotiated_price ? 'NEGOTIATED' : 'QUOTED EST.'}</p>
                                    <p className="text-2xl font-black text-white tracking-tighter">₹{(order.negotiated_price || order.total_amount)?.toLocaleString()}</p>
                                </div>
                                <div className="w-14 h-14 rounded-2xl bg-primary-600/10 border border-primary-500/20 flex items-center justify-center text-primary-400">
                                    <ChevronRight size={28} />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <div className="flex-1 text-center py-3 rounded-xl bg-white/5 border border-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500">
                                    {order.items?.length || 0} ITEMS
                                </div>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); openWhatsApp(order); }}
                                    className="flex-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                                >
                                    <MessageCircle size={14} /> Quick Chat
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <BulkManagementModal 
                order={selectedOrder} 
                isOpen={!!selectedOrder} 
                onClose={() => setSelectedOrder(null)} 
            />
        </div>
    );
};

export default BulkOrderList;

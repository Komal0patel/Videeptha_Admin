import React, { useState } from 'react';
import { 
    X, Printer, MessageCircle, ExternalLink, Save, Phone, MapPin, 
    Clock, CreditCard, Calendar
} from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import type { Order } from '../types';
import { useStore } from '../context/StoreContext';

interface BillingCardProps {
    order: Order | null;
    isOpen: boolean;
    onClose: () => void;
    readOnly?: boolean;
}

const BillingCard: React.FC<BillingCardProps> = ({ order, isOpen, onClose, readOnly = false }) => {
    const { updateOrder } = useStore();
    const [isSaving, setIsSaving] = useState(false);
    const [localOrder, setLocalOrder] = useState<Order | null>(order);

    // Sync local state when order prop changes
    React.useEffect(() => {
        setLocalOrder(order);
    }, [order]);

    if (!order || !localOrder) return null;

    const subtotal = order.items.reduce((sum, item) => {
        // Based on 100g/ml base rule: 1 unit (Kg/L) = 10 * 100g
        const itemSubtotal = (item.price_at_purchase * (item.quantity * 10));
        return sum + itemSubtotal;
    }, 0);
    const discount = 0; 
    const tax = 0;
    const total = subtotal - discount + tax;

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

    const handleUpdateOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!localOrder._id) return;
        setIsSaving(true);
        try {
            await updateOrder(localOrder._id, localOrder);
            onClose();
        } catch (err) {
            alert('Failed to update order details.');
        } finally {
            setIsSaving(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const isIndianNumber = (phone: string) => {
        if (!phone) return false;
        const clean = phone.replace(/\D/g, '');
        return clean.startsWith('91') || clean.length === 10;
    };

    const openWhatsApp = () => {
        const phone = order.customer_phone || order.shipping_address?.phone || '';
        const cleanPhone = phone.replace(/\D/g, '');
        const finalPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
        window.open(`https://wa.me/${finalPhone}?text=Hello ${order.customer_name}, regarding your order #${order._id?.slice(-8).toUpperCase()}...`, '_blank');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
                    />
                    <motion.div 
                        initial={window.innerWidth < 1024 ? { y: '100%' } : { scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        exit={window.innerWidth < 1024 ? { y: '100%' } : { scale: 0.9, opacity: 0, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="relative w-full max-w-5xl bg-[#080808] lg:border border-white/10 lg:rounded-[3rem] shadow-2xl overflow-hidden flex flex-col lg:flex-row h-full lg:h-auto lg:max-h-[90vh]"
                    >
                        {/* Mobile Modal Header */}
                        <div className="lg:hidden flex items-center justify-between px-6 py-5 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-[110]">
                            <button onClick={onClose} className="p-2 -ml-2 text-slate-400 active:scale-75 transition-transform">
                                <X size={24} />
                            </button>
                            <div className="text-center">
                                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Order Detail</h3>
                                <p className="text-[9px] text-slate-500 font-bold tracking-widest mt-0.5">#{order._id?.slice(-8).toUpperCase()}</p>
                            </div>
                            <div className="w-10" />
                        </div>

                        {/* Left: Professional Invoice (Printable) */}
                        <div className="flex-1 p-6 lg:p-10 overflow-y-auto custom-scrollbar print-section bg-white text-slate-950 lg:bg-transparent lg:text-inherit">
                            <div className="flex justify-between items-start mb-14">
                                <div className="space-y-1 text-slate-900 lg:text-inherit">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary-500/20">V</div>
                                        <span className="text-2xl font-black tracking-tighter uppercase whitespace-nowrap">Videeptha Foods</span>
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Tax Invoice / Bill of Sale</p>
                                    <h2 className="text-3xl font-black tracking-tighter">#{order._id?.slice(-8).toUpperCase()}</h2>
                                    <p className="text-xs font-bold opacity-60 flex items-center gap-2">
                                        <Calendar size={14} className="text-primary-500" />
                                        Placed on: {format(new Date(order.created_at), 'MMMM dd, yyyy • h:mm a')}
                                    </p>
                                </div>
                                <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${getStatusColor(order.status)}`}>
                                    {order.status?.toLowerCase().includes('received') ? 'ORDERED' : order.status?.toUpperCase()}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-16 mb-16 border-t border-dashed border-slate-200 py-10 lg:border-white/10">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Client Details</label>
                                    <h3 className="text-lg font-black text-slate-900 lg:text-white leading-tight">{order.customer_name}</h3>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3 text-xs font-bold text-slate-900 lg:text-white">
                                            <Phone size={14} className="text-emerald-500" />
                                            {order.customer_phone || order.shipping_address?.phone || 'Contact pending'}
                                        </div>
                                        <div className="flex items-start gap-3 text-xs opacity-70">
                                            <MapPin size={14} className="text-primary-500 mt-0.5 shrink-0" />
                                            <p className="leading-relaxed">{order.shipping_address?.street_address}<br/>{order.shipping_address?.city}, {order.shipping_address?.pincode}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Method of Payment</label>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-100 lg:bg-white/5 flex items-center justify-center">
                                            <CreditCard size={20} className="text-primary-500" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-widest text-slate-900 lg:text-white">{order.payment_details?.method || 'Direct / Prepaid'}</p>
                                            <p className="text-[10px] opacity-60 font-bold">Transaction {order.payment_details?.status || 'Confirmed'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6 mb-16">
                                <div className="grid grid-cols-12 gap-4 text-[10px] font-black uppercase tracking-[0.3em] opacity-40 pb-4 border-b border-slate-100 lg:border-white/5">
                                    <div className="col-span-6">Description of Goods</div>
                                    <div className="col-span-2 text-center whitespace-nowrap">Qty (Kg/L)</div>
                                    <div className="col-span-2 text-right whitespace-nowrap">Rate (100g)</div>
                                    <div className="col-span-2 text-right whitespace-nowrap">Amount</div>
                                </div>
                                <div className="space-y-5">
                                    {order.items.map((item, i) => (
                                        <div key={i} className="grid grid-cols-12 gap-4 text-sm items-center">
                                            <div className="col-span-6 font-black text-slate-900 lg:text-white tracking-tight">{item.product_name}</div>
                                            <div className="col-span-2 text-center font-mono opacity-60 text-xs font-bold">{item.quantity}</div>
                                            <div className="col-span-2 text-right font-mono text-xs opacity-60">₹{item.price_at_purchase?.toLocaleString()}</div>
                                            <div className="col-span-2 text-right font-black text-slate-900 lg:text-white tracking-tighter">
                                                ₹{(item.price_at_purchase * item.quantity * 10).toLocaleString()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t-2 border-slate-100 lg:border-white/5 pt-10 flex flex-col items-end space-y-3">
                                <div className="flex justify-between w-64 text-xs">
                                    <span className="opacity-50 font-black uppercase tracking-widest">Gross Subtotal</span>
                                    <span className="font-black">₹{subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between w-64 text-xs">
                                    <span className="opacity-50 font-black uppercase tracking-widest">Platform Fees / Service</span>
                                    <span className="font-black">₹{tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between w-64 pt-6 border-t border-dashed border-slate-200 lg:border-white/10 mt-4">
                                    <span className="text-sm font-black uppercase tracking-[0.3em] text-slate-900 lg:text-white">Amount Due</span>
                                    <span className="text-2xl font-black text-primary-500 tracking-tighter">₹{total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Right: Operations & Logistics Center */}
                        <aside className="w-full lg:w-[400px] bg-white/[0.03] border-l border-white/5 p-6 lg:p-10 flex flex-col print:hidden overflow-y-auto custom-scrollbar">
                            <div className="flex justify-between items-center mb-12">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                    <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Support Operations</h3>
                                </div>
                                <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-all text-slate-500 hover:text-white hover:rotate-90">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleUpdateOrder} className="space-y-10 flex-1">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Current Order Status</label>
                                    <div className="relative group">
                                        <select 
                                            disabled={readOnly}
                                            value={localOrder.status}
                                            onChange={(e) => setLocalOrder({...localOrder, status: e.target.value as any})}
                                            className="w-full bg-[#121212] border border-white/5 rounded-[1.5rem] px-6 py-5 text-white font-black text-xs appearance-none outline-none focus:ring-2 focus:ring-primary-500 transition-all cursor-pointer shadow-inner disabled:opacity-50"
                                        >
                                            <option value="received">Ordered / New</option>
                                            <option value="pending">Admin Pending</option>
                                            <option value="processing">In Production</option>
                                            <option value="shipped">On Wheels / Transport</option>
                                            <option value="delivered">Successfully Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                                            <Clock size={16} />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-5 bg-white/[0.02] p-6 rounded-[2rem] border border-white/[0.03]">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Logistics & Tracking</label>
                                    <div className="space-y-4">
                                        <div className="relative group">
                                            <ExternalLink size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-primary-500 transition-colors" />
                                            <input 
                                                disabled={readOnly}
                                                type="text"
                                                placeholder="Tracking Link (eg. Dunzo/Gmaps)"
                                                value={localOrder.tracking_link || ''}
                                                onChange={e => setLocalOrder({...localOrder, tracking_link: e.target.value})}
                                                className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white placeholder:text-slate-700 focus:ring-2 focus:ring-primary-500 outline-none transition-all pr-12"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <input 
                                                    disabled={readOnly}
                                                    type="text"
                                                    placeholder="Vehicle No."
                                                    value={localOrder.transportation_info?.vehicle || ''}
                                                    onChange={e => setLocalOrder({...localOrder, transportation_info: {...localOrder.transportation_info, vehicle: e.target.value}})}
                                                    className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3.5 text-[10px] font-bold text-white outline-none focus:ring-1 focus:ring-primary-500/50"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <input 
                                                    disabled={readOnly}
                                                    type="text"
                                                    placeholder="EDT (Est. Time)"
                                                    value={localOrder.delivery_time_estimate || ''}
                                                    onChange={e => setLocalOrder({...localOrder, delivery_time_estimate: e.target.value})}
                                                    className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3.5 text-[10px] font-bold text-white outline-none focus:ring-1 focus:ring-primary-500/50"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Internal Operations Notes</label>
                                    <textarea 
                                        disabled={readOnly}
                                        rows={3}
                                        placeholder="Add notes about driver contact, delivery issues, or prep notes..."
                                        value={localOrder.admin_notes || ''}
                                        onChange={e => setLocalOrder({...localOrder, admin_notes: e.target.value})}
                                        className="w-full bg-black/40 border border-white/5 rounded-[1.5rem] px-6 py-5 text-xs text-white placeholder:text-slate-800 focus:ring-2 focus:ring-primary-500 outline-none transition-all resize-none shadow-inner"
                                    />
                                </div>

                                {!readOnly && (
                                    <div className="flex gap-4 pt-6">
                                        <button 
                                            type="button"
                                            onClick={handlePrint}
                                            className="flex-1 flex items-center justify-center gap-3 bg-slate-100 hover:bg-white text-slate-900 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-xl"
                                        >
                                            <Printer size={18} /> Print Card
                                        </button>
                                        <button 
                                            type="submit"
                                            disabled={isSaving}
                                            className="flex-1 flex items-center justify-center gap-3 bg-primary-600 hover:bg-primary-500 text-white py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 shadow-2xl shadow-primary-500/20"
                                        >
                                            {isSaving ? <Clock className="animate-spin" size={18} /> : <Save size={18} />} 
                                            Sync Support Operations
                                        </button>
                                    </div>
                                )}

                                {order.customer_phone && (
                                    <div className="pt-8 border-t border-white/5">
                                        {isIndianNumber(order.customer_phone) ? (
                                            <button 
                                                type="button"
                                                onClick={openWhatsApp}
                                                className="w-full flex items-center justify-center gap-4 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 py-5 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em] transition-all"
                                            >
                                                <MessageCircle size={20} /> Customer Quick Chat
                                            </button>
                                        ) : (
                                            <div className="flex items-center justify-center gap-4 bg-white/5 border border-white/5 text-slate-500 py-5 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em]">
                                                <Phone size={18} /> Call: {order.customer_phone || order.shipping_address?.phone}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </form>
                        </aside>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default BillingCard;

// Add some styles to handle print and custom scrollbar
if (typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.innerHTML = `
        @media print {
            .print-section {
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: 100% !important;
                height: 100% !important;
                z-index: 10000 !important;
                background: white !important;
                color: black !important;
                padding: 1.5cm !important;
            }
            body * { visibility: hidden; }
            .print-section, .print-section * { visibility: visible; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.1); }
    `;
    document.head.appendChild(style);
}

import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Package, Search, Plus, Minus, Save, AlertTriangle } from 'lucide-react';

const StockManagement = () => {
    const { products, updateStock } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [stockAdjustments, setStockAdjustments] = useState<Record<string, { change: number; reason: string }>>({});
    const resolveImageUrl = (url?: string) => {
        if (!url) return '';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        
        let path = url.startsWith('/') ? url : `/${url}`;
        if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
            path = `/media${path}`;
        }
        return `https://testsitesdev.cloud${path}`;
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAdjustmentChange = (productId: string, change: number) => {
        setStockAdjustments({
            ...stockAdjustments,
            [productId]: {
                change,
                reason: stockAdjustments[productId]?.reason || 'Stock update'
            }
        });
    };

    const handleReasonChange = (productId: string, reason: string) => {
        setStockAdjustments({
            ...stockAdjustments,
            [productId]: {
                change: stockAdjustments[productId]?.change || 0,
                reason
            }
        });
    };

    const submitAdjustment = async (productId: string) => {
        const adjustment = stockAdjustments[productId];
        if (!adjustment || adjustment.change === 0) return;

        try {
            await updateStock(productId, adjustment.change, adjustment.reason);
            // Clear adjustment for this product
            const newAdjustments = { ...stockAdjustments };
            delete newAdjustments[productId];
            setStockAdjustments(newAdjustments);
            alert('Stock updated successfully!');
        } catch (err: any) {
            alert(`Error: ${err}`);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Stock Management</h1>
                    <p className="text-slate-400 mt-1">Monitor inventory levels and record stock movements.</p>
                </div>
            </div>

            <div className="flex gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                        type="text"
                        placeholder="Search products by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white/5 border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 text-white"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {filteredProducts.map((product) => {
                    const adjustment = stockAdjustments[product.id || product._id || ''] || { change: 0, reason: '' };
                    const unit = product.unit || 'pcs';
                    const stock = parseFloat(String(product.stock || '0'));
                    const isWarning = stock <= 7 && stock > 5;
                    const isAlert = stock <= 5;
                    const isLowStock = isWarning || isAlert;

                    return (
                        <div key={product.id || product._id} className="glass rounded-[2.5rem] border border-white/10 p-7 flex flex-col lg:flex-row items-center gap-7 group hover:border-primary-500/30 transition-all bg-gradient-to-br from-white/[0.02] to-transparent shadow-xl">
                            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/5 border border-white/10 shrink-0 shadow-inner">
                                {product.images?.[0] ? (
                                    <img src={resolveImageUrl(product.images[0])} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <Package className="w-full h-full p-5 text-slate-700" />
                                )}
                            </div>

                            <div className="flex-1 text-center lg:text-left space-y-1">
                                <h3 className="font-black text-white text-xl tracking-tight">{product.name}</h3>
                                <div className="flex items-center justify-center lg:justify-start gap-4">
                                    <div className="flex items-end gap-1.5">
                                        <span className={`text-4xl font-black tracking-tighter ${isAlert ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-primary-400'}`}>
                                            {stock}
                                        </span>
                                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black mb-1.5 opacity-60">{unit}</span>
                                    </div>
                                    {isLowStock && (
                                        <span className={`flex items-center gap-1.5 text-[9px] px-3 py-1 rounded-full font-black tracking-widest border animate-pulse ${isAlert ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                                            <AlertTriangle size={12} /> {isAlert ? 'CRITICAL STOCK' : 'LOW STOCK ALERT'}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col lg:flex-row items-center gap-5 bg-white/[0.03] p-5 rounded-[2rem] border border-white/5 w-full lg:w-auto shadow-2xl">
                                <div className="flex items-center gap-3 bg-black/40 px-3 py-2 rounded-2xl border border-white/5">
                                    <button
                                        onClick={() => handleAdjustmentChange(product.id || product._id || '', (adjustment.change || 0) - 1)}
                                        className="w-10 h-10 flex items-center justify-center hover:bg-white/10 text-slate-500 hover:text-white rounded-xl transition-all active:scale-90"
                                    >
                                        <Minus size={20} />
                                    </button>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={adjustment.change || 0}
                                        onChange={(e) => handleAdjustmentChange(product.id || product._id || '', parseFloat(e.target.value) || 0)}
                                        className="w-20 bg-transparent text-center font-black text-white outline-none text-lg"
                                    />
                                    <button
                                        onClick={() => handleAdjustmentChange(product.id || product._id || '', (adjustment.change || 0) + 1)}
                                        className="w-10 h-10 flex items-center justify-center hover:bg-white/10 text-slate-500 hover:text-white rounded-xl transition-all active:scale-90"
                                    >
                                        <Plus size={20} />
                                    </button>
                                </div>

                                <input
                                    type="text"
                                    placeholder="Adjustment Reason..."
                                    value={adjustment.reason || ''}
                                    onChange={(e) => handleReasonChange(product.id || product._id || '', e.target.value)}
                                    className="bg-black/40 border border-white/5 rounded-2xl px-6 py-3 text-xs text-white placeholder:text-slate-800 outline-none focus:ring-1 focus:ring-primary-500/50 w-full lg:w-64 italic"
                                />

                                <button
                                    onClick={() => submitAdjustment(product.id || product._id || '')}
                                    disabled={adjustment.change === 0}
                                    className="w-full lg:w-auto flex items-center justify-center gap-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-20 disabled:cursor-not-allowed text-white px-8 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-primary-500/20 active:scale-95"
                                >
                                    <Save size={18} />
                                    <span>Sync Stock</span>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default StockManagement;

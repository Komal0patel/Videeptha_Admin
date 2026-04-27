import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { 
    Search, CheckSquare, Square, 
    Settings2, X, Save, 
    Layers, Tag, Eye, EyeOff, Package,
    AlertCircle, CheckCircle2, Download, Upload, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Product } from '../types';

const BulkProductManager = () => {
    const { 
        products, mainCategories, subCategories, bulkUpdateProducts,
        exportCatalog, importCatalog
    } = useStore();
    
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<string>('all');
    const [isBulkEditorOpen, setIsBulkEditorOpen] = useState(false);
    const resolveImageUrl = (url?: string) => {
        if (!url) return '';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        
        let path = url.startsWith('/') ? url : `/${url}`;
        if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
            path = `/media${path}`;
        }
        return `https://testsitesdev.cloud${path}`;
    };
    
    const [bulkUpdates, setBulkUpdates] = useState<Partial<Product>>({
        main_category_id: '',
        subcategory_id: '',
        is_active: true,
        is_media_hidden: false
    });

    const [isExporting, setIsExporting] = useState(false);
    const [isImporting, setIsImporting] = useState(false);

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = filterCategory === 'all' || p.main_category_id === filterCategory;
            return matchesSearch && matchesCategory;
        });
    }, [products, searchTerm, filterCategory]);

    const toggleSelect = (id: string) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredProducts.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredProducts.map(p => (p.id || p._id)!));
        }
    };

    const handleBulkSave = async () => {
        if (selectedIds.length === 0) return;
        
        const updatesToApply: any = {};
        if (bulkUpdates.main_category_id) updatesToApply.main_category_id = bulkUpdates.main_category_id;
        if (bulkUpdates.subcategory_id) updatesToApply.subcategory_id = bulkUpdates.subcategory_id;
        updatesToApply.is_active = bulkUpdates.is_active;
        updatesToApply.is_media_hidden = bulkUpdates.is_media_hidden;

        try {
            await bulkUpdateProducts(selectedIds, updatesToApply);
            setSelectedIds([]);
            setIsBulkEditorOpen(false);
            alert(`Updated ${selectedIds.length} products successfully!`);
        } catch (err) {
            alert('Failed to apply bulk updates');
        }
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            await exportCatalog();
        } catch (err) {
            alert('Failed to export catalog');
        } finally {
            setIsExporting(false);
        }
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        try {
            const data = await importCatalog(file);
            alert(`Import Complete!\nCreated: ${data.created}\nUpdated: ${data.updated}\nErrors: ${data.errors.length}`);
        } catch (err) {
            alert('Failed to import catalog');
        } finally {
            setIsImporting(false);
        }
    };

    const getCategoryLabels = (p: Product) => {
        const main = mainCategories.find(c => c.id === p.main_category_id || c._id === p.main_category_id);
        const sub = subCategories.find(c => c.id === p.subcategory_id || c._id === p.subcategory_id);
        return { main: main?.name || 'Uncategorized', sub: sub?.name || 'No Sub-cat' };
    };

    return (
        <div className="p-8 pb-32 max-w-[1600px] mx-auto space-y-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 bg-[#080808] p-10 rounded-[3rem] border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/5 blur-[100px] rounded-full -mr-32 -mt-32" />
                <div className="space-y-4 relative z-10">
                    <div className="flex items-center gap-3 text-primary-500">
                        <Settings2 size={20} className="animate-spin-slow" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Operational Efficiency</span>
                    </div>
                    <h1 className="text-6xl font-black text-white tracking-tighter uppercase italic leading-none">Bulk Product Editor</h1>
                    <p className="text-slate-500 text-sm font-medium max-w-sm">Manage hundreds of products in seconds. Select items to perform mass updates.</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 relative z-10">
                    <div className="flex bg-white/5 border border-white/10 rounded-2xl overflow-hidden mr-4">
                        <button 
                            onClick={handleExport}
                            disabled={isExporting}
                            className="flex items-center gap-2 px-6 py-4 hover:bg-white/5 transition-colors border-r border-white/10 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white"
                        >
                            {isExporting ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
                            Export Catalog
                        </button>
                        <label className="flex items-center gap-2 px-6 py-4 hover:bg-white/5 transition-colors cursor-pointer text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white">
                            {isImporting ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
                            Import Updates
                            <input type="file" className="hidden" accept=".xlsx" onChange={handleImport} disabled={isImporting} />
                        </label>
                    </div>

                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 focus-within:text-primary-500" size={18} />
                        <input 
                            type="text"
                            placeholder="Search catalog..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm text-white placeholder:text-slate-700 focus:ring-2 focus:ring-primary-500 outline-none transition-all lg:w-48"
                        />
                    </div>
                    <select 
                        value={filterCategory}
                        onChange={e => setFilterCategory(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-primary-500 outline-none cursor-pointer appearance-none"
                    >
                        <option value="all">All Categories</option>
                        {mainCategories.map(c => <option key={c.id || c._id} value={c.id || c._id}>{c.name}</option>)}
                    </select>
                </div>
            </div>

            {/* Selection Toolbar */}
            <AnimatePresence>
                {selectedIds.length > 0 && (
                    <motion.div 
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 50, opacity: 0 }}
                        className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[150] w-full max-w-2xl px-4"
                    >
                        <div className="bg-primary-600/90 backdrop-blur-xl border border-primary-400/30 rounded-3xl p-4 flex items-center justify-between shadow-2xl shadow-primary-900/50">
                            <div className="flex items-center gap-4 pl-4 border-l-2 border-white/20">
                                <span className="text-4xl font-black text-white leading-none tracking-tighter">{selectedIds.length}</span>
                                <div className="leading-tight">
                                    <p className="text-[10px] font-black text-white uppercase tracking-widest opacity-80 underline decoration-white/30 decoration-2">Products</p>
                                    <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Selected</p>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setSelectedIds([])}
                                    className="px-6 py-3 hover:bg-white/10 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={() => setIsBulkEditorOpen(true)}
                                    className="bg-white text-primary-950 px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                                >
                                    <Settings2 size={16} /> Open Bulk Editor
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Product Table */}
            <div className="bg-[#0A0A0A] border border-white/5 rounded-[3rem] overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse min-w-[1000px]">
                        <thead>
                            <tr className="border-b border-white/5 text-[10px] font-black text-slate-600 uppercase tracking-widest italic bg-white/[0.01]">
                                <th className="px-8 py-8 w-20 text-center cursor-pointer hover:text-white transition-colors" onClick={toggleSelectAll}>
                                    <div className="flex justify-center">
                                        {selectedIds.length === filteredProducts.length && filteredProducts.length > 0 
                                            ? <CheckSquare size={20} className="text-primary-500" /> 
                                            : <Square size={20} />}
                                    </div>
                                </th>
                                <th className="px-8 py-8">Product Details</th>
                                <th className="px-8 py-8">Main Category</th>
                                <th className="px-8 py-8">Subcategory</th>
                                <th className="px-8 py-8 text-center">Status</th>
                                <th className="px-8 py-8 text-center">Media</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-medium text-sm">
                            {filteredProducts.map(product => {
                                const isSelected = selectedIds.includes((product.id || product._id)!);
                                const labels = getCategoryLabels(product);
                                
                                return (
                                    <tr 
                                        key={product.id || product._id}
                                        onClick={() => toggleSelect((product.id || product._id)!)}
                                        className={`group cursor-pointer transition-colors ${isSelected ? 'bg-primary-500/5' : 'hover:bg-white/[0.02]'}`}
                                    >
                                        <td className="px-8 py-6 text-center">
                                            <div className="flex justify-center transition-transform group-hover:scale-110">
                                                {isSelected ? <CheckCircle2 size={22} className="text-primary-500" /> : <Square size={22} className="text-slate-800" />}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex-shrink-0 overflow-hidden relative">
                                                    {product.images?.[0] ? (
                                                        <img src={resolveImageUrl(product.images[0])} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-slate-800 italic"><Package size={20} /></div>
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="text-white text-base tracking-tight font-black uppercase italic line-clamp-1">{product.name}</h4>
                                                    <p className="text-[10px] text-slate-600 tracking-widest font-black uppercase">PRICE: {product.price} USD | STOCK: {product.stock}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-slate-400 font-black italic uppercase tracking-tighter text-xs">
                                            <div className={`px-4 py-2 rounded-xl inline-flex items-center gap-2 ${labels.main !== 'Uncategorized' ? 'bg-white/5 text-primary-400 border border-white/10' : 'bg-red-500/5 text-red-500/50 italic opacity-50'}`}>
                                                <Layers size={14} strokeWidth={1.5} /> {labels.main}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-slate-500 font-bold uppercase tracking-[0.15em] text-[10px]">
                                            <div className="flex items-center gap-2">
                                                <Tag size={12} strokeWidth={1} /> {labels.sub}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${product.is_active ? 'text-emerald-500 bg-emerald-500/10' : 'text-slate-600 bg-white/5'}`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${product.is_active ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`} />
                                                {product.is_active ? 'Visible' : 'Hidden'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            {product.is_media_hidden ? (
                                                <EyeOff size={18} className="mx-auto text-red-500/50" />
                                            ) : (
                                                <Eye size={18} className="mx-auto text-primary-400/50" />
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {filteredProducts.length === 0 && (
                    <div className="p-32 text-center space-y-4">
                        <AlertCircle size={64} className="mx-auto text-slate-800" />
                        <div className="space-y-1">
                            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">No Products Matches</h3>
                            <p className="text-slate-600 text-sm font-medium">Try adjusting your filters or search keywords.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Bulk Editor Modal */}
            <AnimatePresence>
                {isBulkEditorOpen && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsBulkEditorOpen(false)}
                            className="fixed inset-0 bg-black/90 backdrop-blur-md z-[200]"
                        />
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[210] w-full max-w-4xl p-2"
                        >
                            <div className="bg-[#0A0A0A] border border-white/10 rounded-[3rem] p-12 space-y-12 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-12 italic font-black text-[12rem] text-white/[0.02] -mr-8 -mt-16 pointer-events-none select-none uppercase tracking-tighter leading-none">
                                    Edit
                                </div>
                                
                                <div className="flex items-center justify-between relative z-10">
                                    <div className="space-y-1">
                                        <h2 className="text-5xl font-black text-white italic uppercase tracking-tighter">Bulk Actions</h2>
                                        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Applying changes to {selectedIds.length} selected items</p>
                                    </div>
                                    <button onClick={() => setIsBulkEditorOpen(false)} className="bg-white/5 p-4 rounded-full text-slate-500 hover:text-white transition-colors">
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-10 relative z-10">
                                    <div className="space-y-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Set Main Category</label>
                                            <select 
                                                value={bulkUpdates.main_category_id}
                                                onChange={e => setBulkUpdates({...bulkUpdates, main_category_id: e.target.value})}
                                                className="w-full bg-white/5 border border-white/10 rounded-[2rem] px-8 py-5 text-white font-black uppercase text-sm tracking-widest outline-none focus:ring-2 focus:ring-primary-500 appearance-none"
                                            >
                                                <option value="">Leave Unchanged</option>
                                                {mainCategories.map(c => <option key={c.id || c._id} value={c.id || c._id}>{c.name}</option>)}
                                            </select>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Set Subcategory</label>
                                            <select 
                                                value={bulkUpdates.subcategory_id}
                                                onChange={e => setBulkUpdates({...bulkUpdates, subcategory_id: e.target.value})}
                                                className="w-full bg-white/5 border border-white/10 rounded-[2rem] px-8 py-5 text-white font-black uppercase text-sm tracking-widest outline-none focus:ring-2 focus:ring-primary-500 appearance-none"
                                            >
                                                <option value="">Leave Unchanged</option>
                                                {subCategories
                                                    .filter(s => !bulkUpdates.main_category_id || s.main_category_id === bulkUpdates.main_category_id)
                                                    .map(c => <option key={c.id || c._id} value={c.id || c._id}>{c.name}</option>)
                                                }
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="p-8 bg-white/[0.02] rounded-[2.5rem] border border-white/5 space-y-6">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-xs font-black text-white uppercase tracking-widest italic">Product Status</p>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Global Visibility</p>
                                                </div>
                                                <button 
                                                    onClick={() => setBulkUpdates({...bulkUpdates, is_active: !bulkUpdates.is_active})}
                                                    className={`w-14 h-8 rounded-full relative transition-all ${bulkUpdates.is_active ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-800'}`}
                                                >
                                                    <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all ${bulkUpdates.is_active ? 'right-1' : 'left-1'}`} />
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                                <div>
                                                    <p className="text-xs font-black text-white uppercase tracking-widest italic">Media Visibility</p>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Hide empty placeholders</p>
                                                </div>
                                                <button 
                                                    onClick={() => setBulkUpdates({...bulkUpdates, is_media_hidden: !bulkUpdates.is_media_hidden})}
                                                    className={`w-14 h-8 rounded-full relative transition-all ${bulkUpdates.is_media_hidden ? 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-slate-800'}`}
                                                >
                                                    <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all ${bulkUpdates.is_media_hidden ? 'right-1' : 'left-1'}`} />
                                                </button>
                                            </div>
                                        </div>

                                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] px-8 text-center leading-relaxed italic">
                                            Caution: Changes will be applied immediately to <span className="text-white">{selectedIds.length}</span> records in the database.
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-6 relative z-10 flex gap-4">
                                    <button 
                                        onClick={() => setIsBulkEditorOpen(false)}
                                        className="flex-1 bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-widest text-xs py-6 rounded-[2rem] transition-all"
                                    >
                                        Cancel Changes
                                    </button>
                                    <button 
                                        onClick={handleBulkSave}
                                        className="flex-[2] bg-primary-600 hover:bg-primary-500 text-white font-black uppercase tracking-widest text-xs py-6 rounded-[2rem] transition-all active:scale-95 shadow-2xl shadow-primary-500/30 flex items-center justify-center gap-3"
                                    >
                                        <Save size={18} /> Apply Mass Updates
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BulkProductManager;

import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
    Plus, Search, Edit3, Trash2, Image as ImageIcon, 
    X, Save, Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { MainCategory } from '../types';
import { API_BASE } from '../config';

const MainCategoryList = () => {
    const { mainCategories, addMainCategory, updateMainCategory, deleteMainCategory } = useStore();
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Partial<MainCategory> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const resolveImageUrl = (url?: string) => {
        if (!url) return '';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        
        let path = url.startsWith('/') ? url : `/${url}`;
        if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
            path = `/media${path}`;
        }
        return `${API_BASE}${path}`;
    };

    const filteredCategories = mainCategories.filter(cat => 
        cat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleOpenEditor = (category?: MainCategory) => {
        setEditingCategory(category || { name: '', slug: '', description: '', media_url: '', is_active: true, order: 0 });
        setIsEditorOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCategory) return;

        try {
            if (editingCategory.id || editingCategory._id) {
                await updateMainCategory((editingCategory.id || editingCategory._id)!, editingCategory);
            } else {
                await addMainCategory(editingCategory);
            }
            setIsEditorOpen(false);
        } catch (err) {
            alert('Failed to save category');
        }
    };

    return (
        <div className="p-8 pb-32 max-w-[1600px] mx-auto space-y-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-3 text-primary-500">
                        <Layers size={20} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Catalog Architecture</span>
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tighter uppercase italic">Main Categories</h1>
                    <p className="text-slate-500 text-sm font-medium max-w-md">Manage top-level groupings for your premium food catalog.</p>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-primary-500 transition-colors" size={18} />
                        <input 
                            type="text"
                            placeholder="Search categories..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm text-white placeholder:text-slate-700 focus:ring-2 focus:ring-primary-500 outline-none transition-all w-full lg:w-80"
                        />
                    </div>
                    <button 
                        onClick={() => handleOpenEditor()}
                        className="bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:scale-105 active:scale-95 flex items-center gap-3 shadow-2xl shadow-primary-500/20"
                    >
                        <Plus size={18} /> Add Category
                    </button>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {filteredCategories.map((category) => (
                    <motion.div 
                        key={category.id || category._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="group relative bg-[#0A0A0A] border border-white/5 rounded-[2.5rem] overflow-hidden hover:border-primary-500/30 transition-all p-2"
                    >
                        <div className="relative h-48 rounded-[2rem] overflow-hidden bg-white/5">
                            {category.media_url ? (
                                <img src={resolveImageUrl(category.media_url)} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-800">
                                    <ImageIcon size={48} strokeWidth={1.5} />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            <div className="absolute bottom-6 left-6">
                                <h3 className="text-2xl font-black text-white tracking-tight uppercase italic line-clamp-1">{category.name}</h3>
                                <p className="text-[10px] font-bold text-primary-400/80 tracking-widest uppercase">Slug: /{category.slug}</p>
                            </div>
                        </div>

                        <div className="p-6 space-y-6">
                            <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 h-8">
                                {category.description || "No description provided for this category."}
                            </p>

                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${category.is_active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`} />
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        {category.is_active ? 'Active' : 'Draft'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => handleOpenEditor(category)}
                                        className="p-3 hover:bg-primary-500/10 text-slate-400 hover:text-primary-400 rounded-xl transition-all"
                                    >
                                        <Edit3 size={18} />
                                    </button>
                                    <button 
                                        onClick={() => deleteMainCategory((category.id || category._id)!)}
                                        className="p-3 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-xl transition-all"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Sidebar Editor */}
            <AnimatePresence>
                {isEditorOpen && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsEditorOpen(false)}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200]"
                        />
                        <motion.div 
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed right-0 top-0 h-screen w-full max-w-xl bg-[#080808] border-l border-white/5 z-[210] p-10 flex flex-col shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-12">
                                <div>
                                    <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">
                                        {editingCategory?.id || editingCategory?._id ? 'Edit Category' : 'New Category'}
                                    </h2>
                                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Configure Main Categorization</p>
                                </div>
                                <button onClick={() => setIsEditorOpen(false)} className="p-3 hover:bg-white/5 rounded-full text-slate-400 hover:rotate-90 transition-all">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSave} className="flex-1 space-y-8 overflow-y-auto pr-4 custom-scrollbar">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Category Name</label>
                                    <input 
                                        required
                                        type="text"
                                        value={editingCategory?.name}
                                        onChange={e => setEditingCategory(prev => prev ? {...prev, name: e.target.value} : null)}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-white font-bold outline-none focus:ring-2 focus:ring-primary-500"
                                        placeholder="Enter category name..."
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">URL Slug</label>
                                    <input 
                                        required
                                        type="text"
                                        value={editingCategory?.slug}
                                        onChange={e => setEditingCategory(prev => prev ? {...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')} : null)}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-primary-400 font-mono text-sm outline-none focus:ring-2 focus:ring-primary-500"
                                        placeholder="category-slug"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Display Image URL</label>
                                    <div className="flex gap-4">
                                        <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/5 shrink-0 overflow-hidden">
                                            {editingCategory?.media_url ? <img src={resolveImageUrl(editingCategory.media_url)} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-800"><ImageIcon size={20} /></div>}
                                        </div>
                                        <input 
                                            type="text"
                                            value={editingCategory?.media_url}
                                            onChange={e => setEditingCategory(prev => prev ? {...prev, media_url: e.target.value} : null)}
                                            className="flex-1 bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-white text-xs outline-none focus:ring-2 focus:ring-primary-500"
                                            placeholder="Paste image link here..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Description</label>
                                    <textarea 
                                        rows={4}
                                        value={editingCategory?.description}
                                        onChange={e => setEditingCategory(prev => prev ? {...prev, description: e.target.value} : null)}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-white text-sm outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                                        placeholder="Brief categorization details..."
                                    />
                                </div>

                                <div className="flex items-center justify-between p-6 bg-white/[0.02] rounded-3xl border border-white/5">
                                    <div>
                                        <p className="text-xs font-black text-white uppercase tracking-widest">Active Status</p>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Visible on catalog</p>
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={() => setEditingCategory(prev => prev ? {...prev, is_active: !prev.is_active} : null)}
                                        className={`w-14 h-8 rounded-full transition-all relative ${editingCategory?.is_active ? 'bg-primary-500' : 'bg-slate-800'}`}
                                    >
                                        <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all ${editingCategory?.is_active ? 'right-1' : 'left-1'}`} />
                                    </button>
                                </div>

                                <div className="pt-10">
                                    <button 
                                        type="submit"
                                        className="w-full bg-primary-600 hover:bg-primary-500 text-white py-6 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-2xl shadow-primary-500/20 flex items-center justify-center gap-3"
                                    >
                                        <Save size={18} /> Save Main Category
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MainCategoryList;

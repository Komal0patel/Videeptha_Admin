import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
    Plus, Search, Edit3, Trash2, Image as ImageIcon, 
    Tag, X, Save, Link
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { SubCategory } from '../types';
import { API_BASE } from '../config';

const SubCategoryList = () => {
    const { subCategories, mainCategories, addSubCategory, updateSubCategory, deleteSubCategory } = useStore();
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Partial<SubCategory> | null>(null);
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

    const filteredCategories = subCategories.filter(cat => 
        cat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleOpenEditor = (category?: SubCategory) => {
        setEditingCategory(category || { 
            name: '', 
            slug: '', 
            main_category_id: mainCategories[0]?.id || mainCategories[0]?._id || '',
            description: '', 
            media_url: '', 
            is_active: true, 
            order: 0 
        });
        setIsEditorOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCategory) return;

        try {
            if (editingCategory.id || editingCategory._id) {
                await updateSubCategory((editingCategory.id || editingCategory._id)!, editingCategory);
            } else {
                await addSubCategory(editingCategory);
            }
            setIsEditorOpen(false);
        } catch (err) {
            alert('Failed to save subcategory');
        }
    };

    const getMainCategoryName = (id: string) => {
        const cat = mainCategories.find(c => c.id === id || c._id === id);
        return cat?.name || 'Unknown Main Category';
    };

    return (
        <div className="p-8 pb-32 max-w-[1600px] mx-auto space-y-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-3 text-emerald-500">
                        <Tag size={20} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Secondary Mapping</span>
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tighter uppercase italic">Sub Categories</h1>
                    <p className="text-slate-500 text-sm font-medium max-w-md">Fine-tune your catalog hierarchy by mapping sub-types to main categories.</p>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                        <input 
                            type="text"
                            placeholder="Search sub-categories..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm text-white placeholder:text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all w-full lg:w-80"
                        />
                    </div>
                    <button 
                        onClick={() => handleOpenEditor()}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:scale-105 active:scale-95 flex items-center gap-3 shadow-2xl shadow-emerald-500/20"
                    >
                        <Plus size={18} /> Add Subcategory
                    </button>
                </div>
            </div>

            {/* Table-inspired List */}
            <div className="bg-[#0A0A0A] border border-white/5 rounded-[2.5rem] overflow-hidden">
                <div className="grid grid-cols-12 gap-4 px-8 py-6 border-b border-white/5 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                    <div className="col-span-4">Category Name</div>
                    <div className="col-span-3 text-center">Mapped Parent</div>
                    <div className="col-span-2 text-center">Slug</div>
                    <div className="col-span-1 text-center">Status</div>
                    <div className="col-span-2 text-right">Actions</div>
                </div>

                <div className="divide-y divide-white/5 font-bold text-sm">
                    {filteredCategories.map((category) => (
                        <motion.div 
                            key={category.id || category._id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-12 gap-4 px-8 py-6 items-center hover:bg-white/[0.02] transition-colors"
                        >
                            <div className="col-span-4 flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/5 overflow-hidden flex-shrink-0">
                                    {category.media_url ? (
                                        <img src={resolveImageUrl(category.media_url)} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-800"><ImageIcon size={18} /></div>
                                    )}
                                </div>
                                <div>
                                    <h4 className="text-white text-lg tracking-tight uppercase italic">{category.name}</h4>
                                    <p className="text-[10px] text-slate-600 truncate max-w-xs">{category.description || "No description"}</p>
                                </div>
                            </div>

                            <div className="col-span-3 flex justify-center">
                                <div className="flex items-center gap-2 px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-full text-primary-400 text-xs font-black uppercase tracking-tighter italic">
                                    <Link size={12} />
                                    {getMainCategoryName(category.main_category_id)}
                                </div>
                            </div>

                            <div className="col-span-2 text-center text-slate-500 font-mono text-xs">
                                /{category.slug}
                            </div>

                            <div className="col-span-1 flex justify-center">
                                <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${category.is_active ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-slate-800 text-slate-500 border border-white/5'}`}>
                                    {category.is_active ? 'Online' : 'Hidden'}
                                </span>
                            </div>

                            <div className="col-span-2 flex justify-end gap-2">
                                <button 
                                    onClick={() => handleOpenEditor(category)}
                                    className="p-3 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-all"
                                >
                                    <Edit3 size={18} />
                                </button>
                                <button 
                                    onClick={() => deleteSubCategory((category.id || category._id)!)}
                                    className="p-3 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-xl transition-all"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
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
                                        {editingCategory?.id || editingCategory?._id ? 'Edit Sub Category' : 'New Sub Category'}
                                    </h2>
                                    <p className="text-emerald-500 text-xs font-bold uppercase tracking-[0.2em] mt-1">Refining Product Mapping</p>
                                </div>
                                <button onClick={() => setIsEditorOpen(false)} className="p-3 hover:bg-white/5 rounded-full text-slate-400 hover:rotate-90 transition-all">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSave} className="flex-1 space-y-8 overflow-y-auto pr-4 custom-scrollbar">
                                <div className="space-y-4 p-8 bg-amber-500/5 border border-amber-500/10 rounded-3xl">
                                    <label className="text-[10px] font-black text-amber-500/80 uppercase tracking-widest ml-1 flex items-center gap-2">
                                        <Link size={12} /> Parent Main Category
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {mainCategories.map(main => (
                                            <button 
                                                key={main.id || main._id}
                                                type="button"
                                                onClick={() => setEditingCategory({...editingCategory!, main_category_id: (main.id || main._id)!})}
                                                className={`px-4 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${
                                                    editingCategory?.main_category_id === (main.id || main._id) 
                                                    ? 'bg-primary-600 border-primary-500 text-white shadow-xl shadow-primary-600/20' 
                                                    : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10'
                                                }`}
                                            >
                                                {main.name}
                                            </button>
                                        ))}
                                    </div>
                                    {mainCategories.length === 0 && (
                                        <p className="text-xs text-red-400 font-bold italic">No main categories found. Create one first!</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Subcategory Name</label>
                                    <input 
                                        required
                                        type="text"
                                        value={editingCategory?.name}
                                        onChange={e => setEditingCategory({...editingCategory!, name: e.target.value})}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-white font-bold outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
                                        placeholder="e.g., Organic Honey"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">URL Slug</label>
                                    <input 
                                        required
                                        type="text"
                                        value={editingCategory?.slug}
                                        onChange={e => setEditingCategory({...editingCategory!, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-emerald-400 font-mono text-sm outline-none focus:ring-2 focus:ring-emerald-500 shadow-inner"
                                        placeholder="sub-category-slug"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Display Image URL</label>
                                    <input 
                                        type="text"
                                        value={editingCategory?.media_url}
                                        onChange={e => setEditingCategory({...editingCategory!, media_url: e.target.value})}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-white text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                                        placeholder="Link to sub-category image..."
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Description</label>
                                    <textarea 
                                        rows={4}
                                        value={editingCategory?.description}
                                        onChange={e => setEditingCategory({...editingCategory!, description: e.target.value})}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-white text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-none font-medium"
                                        placeholder="Briefly describe what goes in this sub-section..."
                                    />
                                </div>

                                <div className="pt-10">
                                    <button 
                                        type="submit"
                                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-6 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-2xl shadow-emerald-500/20 flex items-center justify-center gap-3"
                                    >
                                        <Save size={18} /> Finalize Sub Category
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

export default SubCategoryList;

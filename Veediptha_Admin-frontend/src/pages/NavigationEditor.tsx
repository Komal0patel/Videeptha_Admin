import { useState, useEffect } from 'react';
import {
    GripVertical,
    Plus,
    Trash2,
    Save,
    Link as LinkIcon,
    ExternalLink,
    FileText,
    ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { cn } from '../utils/cn';
import { Reorder } from 'framer-motion';
import type { NavigationItem } from '../types';

const DEFAULT_NAV_ITEMS: NavigationItem[] = [
    { label: 'Home', link: '/', order: 0, is_active: true },
    { label: 'Products', link: '/products', order: 1, is_active: true },
    { label: 'Our Stories', link: '/page/our-stories', order: 2, is_active: true },
    { label: 'Policies', link: '/policies', order: 3, is_active: true },
];

const NavigationEditor = () => {
    const { navigation, updateNavigation, pages, loading: storeLoading } = useStore();
    const [items, setItems] = useState<NavigationItem[]>([]);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        if (navigation) {
            if (navigation.items && navigation.items.length > 0) {
                setItems([...navigation.items].sort((a, b) => a.order - b.order));
            } else {
                setItems(DEFAULT_NAV_ITEMS);
            }
        }
    }, [navigation]);

    const handleAddItem = () => {
        const newItem: NavigationItem = {
            label: 'New Link',
            link: '/',
            order: items.length,
            is_active: true
        };
        setItems([...items, newItem]);
    };

    const seedDefaults = () => {
        setItems(DEFAULT_NAV_ITEMS);
    };

    const handleRemoveItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleUpdateItem = (index: number, updates: Partial<NavigationItem>) => {
        setItems(items.map((item, i) => i === index ? { ...item, ...updates } : item));
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage(null);
        try {
            await updateNavigation({
                ...navigation!,
                items: items.map((item, idx) => ({ ...item, order: idx }))
            });
            setMessage({ type: 'success', text: 'Navigation updated successfully!' });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Failed to update navigation' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-8 space-y-8">
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/dashboard" className="p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-black text-white font-serif italic">Navigation Manager</h1>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">Manage your website's primary navbar</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className={cn(
                        "flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-3 rounded-2xl transition-all shadow-xl shadow-primary-500/20 font-black uppercase tracking-wider text-xs",
                        saving ? "animate-pulse opacity-50 cursor-not-allowed" : ""
                    )}
                >
                    <Save size={18} />
                    <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
                </button>
            </header>

            {message && (
                <div className={cn(
                    "p-4 rounded-2xl border text-sm font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-4",
                    message.type === 'success' ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-red-500/10 border-red-500/20 text-red-500"
                )}>
                    {message.text}
                </div>
            )}

            <div className="bg-[#0c0f12] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <LinkIcon size={120} />
                </div>

                <div className="relative z-10 space-y-6">
                    {storeLoading ? (
                        <div className="py-20 flex flex-col items-center justify-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4" />
                            <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Loading Navigation...</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center justify-between">
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Menu Structure</h3>
                                <div className="flex gap-2">
                                    {items.length === 0 && (
                                        <button
                                            onClick={seedDefaults}
                                            className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-amber-500 transition-all border border-amber-500/20"
                                        >
                                            Seed Defaults
                                        </button>
                                    )}
                                    <button
                                        onClick={handleAddItem}
                                        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all border border-white/5"
                                    >
                                        <Plus size={14} /> Add Link
                                    </button>
                                </div>
                            </div>

                            <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-3">
                                {items.map((item, index) => (
                                    <Reorder.Item
                                        key={index}
                                        value={item}
                                        className="group relative flex items-center gap-4 bg-slate-900/50 border border-white/5 p-4 rounded-2xl hover:border-primary-500/30 hover:bg-slate-900 transition-all"
                                    >
                                        <GripVertical className="text-slate-700 cursor-grab active:cursor-grabbing shrink-0" size={18} />

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                                            <div className="space-y-1.5">
                                                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest px-1">Label</label>
                                                <input
                                                    type="text"
                                                    value={item.label}
                                                    onChange={(e) => handleUpdateItem(index, { label: e.target.value })}
                                                    className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-2 text-sm text-white focus:ring-1 focus:ring-primary-500 transition-all"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest px-1">Destination</label>
                                                <div className="flex gap-2">
                                                    <div className="relative flex-1">
                                                        <select
                                                            value={item.link.startsWith('/page/') || item.link === '/' || item.link === '/products' || item.link === '/policies' ? item.link : 'custom'}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                if (val !== 'custom') {
                                                                    handleUpdateItem(index, { link: val });
                                                                }
                                                            }}
                                                            className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-2 text-sm text-white focus:ring-1 focus:ring-primary-500 transition-all appearance-none"
                                                        >
                                                            <option value="custom">External URL / Manual Path</option>
                                                            <optgroup label="Created Pages">
                                                                {pages.map(p => (
                                                                    <option key={p.id || p._id} value={`/page/${p.slug}`}>{p.name}</option>
                                                                ))}
                                                            </optgroup>
                                                            <optgroup label="System Pages">
                                                                <option value="/">Home</option>
                                                                <option value="/products">Market</option>
                                                                <option value="/policies">Policies</option>
                                                            </optgroup>
                                                        </select>
                                                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-600">
                                                            <ExternalLink size={12} />
                                                        </div>
                                                    </div>
                                                    {(item.link.startsWith('http') || !item.link.startsWith('/') || (item.link !== '/' && item.link !== '/products' && item.link !== '/policies' && !item.link.startsWith('/page/'))) && (
                                                        <input
                                                            type="text"
                                                            value={item.link}
                                                            onChange={(e) => handleUpdateItem(index, { link: e.target.value })}
                                                            className="flex-[2] bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-primary-400 focus:ring-1 focus:ring-primary-500"
                                                            placeholder="https://... or custom path"
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => handleRemoveItem(index)}
                                            className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all border border-red-500/20"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </Reorder.Item>
                                ))}
                            </Reorder.Group>

                            {items.length === 0 && (
                                <div className="py-20 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[2rem] bg-white/[0.01]">
                                    <LinkIcon className="text-slate-800 mb-4" size={48} />
                                    <p className="text-xs font-black text-slate-500 uppercase tracking-widest text-center">
                                        Your Navbar is Empty<br />
                                        <span className="text-[9px] text-slate-700 mt-2 block">Add items to start building your site structure</span>
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-primary-600/5 border border-primary-500/10 p-6 rounded-3xl">
                    <div className="flex items-center gap-3 mb-4">
                        <FileText className="text-primary-400" size={20} />
                        <h4 className="text-[10px] font-black text-primary-400 uppercase tracking-widest">Page Shortcuts</h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                        Add existing pages directly from the dropdown. New pages will automatically appear in the "Created Pages" list once published.
                    </p>
                </div>
                <div className="bg-amber-400/5 border border-amber-400/10 p-6 rounded-3xl">
                    <div className="flex items-center gap-3 mb-4">
                        <ExternalLink size={20} className="text-amber-400" />
                        <h4 className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Custom Paths</h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                        Use "Custom URL" for external links (e.g., https://instagram.com) or internal special routes (e.g., /checkout).
                    </p>
                </div>
            </div>
        </div>
    );
};

export default NavigationEditor;

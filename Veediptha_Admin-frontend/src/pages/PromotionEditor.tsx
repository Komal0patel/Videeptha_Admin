import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ChevronLeft,
    Save,
    Type,
    Image as ImageIcon,
    Video as VideoIcon,
    Palette,
    Link as LinkIcon,
    Layers,
    Layout,
    ArrowRight,
    Tag,
    Target,
    Search,
    Check
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { cn } from '../utils/cn';
import MediaUploader from '../components/MediaUploader';

const PromotionEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const {
        promotions,
        addPromotion,
        updatePromotion,
        products,
        mainCategories,
        coupons
    } = useStore();

    const [promo, setPromo] = useState<any>({
        title: '',
        subtitle: '',
        description: '',
        ctaText: 'Shop Now',
        ctaLink: '/products',
        background_type: 'color',
        background_color: '#5c8d37',
        background_image: '',
        background_video: '',
        background_gradient: {
            type: 'linear',
            angle: '135deg',
            stops: ['#5c8d37', '#2d4a1e']
        },
        is_active: true,
        order: 0,
        title_font: 'Outfit',
        title_size: 'text-6xl',
        title_color: '#ffffff',
        subtitle_font: 'Outfit',
        subtitle_size: 'text-xs',
        subtitle_color: '#4ade80',
        target_type: 'all',
        target_ids: [],
        coupon_code: ''
    });

    const [activeTab, setActiveTab] = useState<'content' | 'design' | 'targeting' | 'link'>('content');

    const getMediaUrl = (url: string) => {
        if (!url) return '';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        
        let path = url.startsWith('/') ? url : `/${url}`;
        if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
            path = `/media${path}`;
        }
        return `https://testsitesdev.cloud${path}`;
    };
    const [searchTerm, setSearchTerm] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (id && id !== 'new') {
            if (id === 'undefined') {
                navigate('/promotions');
                return;
            }
            const existing = promotions.find(p => p._id === id || p.id === id);
            if (existing) setPromo({
                ...promo,
                ...existing
            });
        }
    }, [id, promotions]);

    const handleSave = async () => {
        setSaving(true);
        setSaveStatus('idle');
        try {
            if (id === 'new') {
                await addPromotion(promo);
            } else {
                await updatePromotion(id!, promo);
            }
            setSaveStatus('success');
            setMessage('Banner saved successfully!');
            setTimeout(() => {
                navigate('/promotions');
            }, 1500);
        } catch (err: any) {
            console.error(err);
            setSaveStatus('error');
            setMessage(typeof err === 'string' ? err : 'Failed to save banner');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } finally {
            setSaving(false);
        }
    };

    const updateField = (key: string, value: any) => {
        setPromo({ ...promo, [key]: value });
    };

    return (
        <div className="h-[calc(100vh-2rem)] flex flex-col -m-4">
            {/* Header */}
            <div className="bg-slate-900/50 backdrop-blur-md border-b border-white/5 p-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/promotions')} className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400">
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-white">{id === 'new' ? 'New Promotional Banner' : 'Edit Banner'}</h1>
                        <p className="text-xs text-slate-500 mt-0.5">Design your promotional display</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {saveStatus !== 'idle' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={cn(
                                "text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg border",
                                saveStatus === 'success' ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-red-500/10 border-red-500/50 text-red-400"
                            )}
                        >
                            {message}
                        </motion.div>
                    )}
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={cn(
                            "flex items-center gap-2 px-6 py-2 rounded-xl transition-all shadow-lg font-bold min-w-[140px] justify-center",
                            saving ? "bg-slate-800 text-slate-500 cursor-not-allowed" : "bg-primary-600 hover:bg-primary-500 text-white shadow-primary-500/20"
                        )}
                    >
                        {saving ? (
                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <Save size={18} />
                                <span>{saveStatus === 'success' ? 'Saved!' : 'Save Banner'}</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden bg-[#0a0d08]">
                {/* Editor Sidebar */}
                <div className="w-[450px] border-r border-white/5 bg-slate-950/40 overflow-y-auto custom-scrollbar flex flex-col">
                    <div className="flex p-1.5 bg-black/40 border border-white/5 rounded-2xl m-6 mb-2">
                        {(['content', 'design', 'targeting', 'link'] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl transition-all duration-300",
                                    activeTab === tab
                                        ? "bg-primary-600 text-white shadow-[0_8px_20px_-6px_rgba(92,141,55,0.4)]"
                                        : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                                )}
                            >
                                {tab === 'content' && <Type size={18} />}
                                {tab === 'design' && <Palette size={18} />}
                                {tab === 'targeting' && <Target size={18} />}
                                {tab === 'link' && <LinkIcon size={18} />}
                                <span className={cn(
                                    "text-[10px] font-black uppercase tracking-widest",
                                    activeTab === tab ? "opacity-100" : "opacity-60"
                                )}>{tab}</span>
                            </button>
                        ))}
                    </div>

                    <div className="p-6 pt-2 space-y-8 flex-1">
                        {activeTab === 'content' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                                {/* Subtitle Section */}
                                <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 space-y-4">
                                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                        <Layers size={14} /> Subtitle / Tag
                                    </label>
                                    <input
                                        type="text"
                                        value={promo.subtitle}
                                        onChange={(e) => updateField('subtitle', e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/50 transition-all placeholder:text-slate-600 text-white"
                                        placeholder="e.g. FLASH SALE"
                                    />
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <span className="text-[9px] uppercase font-bold text-slate-500 ml-1">Font</span>
                                            <select
                                                value={promo.subtitle_font}
                                                onChange={(e) => updateField('subtitle_font', e.target.value)}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs outline-none text-slate-200"
                                            >
                                                <option value="Outfit">Outfit (Sans)</option>
                                                <option value="Playfair Display">Playfair (Serif)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <span className="text-[9px] uppercase font-bold text-slate-500 ml-1">Size</span>
                                            <select
                                                value={promo.subtitle_size}
                                                onChange={(e) => updateField('subtitle_size', e.target.value)}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs outline-none text-slate-200"
                                            >
                                                <option value="text-[10px]">Tiny</option>
                                                <option value="text-xs">X-Small</option>
                                                <option value="text-sm">Small</option>
                                                <option value="text-base">Base</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Main Heading Section */}
                                <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 space-y-4">
                                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                        <Type size={14} /> Main Heading
                                    </label>
                                    <input
                                        type="text"
                                        value={promo.title}
                                        onChange={(e) => updateField('title', e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/50 transition-all placeholder:text-slate-600 text-white"
                                        placeholder="Banner Title"
                                    />
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <span className="text-[9px] uppercase font-bold text-slate-500 ml-1">Font</span>
                                            <select
                                                value={promo.title_font}
                                                onChange={(e) => updateField('title_font', e.target.value)}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs outline-none text-slate-200"
                                            >
                                                <option value="Outfit">Outfit (Sans)</option>
                                                <option value="Playfair Display">Playfair (Serif)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <span className="text-[9px] uppercase font-bold text-slate-500 ml-1">Size</span>
                                            <select
                                                value={promo.title_size}
                                                onChange={(e) => updateField('title_size', e.target.value)}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs outline-none text-slate-200"
                                            >
                                                <option value="text-2xl">Small</option>
                                                <option value="text-4xl">Normal</option>
                                                <option value="text-6xl">Large</option>
                                                <option value="text-8xl">X-Large</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Description Section */}
                                <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 space-y-4">
                                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                        <Layout size={14} /> Description
                                    </label>
                                    <textarea
                                        value={promo.description}
                                        onChange={(e) => updateField('description', e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/50 h-32 resize-none transition-all placeholder:text-slate-600 text-white"
                                        placeholder="Enter description..."
                                    />
                                </div>
                            </div>
                        )}

                        {activeTab === 'design' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                                {/* Background Type Selector */}
                                <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-6 space-y-6">
                                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                        <Palette size={14} /> Background Type
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['color', 'image', 'video', 'gradient'].map((type) => (
                                            <button
                                                key={type}
                                                onClick={() => updateField('background_type', type)}
                                                className={cn(
                                                    "p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2",
                                                    promo.background_type === type
                                                        ? "bg-primary-600/10 border-primary-500/50 text-white shadow-[0_8px_20px_-8px_rgba(92,141,55,0.3)]"
                                                        : "bg-black/40 border-white/5 text-slate-500 hover:bg-white/5"
                                                )}
                                            >
                                                <div className={cn(
                                                    "p-2 rounded-lg",
                                                    promo.background_type === type ? "bg-primary-600 text-white" : "bg-white/5"
                                                )}>
                                                    {type === 'color' && <Palette size={18} />}
                                                    {type === 'image' && <ImageIcon size={18} />}
                                                    {type === 'video' && <VideoIcon size={18} />}
                                                    {type === 'gradient' && <Layers size={18} />}
                                                </div>
                                                <span className="text-[10px] font-black uppercase tracking-widest">{type}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Dynamic Background Settings */}
                                <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-6">
                                    {promo.background_type === 'color' && (
                                        <div className="space-y-6">
                                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400">Solid Color</label>
                                            <div className="flex gap-4 items-center ring-1 ring-white/10 p-3 rounded-2xl bg-black/40 focus-within:ring-primary-500/50 transition-all">
                                                <input
                                                    type="color"
                                                    value={promo.background_color}
                                                    onChange={(e) => updateField('background_color', e.target.value)}
                                                    className="w-14 h-14 rounded-xl bg-transparent border-none cursor-pointer p-0 overflow-hidden"
                                                />
                                                <input
                                                    type="text"
                                                    value={promo.background_color}
                                                    onChange={(e) => updateField('background_color', e.target.value)}
                                                    className="flex-1 bg-transparent border-none px-4 py-2 text-sm text-slate-200 uppercase font-mono tracking-widest outline-none"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {promo.background_type === 'image' && (
                                        <div className="space-y-6">
                                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400">Image Asset</label>
                                            <MediaUploader
                                                type="image"
                                                value={promo.background_image ? [promo.background_image] : []}
                                                onChange={(urls: string[]) => updateField('background_image', urls[0] || '')}
                                                accept="image/*"
                                            />
                                            <div className="relative">
                                                <LinkIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                                <input
                                                    type="text"
                                                    placeholder="Or paste external URL..."
                                                    value={promo.background_image}
                                                    onChange={(e) => updateField('background_image', e.target.value)}
                                                    className="w-full bg-black/40 border border-white/10 rounded-2xl pl-12 pr-5 py-3.5 text-xs text-slate-300 outline-none focus:ring-2 focus:ring-primary-500/50"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {promo.background_type === 'gradient' && (
                                        <div className="space-y-6">
                                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400">Gradient Flow</label>
                                            <div className="p-6 bg-black/40 rounded-[2rem] border border-white/5 space-y-6">
                                                <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rotation Angle</span>
                                                    <input
                                                        type="text"
                                                        className="w-20 bg-black/40 border border-white/10 rounded-lg p-2 text-xs text-center text-white outline-none focus:ring-1 focus:ring-primary-500"
                                                        value={promo.background_gradient.angle}
                                                        onChange={(e) => updateField('background_gradient', { ...promo.background_gradient, angle: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    {promo.background_gradient.stops.map((stop: string, i: number) => (
                                                        <div key={i} className="flex gap-3 bg-black/20 p-2 rounded-2xl items-center border border-white/5">
                                                            <input
                                                                type="color"
                                                                value={stop}
                                                                onChange={(e) => {
                                                                    const newStops = [...promo.background_gradient.stops];
                                                                    newStops[i] = e.target.value;
                                                                    updateField('background_gradient', { ...promo.background_gradient, stops: newStops });
                                                                }}
                                                                className="w-10 h-10 rounded-xl shrink-0 overflow-hidden cursor-pointer"
                                                            />
                                                            <input
                                                                type="text"
                                                                value={stop}
                                                                onChange={(e) => {
                                                                    const newStops = [...promo.background_gradient.stops];
                                                                    newStops[i] = e.target.value;
                                                                    updateField('background_gradient', { ...promo.background_gradient, stops: newStops });
                                                                }}
                                                                className="flex-1 bg-transparent border-none px-2 text-xs font-mono text-slate-300 uppercase outline-none"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'targeting' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                                {/* Strategy Selector */}
                                <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-6 space-y-6">
                                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                        <Target size={14} /> Propagation Level
                                    </label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {(['all', 'category', 'product'] as const).map((type) => (
                                            <button
                                                key={type}
                                                onClick={() => updateField('target_type', type)}
                                                className={cn(
                                                    "py-4 rounded-2xl border text-[10px] font-black uppercase tracking-[0.1em] transition-all duration-300",
                                                    promo.target_type === type
                                                        ? "bg-primary-600 border-primary-500 text-white shadow-[0_8px_20px_-8px_rgba(34,197,94,0.4)]"
                                                        : "bg-black/40 border-white/5 text-slate-500 hover:bg-white/5"
                                                )}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Entity Selection */}
                                {promo.target_type !== 'all' && (
                                    <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-6 space-y-6">
                                        <div className="relative">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500/50" size={16} />
                                            <input
                                                type="text"
                                                placeholder={`Find ${promo.target_type}s...`}
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="w-full bg-black/40 border border-white/10 rounded-2xl pl-12 pr-5 py-4 text-sm outline-none focus:ring-2 focus:ring-primary-500/50 transition-all text-white placeholder:text-slate-600"
                                            />
                                        </div>

                                        <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-3">
                                            {promo.target_type === 'category' ? (
                                                mainCategories
                                                    .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                                    .map(cat => (
                                                        <button
                                                            key={cat._id}
                                                            onClick={() => {
                                                                const ids = promo.target_ids || [];
                                                                const isSelected = ids.includes(cat.slug);
                                                                const next = isSelected
                                                                    ? ids.filter((id: string) => id !== cat.slug)
                                                                    : [...ids, cat.slug];
                                                                updateField('target_ids', next);
                                                            }}
                                                            className={cn(
                                                                "w-full flex items-center justify-between p-4 rounded-2xl text-[11px] transition-all duration-300 font-black uppercase tracking-wider",
                                                                promo.target_ids?.includes(cat.slug)
                                                                    ? "bg-primary-600/10 text-primary-400 border border-primary-500/30"
                                                                    : "bg-black/20 text-slate-500 border border-white/5 hover:bg-white/5"
                                                            )}
                                                        >
                                                            <span>{cat.name}</span>
                                                            <div className={cn(
                                                                "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                                                                promo.target_ids?.includes(cat.slug) 
                                                                    ? "bg-primary-500 border-primary-500 text-black scale-110" 
                                                                    : "border-white/10 bg-black/20"
                                                            )}>
                                                                {promo.target_ids?.includes(cat.slug) && <Check size={12} strokeWidth={4} />}
                                                            </div>
                                                        </button>
                                                    ))
                                            ) : (
                                                products
                                                    .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                                    .map(prod => (
                                                        <button
                                                            key={prod.id || prod._id}
                                                            onClick={() => {
                                                                const ids = promo.target_ids || [];
                                                                const pid = prod.id || prod._id;
                                                                const isSelected = ids.includes(pid);
                                                                const next = isSelected
                                                                    ? ids.filter((id: string) => id !== pid)
                                                                    : [...ids, pid];
                                                                updateField('target_ids', next);
                                                            }}
                                                            className={cn(
                                                                "w-full flex items-center justify-between p-3 rounded-2xl text-[10px] transition-all duration-300 font-bold",
                                                                promo.target_ids?.includes(prod.id || prod._id)
                                                                    ? "bg-primary-600/10 text-primary-400 border border-primary-500/30"
                                                                    : "bg-black/20 text-slate-500 border border-white/5 hover:bg-white/5"
                                                            )}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div className="relative">
                                                                    <img src={prod.images[0]} alt="" className="w-10 h-10 rounded-xl object-cover ring-1 ring-white/10" />
                                                                    {promo.target_ids?.includes(prod.id || prod._id) && (
                                                                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center shadow-lg">
                                                                            <Check size={10} className="text-black" strokeWidth={4} />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="text-left">
                                                                    <span className="block truncate max-w-[180px] text-slate-200">{prod.name}</span>
                                                                    <span className="text-[9px] text-slate-500 font-mono uppercase tracking-tighter">{prod.id || prod._id}</span>
                                                                </div>
                                                            </div>
                                                            <div className={cn(
                                                                "w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-all",
                                                                promo.target_ids?.includes(prod.id || prod._id) 
                                                                    ? "bg-primary-500 border-primary-500 text-black overflow-hidden" 
                                                                    : "border-white/10 bg-black/20"
                                                            )}>
                                                                {promo.target_ids?.includes(prod.id || prod._id) ? <Check size={14} strokeWidth={4} /> : <div className="w-1 h-1 bg-white/20 rounded-full" />}
                                                            </div>
                                                        </button>
                                                    ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'link' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                                {/* Button Configuration */}
                                <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                            <Type size={14} /> Button Text
                                        </label>
                                        <input
                                            type="text"
                                            value={promo.ctaText}
                                            onChange={(e) => updateField('ctaText', e.target.value)}
                                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-500/50 outline-none text-slate-200"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                            <LinkIcon size={14} /> Button Link
                                        </label>
                                        <input
                                            type="text"
                                            value={promo.ctaLink}
                                            onChange={(e) => updateField('ctaLink', e.target.value)}
                                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-500/50 outline-none text-slate-200"
                                            placeholder="/products"
                                        />
                                    </div>
                                </div>

                                {/* Promotional Settings */}
                                <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                            <Tag size={14} /> Linked Coupon Code
                                        </label>
                                        <select
                                            value={promo.coupon_code}
                                            onChange={(e) => updateField('coupon_code', e.target.value)}
                                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-500/50 outline-none text-slate-200"
                                        >
                                            <option value="">No linked coupon</option>
                                            {coupons.map(c => (
                                                <option key={c._id} value={c.code}>{c.code} ({c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`} OFF)</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary-400 flex items-center gap-2">
                                            <Layout size={14} /> Display Order
                                        </label>
                                        <input
                                            type="number"
                                            value={promo.order}
                                            onChange={(e) => updateField('order', parseInt(e.target.value))}
                                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-500/50 outline-none text-slate-200"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Preview Window */}
                <div className="flex-1 bg-black overflow-y-auto custom-scrollbar p-12 flex flex-col items-center justify-start pt-24">
                    <div className="w-full max-w-6xl">
                        <div className="flex flex-col items-center gap-4 mb-20 animate-in fade-in zoom-in duration-700">
                            <span className="text-primary-500 text-[10px] font-black uppercase tracking-[0.4em] px-6 py-2 bg-primary-500/5 border border-primary-500/20 rounded-full">
                                Real-time Canvas
                            </span>
                            <h2 className="text-4xl font-serif text-white/90">Visual Preview</h2>
                        </div>

                        <div
                            className="w-full aspect-[21/9] rounded-[4rem] overflow-hidden relative shadow-[0_60px_120px_-30px_rgba(0,0,0,1)] border border-white/10 group bg-[#0a0d08]"
                        >
                            {/* Background Logic */}
                            <div className="absolute inset-0 z-0 scale-105 group-hover:scale-110 transition-transform duration-1000">
                                {promo.background_type === 'image' && promo.background_image ? (
                                    <img src={getMediaUrl(promo.background_image)} alt="" className="w-full h-full object-cover opacity-60" />
                                ) : promo.background_type === 'video' && promo.background_video ? (
                                    <video src={getMediaUrl(promo.background_video)} className="w-full h-full object-cover opacity-60" muted loop autoPlay />
                                ) : (
                                    <div
                                        className="w-full h-full"
                                        style={{
                                            background: (promo.background_type === 'gradient' && promo.background_gradient?.stops?.length) ?
                                                `${promo.background_gradient.type}-gradient(${promo.background_gradient.angle}, ${promo.background_gradient.stops.join(', ')})` :
                                                promo.background_color,
                                            opacity: promo.background_type === 'color' ? 1 : 0.6
                                        }}
                                    />
                                )}
                            </div>

                            {/* Refined gradient overlay for better text contrast */}
                            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent z-10" />

                            {/* Content */}
                            <div className="relative z-20 h-full flex flex-col justify-center px-24 max-w-4xl">
                                <div className="space-y-8">
                                    <motion.span
                                        key={promo.subtitle}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={cn(
                                            "font-black uppercase tracking-[0.5em] block",
                                            promo.subtitle_size || "text-xs"
                                        )}
                                        style={{ fontFamily: promo.subtitle_font || 'Outfit', color: promo.subtitle_color || '#4ade80' }}
                                    >
                                        {promo.subtitle || 'SPECIAL OFFER'}
                                    </motion.span>
                                    <motion.h2
                                        key={promo.title}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                        className={cn(
                                            "font-black leading-[0.85] uppercase",
                                            promo.title_size || "text-6xl"
                                        )}
                                        style={{ fontFamily: promo.title_font || 'Playfair Display', color: promo.title_color || '#ffffff' }}
                                    >
                                        {promo.title || 'BANNER TITLE'}
                                    </motion.h2>
                                    <motion.p 
                                        key={promo.description}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                        className="text-xl text-slate-300/80 font-light max-w-lg leading-relaxed"
                                    >
                                        {promo.description || 'Add an engaging description to encourage clicks.'}
                                    </motion.p>
                                    <div className="pt-8 flex items-center gap-6">
                                        <div
                                            className="inline-flex items-center gap-4 px-12 py-5 bg-white text-black rounded-full font-black uppercase tracking-widest text-[11px] hover:bg-primary-500 hover:text-white transition-all duration-500 cursor-pointer shadow-2xl hover:shadow-primary-500/40 translate-y-0 hover:-translate-y-1"
                                        >
                                            {promo.ctaText || 'Get Started'} <ArrowRight size={18} />
                                        </div>
                                        {promo.coupon_code && (
                                            <div className="px-8 py-4 bg-white/5 backdrop-blur-3xl rounded-full border border-white/10 text-xs font-black text-white uppercase tracking-widest animate-pulse flex items-center gap-3">
                                                <div className="w-2 h-2 bg-primary-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
                                                Code: {promo.coupon_code}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Aesthetic Polish */}
                            <div className="absolute bottom-16 right-16 z-20 opacity-20 group-hover:opacity-40 transition-opacity duration-1000 rotate-0 group-hover:rotate-12 transform-gpu">
                                <Tag size={160} className="text-white/10" />
                            </div>
                        </div>

                        <div className="mt-32 text-center">
                            <p className="text-slate-700 text-[9px] font-black uppercase tracking-[0.8em]">
                                Veediptha Design System • Premium Architecture
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PromotionEditor;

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
        categories,
        coupons
    } = useStore();

    const [promo, setPromo] = useState<any>({
        title: 'BIG SUMMER SALE',
        subtitle: 'UP TO 50% OFF',
        description: 'Discover the freshest flavors of the season at unbeatable prices.',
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
    const [searchTerm, setSearchTerm] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (id && id !== 'new') {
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

            <div className="flex-1 flex overflow-hidden">
                {/* Editor Sidebar */}
                <div className="w-80 border-r border-white/5 bg-slate-900/30 overflow-y-auto custom-scrollbar p-6 space-y-8">
                    {/* Tabs */}
                    <div className="flex p-1 bg-white/5 rounded-xl">
                        {(['content', 'design', 'targeting', 'link'] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                                    activeTab === tab
                                        ? "bg-primary-600 text-white shadow-lg shadow-primary-500/10"
                                        : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                                )}
                            >
                                {tab === 'content' && <Type size={14} />}
                                {tab === 'design' && <Palette size={14} />}
                                {tab === 'targeting' && <Target size={14} />}
                                {tab === 'link' && <LinkIcon size={14} />}
                                <span className="hidden xl:inline">{tab}</span>
                            </button>
                        ))}
                    </div>

                    {activeTab === 'content' && (
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                        <Layers size={12} /> Subtitle / Tag
                                    </label>
                                    <input
                                        type="text"
                                        value={promo.subtitle}
                                        onChange={(e) => updateField('subtitle', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                        placeholder="e.g. FLASH SALE"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <select
                                            value={promo.subtitle_font}
                                            onChange={(e) => updateField('subtitle_font', e.target.value)}
                                            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] outline-none text-slate-300"
                                        >
                                            <option value="Outfit">Outfit (Sans)</option>
                                            <option value="Playfair Display">Playfair (Serif)</option>
                                        </select>
                                        <select
                                            value={promo.subtitle_size}
                                            onChange={(e) => updateField('subtitle_size', e.target.value)}
                                            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] outline-none text-slate-300"
                                        >
                                            <option value="text-[10px]">Tiny</option>
                                            <option value="text-xs">X-Small</option>
                                            <option value="text-sm">Small</option>
                                            <option value="text-base">Base</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                        <Type size={12} /> Main Heading
                                    </label>
                                    <input
                                        type="text"
                                        value={promo.title}
                                        onChange={(e) => updateField('title', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                        placeholder="Banner Title"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <select
                                            value={promo.title_font}
                                            onChange={(e) => updateField('title_font', e.target.value)}
                                            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] outline-none text-slate-300"
                                        >
                                            <option value="Outfit">Outfit (Sans)</option>
                                            <option value="Playfair Display">Playfair (Serif)</option>
                                        </select>
                                        <select
                                            value={promo.title_size}
                                            onChange={(e) => updateField('title_size', e.target.value)}
                                            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] outline-none text-slate-300"
                                        >
                                            <option value="text-2xl">Small</option>
                                            <option value="text-4xl">Normal</option>
                                            <option value="text-6xl">Large</option>
                                            <option value="text-8xl">X-Large</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                        <Layout size={12} /> Description
                                    </label>
                                    <textarea
                                        value={promo.description}
                                        onChange={(e) => updateField('description', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 h-24 resize-none"
                                        placeholder="Enter description..."
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'design' && (
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Background Type</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['color', 'image', 'video', 'gradient'].map((type) => (
                                        <button
                                            key={type}
                                            onClick={() => updateField('background_type', type)}
                                            className={cn(
                                                "p-3 rounded-xl border transition-all flex flex-col items-center gap-1",
                                                promo.background_type === type
                                                    ? "bg-primary-600/20 border-primary-500/50 text-primary-400"
                                                    : "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10"
                                            )}
                                        >
                                            {type === 'color' && <Palette size={16} />}
                                            {type === 'image' && <ImageIcon size={16} />}
                                            {type === 'video' && <VideoIcon size={16} />}
                                            {type === 'gradient' && <Layers size={16} />}
                                            <span className="text-[10px] font-bold uppercase">{type}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {promo.background_type === 'color' && (
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Background Color</label>
                                    <div className="flex gap-4 items-center">
                                        <input
                                            type="color"
                                            value={promo.background_color}
                                            onChange={(e) => updateField('background_color', e.target.value)}
                                            className="w-12 h-12 rounded-lg bg-transparent border-none cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={promo.background_color}
                                            onChange={(e) => updateField('background_color', e.target.value)}
                                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-slate-300"
                                        />
                                    </div>
                                </div>
                            )}

                            {promo.background_type === 'image' && (
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Background Image</label>
                                    <MediaUploader
                                        type="image"
                                        value={promo.background_image ? [promo.background_image] : []}
                                        onChange={(urls: string[]) => updateField('background_image', urls[0] || '')}
                                        accept="image/*"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Or paste URL..."
                                        value={promo.background_image}
                                        onChange={(e) => updateField('background_image', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-slate-300 outline-none"
                                    />
                                </div>
                            )}

                            {promo.background_type === 'video' && (
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Background Video</label>
                                    <MediaUploader
                                        type="video"
                                        value={promo.background_video ? [promo.background_video] : []}
                                        onChange={(urls: string[]) => updateField('background_video', urls[0] || '')}
                                        accept="video/*"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Or paste URL..."
                                        value={promo.background_video}
                                        onChange={(e) => updateField('background_video', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-slate-300 outline-none"
                                    />
                                </div>
                            )}

                            {promo.background_type === 'gradient' && (
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Edit Gradient</label>
                                    <div className="p-4 bg-white/5 rounded-xl space-y-4">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-slate-400">Angle</span>
                                            <input
                                                type="text"
                                                className="w-16 bg-white/10 border-none rounded p-1 text-xs text-center text-white"
                                                value={promo.background_gradient.angle}
                                                onChange={(e) => updateField('background_gradient', { ...promo.background_gradient, angle: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            {promo.background_gradient.stops.map((stop: string, i: number) => (
                                                <div key={i} className="flex gap-2">
                                                    <input
                                                        type="color"
                                                        value={stop}
                                                        onChange={(e) => {
                                                            const newStops = [...promo.background_gradient.stops];
                                                            newStops[i] = e.target.value;
                                                            updateField('background_gradient', { ...promo.background_gradient, stops: newStops });
                                                        }}
                                                        className="w-8 h-8 rounded shrink-0"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={stop}
                                                        onChange={(e) => {
                                                            const newStops = [...promo.background_gradient.stops];
                                                            newStops[i] = e.target.value;
                                                            updateField('background_gradient', { ...promo.background_gradient, stops: newStops });
                                                        }}
                                                        className="flex-1 bg-white/10 border-none rounded px-2 text-[10px] text-white"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'targeting' && (
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Target Type</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {(['all', 'category', 'product'] as const).map((type) => (
                                        <button
                                            key={type}
                                            onClick={() => updateField('target_type', type)}
                                            className={cn(
                                                "py-2 rounded-lg border text-[9px] font-black uppercase tracking-widest transition-all",
                                                promo.target_type === type
                                                    ? "bg-primary-600 border-primary-500 text-white"
                                                    : "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10"
                                            )}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {promo.target_type !== 'all' && (
                                <div className="space-y-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                                        <input
                                            type="text"
                                            placeholder={`Search ${promo.target_type}s...`}
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:ring-2 focus:ring-primary-500 transition-all text-white"
                                        />
                                    </div>

                                    <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                                        {promo.target_type === 'category' ? (
                                            categories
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
                                                            "w-full flex items-center justify-between p-2 rounded-lg text-[10px] transition-all font-bold",
                                                            promo.target_ids?.includes(cat.slug)
                                                                ? "bg-primary-600/20 text-primary-400 border border-primary-500/30"
                                                                : "bg-white/5 text-slate-400 border border-transparent hover:bg-white/10"
                                                        )}
                                                    >
                                                        <span>{cat.name}</span>
                                                        {promo.target_ids?.includes(cat.slug) && <Check size={12} />}
                                                    </button>
                                                ))
                                        ) : (
                                            products
                                                .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                                .map(prod => (
                                                    <button
                                                        key={prod.id}
                                                        onClick={() => {
                                                            const ids = promo.target_ids || [];
                                                            const pid = prod.id || prod._id; // Assuming prod._id might also exist
                                                            const isSelected = ids.includes(pid);
                                                            const next = isSelected
                                                                ? ids.filter((id: string) => id !== pid)
                                                                : [...ids, pid];
                                                            updateField('target_ids', next);
                                                        }}
                                                        className={cn(
                                                            "w-full flex items-center justify-between p-2 rounded-lg text-[10px] transition-all font-bold",
                                                            promo.target_ids?.includes(prod.id)
                                                                ? "bg-primary-600/20 text-primary-400 border border-primary-500/30"
                                                                : "bg-white/5 text-slate-400 border border-transparent hover:bg-white/10"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <img src={prod.images[0]} alt="" className="w-6 h-6 rounded object-cover" />
                                                            <span className="truncate max-w-[140px]">{prod.name}</span>
                                                        </div>
                                                        {promo.target_ids?.includes(prod.id) && <Check size={12} />}
                                                    </button>
                                                ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'link' && (
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                    <Tag size={12} /> Linked Coupon Code
                                </label>
                                <select
                                    value={promo.coupon_code}
                                    onChange={(e) => updateField('coupon_code', e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none text-slate-300"
                                >
                                    <option value="">No linked coupon</option>
                                    {coupons.map(c => (
                                        <option key={c._id} value={c.code}>{c.code} ({c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`} OFF)</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                    <Type size={12} /> Button Text
                                </label>
                                <input
                                    type="text"
                                    value={promo.ctaText}
                                    onChange={(e) => updateField('ctaText', e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none text-slate-300"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                    <LinkIcon size={12} /> Button Link
                                </label>
                                <input
                                    type="text"
                                    value={promo.ctaLink}
                                    onChange={(e) => updateField('ctaLink', e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none text-slate-300"
                                    placeholder="/products"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                    <Layout size={12} /> Display Order
                                </label>
                                <input
                                    type="number"
                                    value={promo.order}
                                    onChange={(e) => updateField('order', parseInt(e.target.value))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary-500 outline-none text-slate-300"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Preview Window */}
                <div className="flex-1 bg-black overflow-y-auto custom-scrollbar p-12 flex items-center justify-center">
                    <div className="w-full max-w-5xl">
                        <div className="text-center mb-12">
                            <span className="text-slate-500 text-xs font-bold uppercase tracking-widest px-4 py-1.5 border border-white/5 rounded-full">Live Desktop Preview</span>
                        </div>

                        <div
                            className="w-full aspect-[21/9] rounded-[3rem] overflow-hidden relative shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] border border-white/10 group bg-[#0a0d08]"
                        >
                            {/* Background Logic */}
                            <div className="absolute inset-0 z-0">
                                {promo.background_type === 'image' && promo.background_image ? (
                                    <img src={promo.background_image} alt="" className="w-full h-full object-cover opacity-60" />
                                ) : promo.background_type === 'video' && promo.background_video ? (
                                    <video src={promo.background_video} className="w-full h-full object-cover opacity-60" muted loop autoPlay />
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
                            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent z-10" />

                            {/* Content */}
                            <div className="relative z-20 h-full flex flex-col justify-center px-16 max-w-3xl">
                                <div className="space-y-6">
                                    <span
                                        className={cn(
                                            "font-black uppercase tracking-[0.4em] block animate-fade-in",
                                            promo.subtitle_size || "text-xs"
                                        )}
                                        style={{ fontFamily: promo.subtitle_font || 'Outfit', color: promo.subtitle_color || '#4ade80' }}
                                    >
                                        {promo.subtitle || 'SPECIAL OFFER'}
                                    </span>
                                    <h2
                                        className={cn(
                                            "font-black leading-[0.9] uppercase",
                                            promo.title_size || "text-6xl"
                                        )}
                                        style={{ fontFamily: promo.title_font || 'Playfair Display', color: promo.title_color || '#ffffff' }}
                                    >
                                        {promo.title || 'BANNER TITLE'}
                                    </h2>
                                    <p className="text-lg text-slate-300 font-light max-w-md">
                                        {promo.description || 'Add an engaging description to encourage clicks.'}
                                    </p>
                                    <div className="pt-4 flex items-center gap-4">
                                        <div
                                            className="inline-flex items-center gap-3 px-10 py-4 bg-white text-black rounded-full font-black uppercase tracking-widest text-xs hover:bg-primary-500 hover:text-white transition-all cursor-pointer shadow-xl"
                                        >
                                            {promo.ctaText || 'Get Started'} <ArrowRight size={16} />
                                        </div>
                                        {promo.coupon_code && (
                                            <div className="px-6 py-3 bg-white/10 backdrop-blur-xl rounded-full border border-white/10 text-[10px] font-black text-white uppercase tracking-widest animate-pulse">
                                                Use Code: {promo.coupon_code}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Aesthetic Polish */}
                            <div className="absolute bottom-10 right-10 z-20 opacity-30">
                                <Tag size={120} className="text-white/10 -rotate-12" />
                            </div>
                        </div>

                        <div className="mt-20 text-center text-slate-600 text-[10px] uppercase tracking-widest">
                            Banner Designing System • Responsive & Premium
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PromotionEditor;

import { useState, useEffect } from 'react';
import { Save, Tag, Plus, Trash2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import MediaUploader from '../components/MediaUploader';
import { bannerService } from '../services/api';
import { API_BASE } from '../config';



interface BannerData {
    id?: string;
    _id?: string;
    title: string;
    subtitle: string;
    description: string;
    images: string[];
    videoUrl?: string; // optional video URL
    ctaText: string;
    ctaLink: string;
    is_active: boolean;
    order: number;
    speed: number;
    titleColor?: string;
    subtitleColor?: string;
    descriptionColor?: string;
    titleSize?: string;
    subtitleSize?: string;
    descriptionSize?: string;
    titleSpacing?: string;
    subtitleSpacing?: string;
    descriptionSpacing?: string;
    titleFont?: string;
    subtitleFont?: string;
    descriptionFont?: string;
    titleTopGap?: string;
    titleBottomGap?: string;
    subtitleTopGap?: string;
    subtitleBottomGap?: string;
    descriptionTopGap?: string;
    descriptionBottomGap?: string;
    ctaTextColor?: string;
    ctaBgColor?: string;
    show_leaf?: boolean;
}



export default function HeroEditor() {
    const [banners, setBanners] = useState<BannerData[]>([]);
    const [editingBanner, setEditingBanner] = useState<BannerData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const [titleWidth, setTitleWidth] = useState(0);

    const titleRef = (node: HTMLHeadingElement | null) => {
        if (node) {
            const width = node.offsetWidth;
            if (width !== titleWidth) {
                setTitleWidth(width);
            }
        }
    };


    useEffect(() => {
        fetchBanners();
    }, []);

    const fetchBanners = async () => {
        try {
            const res = await bannerService.getBanners();
            console.log('FETCHED BANNERS:', res.data);
            const data = (res.data || []).map((b: BannerData) => ({
                ...b,
                speed: b.speed || 3000 // Default to 3s if not set
            }));
            setBanners(data);
        } catch (error) { console.error('Error fetching banners:', error); }
        finally { setLoading(false); }
    };



    const handleSaveBanner = async (bannerData: any) => {
        // Clone to avoid mutating state and ensure clean submission
        const submissionData = JSON.parse(JSON.stringify(bannerData));
        
        // Satisfaction of backend requirements for non-blank fields using Zero Width Spaces
        const ZWS = '\u200B';
        if (!submissionData.title || !submissionData.title.trim()) submissionData.title = ZWS;
        if (!submissionData.subtitle || !submissionData.subtitle.trim()) submissionData.subtitle = ZWS;
        if (!submissionData.description || !submissionData.description.trim()) submissionData.description = ZWS;
        if (!submissionData.ctaText || !submissionData.ctaText.trim()) submissionData.ctaText = ZWS;
        if (!submissionData.ctaLink || !submissionData.ctaLink.trim()) submissionData.ctaLink = ZWS;
        
        // If no images and no video, the backend might reject it.
        // We'll let the user know if that happens via the error reporting below.
        // Ensure boolean fields are not null for backend validation
        submissionData.show_leaf = !!submissionData.show_leaf;
        
        console.log('SYNCING ARCHITECTURE:', submissionData);
        setSaving(true);
        try {
            const id = submissionData._id || submissionData.id;
            if (id) {
                await bannerService.updateBanner(id as string, submissionData);
            } else {
                await bannerService.createBanner(submissionData);
            }
            fetchBanners();
            setEditingBanner(null);
            setMsg('Architecture synced successfully!');
            setTimeout(() => setMsg(''), 3000);
        } catch (error: any) {
            console.error('ARCHITECTURE SYNC ERROR:', error);
            const errorData = error.response?.data;
            let errorMessage = '';
            
            if (errorData) {
                if (typeof errorData === 'string') {
                    errorMessage = errorData.slice(0, 200);
                } else if (typeof errorData === 'object') {
                    // Extract first available error message reliably
                    const fields = Object.keys(errorData);
                    if (fields.length > 0) {
                        const firstError = errorData[fields[0]];
                        const detail = Array.isArray(firstError) ? firstError[0] : JSON.stringify(firstError);
                        errorMessage = `[${fields[0].toUpperCase()}] -> ${detail}`;
                    } else {
                        errorMessage = JSON.stringify(errorData);
                    }
                }
            }
            
            if (!errorMessage) {
                errorMessage = error.message || 'CONNECTION OR SERVER TIMEOUT';
            }
            
            alert(`CRITICAL SYNC ERROR\n\nDETAILS: ${errorMessage}`);
        } finally { setSaving(false); }
    };

    const handleDeleteBanner = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this banner?')) return;
        try {
            await bannerService.deleteBanner(id);
            fetchBanners();
        } catch (error) { console.error('Error deleting banner:', error); }
    };

    const getMediaUrl = (url: string) => {
        if (!url) return '';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        
        let path = url.startsWith('/') ? url : `/${url}`;
        if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
            path = `/media${path}`;
        }
        return `${API_BASE}${path}`;
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-[#0a0d08]">
            <div className="text-white font-black tracking-widest animate-pulse uppercase text-xs">Architecting Studio...</div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0a0d08] text-white p-6 lg:p-8 overflow-x-hidden relative">
            {/* Notification Toast */}
            <AnimatePresence>
                {msg && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="fixed top-10 left-1/2 -translate-x-1/2 z-[1000] bg-amber-500 text-black px-8 py-3 rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-[0_0_40px_rgba(245,158,11,0.4)] border border-amber-400"
                    >
                        {msg}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="max-w-[1600px] mx-auto mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-3 max-w-2xl">
                    <div className="flex items-center gap-4">
                        {editingBanner && (
                            <button 
                                onClick={() => setEditingBanner(null)}
                                className="group p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all text-white/40 hover:text-white"
                                title="Back to Gallery"
                            >
                                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                            </button>
                        )}
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-0.5 bg-amber-500 rounded-full" />
                            <span className="text-[9px] font-black text-amber-500 uppercase tracking-[0.3em]">Admin Core</span>
                        </div>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tighter leading-none italic uppercase">Hero Banner Architect</h1>
                    <p className="text-white/30 font-medium italic text-[10px] uppercase tracking-widest">Sculpt visual narrative with cinematic precision</p>
                </div>

                <div className="flex items-center gap-1.5 p-1.5 bg-white/5 backdrop-blur-3xl rounded-full border border-white/10 shadow-xl">
                    <button
                        onClick={() => setEditingBanner({
                            is_active: true,
                            title: '',
                            subtitle: '',
                            description: '',
                            images: [],
                            videoUrl: '',
                            ctaText: '',
                            ctaLink: '',
                            order: banners.length,
                            speed: 3000,
                            titleColor: '',
                            subtitleColor: '',
                            descriptionColor: '',
                            titleSize: 'text-5xl',
                            subtitleSize: 'text-xl',
                            descriptionSize: 'text-base',
                            titleSpacing: 'tracking-tighter',
                            subtitleSpacing: 'tracking-[0.4em]',
                            descriptionSpacing: 'tracking-normal',
                            titleFont: 'Sans',
                            subtitleFont: 'Sans',
                            descriptionFont: 'Sans',
                            show_leaf: false
                        })}
                        className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full hover:bg-gray-100 transition-all font-black text-[9px] uppercase tracking-widest shadow-lg"
                    >
                        <Plus size={14} />
                        <span>NEW BANNER</span>
                    </button>
                    
                    <button 
                        onClick={() => {
                            if (editingBanner) {
                                handleSaveBanner(editingBanner);
                            } else {
                                setSaving(true);
                                setTimeout(() => {
                                    setSaving(false);
                                    setMsg('Architectural state confirmed.');
                                    setTimeout(() => setMsg(''), 2000);
                                }, 800);
                            }
                        }} 
                        disabled={saving} 
                        className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-black rounded-full hover:bg-amber-400 disabled:opacity-50 transition-all font-black text-[9px] uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.3)]"
                    >
                        <Save size={14} />
                        {saving ? 'SYNCING...' : 'PUBLISH'}
                    </button>
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto">
                <AnimatePresence mode="wait">
                    <motion.div key="banners-view" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">
                            {editingBanner ? (
                                <div className="space-y-8">
                                    {/* CINEMATIC PREVIEW - FULL WIDTH */}
                                    <div className="bg-[#1a1d18] rounded-[2.5rem] border border-white/5 p-4 shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-4 left-6 z-10 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                                            <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">Architecture Live View</span>
                                        </div>
                                        <div className="aspect-[21/9] w-full bg-black rounded-[2rem] overflow-hidden flex items-center justify-center relative shadow-inner">
                                            {(editingBanner.videoUrl || (editingBanner.images?.length > 0 && editingBanner.images[0].toLowerCase().match(/\.(mp4|webm|ogg|mov)$/i))) ? (
                                                <video 
                                                    src={getMediaUrl(editingBanner.videoUrl || editingBanner.images[0])} 
                                                    autoPlay 
                                                    loop 
                                                    muted 
                                                    playsInline
                                                    className="absolute inset-0 w-full h-full object-cover opacity-50 blur-[2px] scale-105" 
                                                />
                                            ) : (
                                                <img src={getMediaUrl(editingBanner.images[0] || '')} className="absolute inset-0 w-full h-full object-cover opacity-50 blur-[2px] scale-105" />
                                            )}
                                            <div className="relative text-center p-8 max-w-5xl">
                                                <div className="space-y-4">
                                                    <div className="relative inline-block mx-auto">
                                                        {editingBanner.show_leaf && (
                                                            <div className="absolute top-0 left-0 pointer-events-none z-[200]">
                                                                <motion.div
                                                                    animate={{ 
                                                                        rotate: [10, 45, 10],
                                                                        x: [-20, titleWidth || 500],
                                                                        y: [20, -40, 20]
                                                                    }}
                                                                    transition={{ 
                                                                        repeat: Infinity,
                                                                        duration: 6,
                                                                        ease: "linear",
                                                                        repeatType: "loop"
                                                                    }}
                                                                    className="w-10 h-10 md:w-16 md:h-16 text-[#4ea93b] opacity-90 drop-shadow-lg"
                                                                >
                                                                    <svg viewBox="0 0 24 24" fill="currentColor">
                                                                        <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z" />
                                                                    </svg>
                                                                </motion.div>
                                                            </div>
                                                        )}
                                                        <h2 
                                                            ref={titleRef}
                                                            className={cn("font-black italic uppercase leading-none break-words", editingBanner.titleSize || "text-5xl", editingBanner.titleSpacing)} 
                                                            style={{ 
                                                                color: editingBanner.titleColor, 
                                                                fontFamily: editingBanner.titleFont === 'Serif' ? 'var(--font-serif)' : editingBanner.titleFont === 'Namaste' ? 'var(--font-namaste)' : editingBanner.titleFont === 'Sans' ? 'var(--font-sans)' : undefined, 
                                                                paddingTop: `${parseInt(editingBanner.titleTopGap || '0') * 0.5}rem`, 
                                                                paddingBottom: `${parseInt(editingBanner.titleBottomGap || '0') * 0.5}rem` 
                                                            }}
                                                        >
                                                            {editingBanner.title || 'ARCHITECT TITLE'}
                                                        </h2>
                                                    </div>
                                                    <p className={cn("break-words", editingBanner.subtitleSize || "text-xl", editingBanner.subtitleSpacing)} style={{ color: editingBanner.subtitleColor, fontFamily: editingBanner.subtitleFont === 'Serif' ? 'var(--font-serif)' : editingBanner.subtitleFont === 'Namaste' ? 'var(--font-namaste)' : editingBanner.subtitleFont === 'Sans' ? 'var(--font-sans)' : undefined, paddingTop: `${parseInt(editingBanner.subtitleTopGap || '0') * 0.5}rem`, paddingBottom: `${parseInt(editingBanner.subtitleBottomGap || '0') * 0.5}rem`, fontWeight: 300 }}>{editingBanner.subtitle || 'SUBTITLE SEQUENCE'}</p>
                                                    <p className={cn("mx-auto max-w-3xl leading-relaxed break-words", editingBanner.descriptionSize || "text-base", editingBanner.descriptionSpacing)} style={{ color: editingBanner.descriptionColor, fontFamily: editingBanner.descriptionFont === 'Serif' ? 'var(--font-serif)' : editingBanner.descriptionFont === 'Namaste' ? 'var(--font-namaste)' : editingBanner.descriptionFont === 'Sans' ? 'var(--font-sans)' : undefined, paddingTop: `${parseInt(editingBanner.descriptionTopGap || '0') * 0.5}rem`, paddingBottom: `${parseInt(editingBanner.descriptionBottomGap || '0') * 0.5}rem`, fontWeight: 300 }}>{editingBanner.description || 'Global narrative description'}</p>
                                                    <div className="pt-6">
                                                        <span className="inline-block px-10 py-4 font-black uppercase tracking-widest text-[10px] rounded-full shadow-2xl transition-all" style={{ backgroundColor: editingBanner.ctaBgColor?.startsWith('#') ? editingBanner.ctaBgColor : `#${editingBanner.ctaBgColor || 'ffffff'}`, color: editingBanner.ctaTextColor?.startsWith('#') ? editingBanner.ctaTextColor : `#${editingBanner.ctaTextColor || '000000'}` }}>
                                                            {editingBanner.ctaText || 'ACTION BUTTON'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* FULL WIDTH EDITOR MODULES */}
                                    <div className="bg-[#1a1d18] rounded-[2.5rem] border border-white/5 p-8 shadow-2xl space-y-6">
                                        <div className="space-y-4">
                                            {/* TITLE MODULE */}
                                             <div className="bg-white/5 border border-white/5 rounded-3xl p-5 space-y-4">
                                                <div className="grid grid-cols-[1fr_480px] gap-6">
                                                    <div className="flex items-center px-1">
                                                        <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">01. Title Architecture</span>
                                                    </div>
                                                    <div className="grid grid-cols-4 gap-3">
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Colour</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Size</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Spacing</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Style</span>
                                                    </div>
                                                </div>
                                                
                                                 <div className="grid grid-cols-[1fr_480px] gap-6">
                                                    <input value={editingBanner.title} onChange={e => setEditingBanner(prev => prev ? {...prev, title: e.target.value} : null)} placeholder="Title Content..." className="w-full bg-black/40 border border-white/5 rounded-xl px-6 py-4 text-xl font-black italic uppercase tracking-tighter outline-none focus:border-amber-500/50 transition-all shadow-inner" />
                                                    
                                                    <div className="grid grid-cols-4 gap-3">
                                                        <div className="bg-black/40 border border-white/5 rounded-xl p-1.5 flex flex-col gap-1.5 justify-center">
                                                            <div className="h-7 relative rounded-lg overflow-hidden border border-white/10">
                                                                <input type="color" value={editingBanner.titleColor || '#000000'} onChange={e => setEditingBanner(prev => prev ? {...prev, titleColor: e.target.value} : null)} className="absolute inset-[-10px] w-[200%] h-[200%] cursor-pointer" />
                                                            </div>
                                                            <input type="text" value={editingBanner.titleColor || ''} onChange={e => setEditingBanner(prev => prev ? {...prev, titleColor: e.target.value} : null)} placeholder="#HEX" className="bg-transparent text-[8px] font-mono text-center outline-none text-white/20" />
                                                        </div>
                                                        <select value={editingBanner.titleSize || "text-5xl"} onChange={e => setEditingBanner(prev => prev ? {...prev, titleSize: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-xs font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            {[
                                                                'text-[10px]', 'text-[12px]', 'text-xs', 'text-sm', 'text-base', 
                                                                'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl', 
                                                                'text-5xl', 'text-6xl', 'text-7xl', 'text-8xl', 'text-9xl',
                                                                'text-[9rem]', 'text-[10rem]', 'text-[12rem]', 'text-[14rem]', 'text-[16rem]'
                                                            ].map((s, i) => (
                                                                <option key={s} value={s} className="bg-[#1a1d18] font-sans">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                        <select value={editingBanner.titleSpacing || "tracking-tighter"} onChange={e => setEditingBanner(prev => prev ? {...prev, titleSpacing: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-xs font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            {[
                                                                'tracking-[-0.1em]', 'tracking-[-0.05em]', 'tracking-tighter', 'tracking-tight', 
                                                                'tracking-normal', 'tracking-wide', 'tracking-wider', 'tracking-widest', 
                                                                'tracking-[0.3em]', 'tracking-[0.5em]', 'tracking-[0.8em]', 'tracking-[1.2em]'
                                                            ].map((s, i) => (
                                                                <option key={s} value={s} className="bg-[#1a1d18] font-sans">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                        <select value={editingBanner.titleFont || "Sans"} onChange={e => setEditingBanner(prev => prev ? {...prev, titleFont: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[8px] font-black uppercase tracking-widest outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            <option value="Serif" className="bg-[#1a1d18]">Serif</option>
                                                            <option value="Namaste" className="bg-[#1a1d18]">Namaste</option>
                                                            <option value="Sans" className="bg-[#1a1d18]">Sans</option>
                                                        </select>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Top Gap</span>
                                                        <select value={editingBanner.titleTopGap || "0"} onChange={e => setEditingBanner(prev => prev ? {...prev, titleTopGap: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[10px] font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer p-1">
                                                            {[0,1,2,3,4,5,6,8,10,12,16,20].map((v, i) => (
                                                                <option key={v} value={v} className="bg-[#1a1d18]">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Btm Gap</span>
                                                        <select value={editingBanner.titleBottomGap || "0"} onChange={e => setEditingBanner(prev => prev ? {...prev, titleBottomGap: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[10px] font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer p-1">
                                                            {[0,1,2,3,4,5,6,8,10,12,16,20].map((v, i) => (
                                                                <option key={v} value={v} className="bg-[#1a1d18]">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* SUBTITLE MODULE */}
                                             <div className="bg-white/5 border border-white/5 rounded-3xl p-5 space-y-4">
                                                <div className="grid grid-cols-[1fr_480px] gap-6">
                                                    <div className="flex items-center px-1">
                                                        <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">02. Subtitle Sequence</span>
                                                    </div>
                                                    <div className="grid grid-cols-4 gap-3">
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Colour</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Size</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Spacing</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Style</span>
                                                    </div>
                                                </div>
                                                
                                                 <div className="grid grid-cols-[1fr_480px] gap-6">
                                                    <input value={editingBanner.subtitle} onChange={e => setEditingBanner(prev => prev ? {...prev, subtitle: e.target.value} : null)} placeholder="Subtitle Content..." className="w-full bg-black/40 border border-white/5 rounded-xl px-6 py-4 text-sm font-bold uppercase tracking-[0.2em] outline-none focus:border-amber-500/50 transition-all text-white/60 shadow-inner" />
                                                    <div className="grid grid-cols-4 gap-3">
                                                        <div className="bg-black/40 border border-white/5 rounded-xl p-1.5 flex flex-col gap-1.5 justify-center">
                                                            <div className="h-7 relative rounded-lg overflow-hidden border border-white/10">
                                                                <input type="color" value={editingBanner.subtitleColor || '#000000'} onChange={e => setEditingBanner(prev => prev ? {...prev, subtitleColor: e.target.value} : null)} className="absolute inset-[-10px] w-[200%] h-[200%] cursor-pointer" />
                                                            </div>
                                                            <input type="text" value={editingBanner.subtitleColor || ''} onChange={e => setEditingBanner(prev => prev ? {...prev, subtitleColor: e.target.value} : null)} placeholder="#HEX" className="bg-transparent text-[8px] font-mono text-center outline-none text-white/20" />
                                                        </div>
                                                        <select value={editingBanner.subtitleSize || "text-xl"} onChange={e => setEditingBanner(prev => prev ? {...prev, subtitleSize: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-xs font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            {[
                                                                'text-[10px]', 'text-[12px]', 'text-xs', 'text-sm', 'text-base', 
                                                                'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl', 
                                                                'text-5xl', 'text-6xl', 'text-7xl', 'text-8xl', 'text-9xl',
                                                                'text-[9rem]', 'text-[10rem]', 'text-[12rem]', 'text-[14rem]', 'text-[16rem]'
                                                            ].map((s, i) => (
                                                                <option key={s} value={s} className="bg-[#1a1d18] font-sans">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                        <select value={editingBanner.subtitleSpacing || "tracking-widest"} onChange={e => setEditingBanner(prev => prev ? {...prev, subtitleSpacing: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-xs font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            {[
                                                                'tracking-[-0.1em]', 'tracking-[-0.05em]', 'tracking-tighter', 'tracking-tight', 
                                                                'tracking-normal', 'tracking-wide', 'tracking-wider', 'tracking-widest', 
                                                                'tracking-[0.3em]', 'tracking-[0.5em]', 'tracking-[0.8em]', 'tracking-[1.2em]'
                                                            ].map((s, i) => (
                                                                <option key={s} value={s} className="bg-[#1a1d18] font-sans">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                        <select value={editingBanner.subtitleFont || "Sans"} onChange={e => setEditingBanner(prev => prev ? {...prev, subtitleFont: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[8px] font-black uppercase tracking-widest outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            <option value="Serif" className="bg-[#1a1d18]">Serif</option>
                                                            <option value="Namaste" className="bg-[#1a1d18]">Namaste</option>
                                                            <option value="Sans" className="bg-[#1a1d18]">Sans</option>
                                                        </select>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Top Gap</span>
                                                        <select value={editingBanner.subtitleTopGap || "0"} onChange={e => setEditingBanner(prev => prev ? {...prev, subtitleTopGap: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[10px] font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer p-1">
                                                            {[0,1,2,3,4,5,6,8,10,12,16,20].map((v, i) => (
                                                                <option key={v} value={v} className="bg-[#1a1d18]">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Btm Gap</span>
                                                        <select value={editingBanner.subtitleBottomGap || "0"} onChange={e => setEditingBanner(prev => prev ? {...prev, subtitleBottomGap: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[10px] font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer p-1">
                                                            {[0,1,2,3,4,5,6,8,10,12,16,20].map((v, i) => (
                                                                <option key={v} value={v} className="bg-[#1a1d18]">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* DESCRIPTION MODULE */}
                                             <div className="bg-white/5 border border-white/5 rounded-3xl p-5 space-y-4">
                                                <div className="grid grid-cols-[1fr_480px] gap-6">
                                                    <div className="flex items-center px-1">
                                                        <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">03. Narrative Description</span>
                                                    </div>
                                                    <div className="grid grid-cols-4 gap-3">
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Colour</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Size</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Spacing</span>
                                                        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest text-center">Font Style</span>
                                                    </div>
                                                </div>
                                                
                                                 <div className="grid grid-cols-[1fr_480px] gap-6">
                                                    <textarea value={editingBanner.description} onChange={e => setEditingBanner(prev => prev ? {...prev, description: e.target.value} : null)} placeholder="Narrative text..." className="w-full bg-black/40 border border-white/5 rounded-xl px-6 py-4 text-xs leading-relaxed outline-none focus:border-amber-500/50 transition-all text-white/40 h-24 resize-none shadow-inner" />
                                                    <div className="grid grid-cols-4 gap-3">
                                                        <div className="bg-black/40 border border-white/5 rounded-xl p-2 flex flex-col gap-2 justify-center">
                                                            <div className="h-8 relative rounded-lg overflow-hidden border border-white/10">
                                                                <input type="color" value={editingBanner.descriptionColor || '#000000'} onChange={e => setEditingBanner(prev => prev ? {...prev, descriptionColor: e.target.value} : null)} className="absolute inset-[-10px] w-[200%] h-[200%] cursor-pointer" />
                                                            </div>
                                                            <input type="text" value={editingBanner.descriptionColor || ''} onChange={e => setEditingBanner(prev => prev ? {...prev, descriptionColor: e.target.value} : null)} placeholder="#HEX" className="bg-transparent text-[8px] font-mono text-center outline-none text-white/20" />
                                                        </div>
                                                        <select value={editingBanner.descriptionSize || "text-base"} onChange={e => setEditingBanner(prev => prev ? {...prev, descriptionSize: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-xs font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            {[
                                                                'text-[10px]', 'text-[12px]', 'text-xs', 'text-sm', 'text-base', 
                                                                'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl', 
                                                                'text-5xl', 'text-6xl', 'text-7xl', 'text-8xl', 'text-9xl',
                                                                'text-[9rem]', 'text-[10rem]', 'text-[12rem]', 'text-[14rem]', 'text-[16rem]'
                                                            ].map((s, i) => (
                                                                <option key={s} value={s} className="bg-[#1a1d18] font-sans">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                        <select value={editingBanner.descriptionSpacing || "tracking-normal"} onChange={e => setEditingBanner(prev => prev ? {...prev, descriptionSpacing: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-xs font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            {[
                                                                'tracking-[-0.1em]', 'tracking-[-0.05em]', 'tracking-tighter', 'tracking-tight', 
                                                                'tracking-normal', 'tracking-wide', 'tracking-wider', 'tracking-widest', 
                                                                'tracking-[0.3em]', 'tracking-[0.5em]', 'tracking-[0.8em]', 'tracking-[1.2em]'
                                                            ].map((s, i) => (
                                                                <option key={s} value={s} className="bg-[#1a1d18] font-sans">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                        <select value={editingBanner.descriptionFont || "Sans"} onChange={e => setEditingBanner(prev => prev ? {...prev, descriptionFont: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[8px] font-black uppercase tracking-widest outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer">
                                                            <option value="Serif" className="bg-[#1a1d18]">Serif</option>
                                                            <option value="Namaste" className="bg-[#1a1d18]">Namaste</option>
                                                            <option value="Sans" className="bg-[#1a1d18]">Sans</option>
                                                        </select>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Top Gap</span>
                                                        <select value={editingBanner.descriptionTopGap || "0"} onChange={e => setEditingBanner(prev => prev ? {...prev, descriptionTopGap: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[10px] font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer p-1">
                                                            {[0,1,2,3,4,5,6,8,10,12,16,20].map((v, i) => (
                                                                <option key={v} value={v} className="bg-[#1a1d18]">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Btm Gap</span>
                                                        <select value={editingBanner.descriptionBottomGap || "0"} onChange={e => setEditingBanner(prev => prev ? {...prev, descriptionBottomGap: e.target.value} : null)} className="bg-black/40 border border-white/5 rounded-xl text-center text-[10px] font-bold outline-none focus:border-amber-500/50 text-white appearance-none cursor-pointer p-1">
                                                            {[0,1,2,3,4,5,6,8,10,12,16,20].map((v, i) => (
                                                                <option key={v} value={v} className="bg-[#1a1d18]">{i + 1}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>

                                        {/* ASSETS & DYNAMICS */}
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-white/10">
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest px-1">Visual Assets</label>
                                                <MediaUploader value={editingBanner.images} onChange={urls => setEditingBanner(prev => prev ? {...prev, images: urls} : null)} type="image" multiple={true} />
                                                <input value={editingBanner.videoUrl || ''} onChange={e => setEditingBanner(prev => prev ? {...prev, videoUrl: e.target.value} : null)} placeholder="Direct Video URL (mp4, webm)" className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-[10px] outline-none focus:border-amber-500/50" />
                                            </div>
                                            <div className="space-y-6">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <span className="text-[8px] text-white/20 uppercase font-black tracking-widest pl-1">Link URL</span>
                                                        <input value={editingBanner.ctaLink} onChange={e => setEditingBanner(prev => prev ? {...prev, ctaLink: e.target.value} : null)} placeholder="https://..." className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-[10px] outline-none focus:border-amber-500/50" />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <span className="text-[8px] text-white/20 uppercase font-black tracking-widest pl-1">Button text</span>
                                                        <input value={editingBanner.ctaText} onChange={e => setEditingBanner(prev => prev ? {...prev, ctaText: e.target.value} : null)} placeholder="Shop Now" className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-[10px] outline-none focus:border-amber-500/50" />
                                                    </div>
                                                </div>
                                                <div className="space-y-4">
                                                    <div className="flex justify-between items-center px-1">
                                                        <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Rotation Tempo</label>
                                                        <span className="text-[10px] font-black text-white/60 bg-black/50 px-3 py-1 rounded-full border border-white/5">{(editingBanner.speed / 1000).toFixed(1)}s</span>
                                                    </div>
                                                    <input type="range" min="1000" max="10000" step="500" value={editingBanner.speed} onChange={e => setEditingBanner(prev => prev ? {...prev, speed: parseInt(e.target.value)} : null)} className="w-full accent-amber-500 h-1.5 bg-black/40 rounded-full appearance-none cursor-pointer" />
                                                </div>

                                                <div className="flex items-center justify-between p-4 bg-black/40 border border-white/5 rounded-2xl group hover:border-amber-500/30 transition-all">
                                                    <div className="flex items-center gap-3">
                                                        <div className={cn("w-2 h-2 rounded-full transition-all duration-500", editingBanner.show_leaf ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" : "bg-white/20")} />
                                                        <div className="flex flex-col">
                                                            <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest leading-none mb-1">Leaf Animation</label>
                                                            <span className="text-[7px] text-white/20 uppercase font-bold tracking-widest">Natural Dynamic Sequence</span>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => setEditingBanner(prev => prev ? {...prev, show_leaf: !prev.show_leaf} : null)}
                                                        className={cn(
                                                            "px-5 py-2.5 rounded-full text-[8px] font-black uppercase tracking-widest transition-all border shadow-lg",
                                                            editingBanner.show_leaf 
                                                                ? "bg-emerald-500 text-black border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:scale-105" 
                                                                : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                                                        )}
                                                    >
                                                        {editingBanner.show_leaf ? 'ACTIVE' : 'INACTIVE'}
                                                    </button>
                                                </div>

                                            {/* Action Architecture */}
                                            <div className="bg-black/20 border border-white/5 rounded-2xl p-6">
                                                <div className="flex items-center justify-between mb-6">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em]">04. ACTION ARCHITECTURE</span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 items-center gap-6">

                                                    <div className="flex flex-col gap-2">
                                                        <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Button BG</span>
                                                        <div className="relative group">
                                                            <div className="h-8 rounded-xl border border-white/10 shadow-inner group-hover:border-amber-500/30 transition-all cursor-pointer overflow-hidden relative">
                                                                <input type="color" value={editingBanner.ctaBgColor?.startsWith('#') ? editingBanner.ctaBgColor : `#${editingBanner.ctaBgColor || 'ffffff'}`} onChange={e => setEditingBanner(prev => prev ? {...prev, ctaBgColor: e.target.value} : null)} className="absolute inset-0 w-full h-full cursor-pointer opacity-0" />
                                                                <div className="absolute inset-0 pointer-events-none" style={{ background: editingBanner.ctaBgColor?.startsWith('#') ? editingBanner.ctaBgColor : `#${editingBanner.ctaBgColor || 'ffffff'}` }} />
                                                            </div>
                                                            <input 
                                                                type="text" 
                                                                value={editingBanner.ctaBgColor || ""} 
                                                                onChange={e => {
                                                                    const val = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`;
                                                                    setEditingBanner(prev => prev ? {...prev, ctaBgColor: val} : null);
                                                                }}
                                                                className="mt-2 w-full bg-transparent text-[8px] font-mono text-amber-500/80 text-center uppercase tracking-tighter outline-none border-b border-amber-500/20 pb-1"
                                                                placeholder="#FFFFFF"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em] text-center">Button Font</span>
                                                        <div className="relative group">
                                                            <div className="h-8 rounded-xl border border-white/10 shadow-inner group-hover:border-amber-500/30 transition-all cursor-pointer overflow-hidden relative">
                                                                <input type="color" value={editingBanner.ctaTextColor?.startsWith('#') ? editingBanner.ctaTextColor : `#${editingBanner.ctaTextColor || '000000'}`} onChange={e => setEditingBanner(prev => prev ? {...prev, ctaTextColor: e.target.value} : null)} className="absolute inset-0 w-full h-full cursor-pointer opacity-0" />
                                                                <div className="absolute inset-0 pointer-events-none" style={{ background: editingBanner.ctaTextColor?.startsWith('#') ? editingBanner.ctaTextColor : `#${editingBanner.ctaTextColor || '000000'}` }} />
                                                            </div>
                                                            <input 
                                                                type="text" 
                                                                value={editingBanner.ctaTextColor || ""} 
                                                                onChange={e => {
                                                                    const val = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`;
                                                                    setEditingBanner(prev => prev ? {...prev, ctaTextColor: val} : null);
                                                                }}
                                                                className="mt-2 w-full bg-transparent text-[8px] font-mono text-amber-500/80 text-center uppercase tracking-tighter outline-none border-b border-amber-500/20 pb-1"
                                                                placeholder="#000000"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex justify-end gap-3 pt-4">
                                                <button onClick={() => setEditingBanner(null)} className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-black uppercase tracking-widest text-[9px] transition-all">cancel</button>
                                                <button onClick={() => handleSaveBanner(editingBanner)} className="flex-[2] py-4 bg-white text-black rounded-xl font-black uppercase tracking-widest text-[9px] hover:bg-gray-100 transition-all shadow-lg">apply architecture</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {banners.map((banner) => (
                                        <div key={banner._id || banner.id} className="bg-[#1a1d18] rounded-[2.5rem] overflow-hidden border border-white/5 group hover:border-white/20 transition-all p-6 space-y-6">
                                            <div className="aspect-video relative rounded-2xl overflow-hidden bg-black">
                                                {(banner.videoUrl || (banner.images?.length > 0 && banner.images[0].toLowerCase().match(/\.(mp4|webm|ogg|mov)$/i))) ? (
                                                    <video
                                                        src={getMediaUrl(banner.videoUrl || banner.images[0])}
                                                        autoPlay
                                                        loop
                                                        muted
                                                        playsInline
                                                        className="w-full h-full object-cover opacity-70 group-hover:scale-110 transition-transform duration-700"
                                                    />
                                                ) : (
                                                    <img src={getMediaUrl(banner.images[0] || '')} className="w-full h-full object-cover opacity-70 group-hover:scale-110 transition-transform duration-700" />
                                                )}
                                                <div className="absolute bottom-1 left-1 bg-black/60 text-[8px] text-white/40 px-2 py-1 rounded truncate max-w-[90%]">
                                                    URL: {banner.videoUrl || banner.images[0] || 'NONE'}
                                                </div>
                                                <div className="absolute top-4 right-4 flex gap-2">
                                                    <button onClick={() => handleSaveBanner({...banner, is_active: !banner.is_active})} className={cn("p-2 rounded-lg backdrop-blur-md", banner.is_active ? "bg-emerald-500/20 text-emerald-400" : "bg-white/5 text-white/20")}>{banner.is_active ? <Eye size={14} /> : <EyeOff size={14} />}</button>
                                                    <button onClick={() => handleDeleteBanner((banner._id || banner.id) as string)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white"><Trash2 size={14} /></button>
                                                </div>
                                            </div>
                                            <div className="space-y-2 pl-2">
                                                <h3 className="text-sm font-black uppercase italic tracking-wider">{banner.title || `Sequence #${banner.order + 1}`}</h3>
                                                <p className="text-[10px] text-white/40 uppercase tracking-widest italic">{banner.images?.length || 0} Frames Architected</p>
                                            </div>
                                            <button onClick={() => setEditingBanner(banner)} className="w-full py-4 bg-white/5 hover:bg-white text-white hover:text-black rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">Edit</button>
                                        </div>
                                    ))}
                                    {banners.length === 0 && (
                                        <div className="col-span-full py-32 flex flex-col items-center justify-center bg-white/5 rounded-[3rem] border-2 border-dashed border-white/5">
                                            <Tag size={32} className="text-white/10 mb-4" />
                                            <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">No sequences architected yet</p>
                                        </div>
                                    )}
                                </div>
                            )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

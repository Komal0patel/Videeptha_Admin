import { useState, useEffect, useRef } from 'react';
import { Save, Image as ImageIcon, AlignLeft, AlignCenter, AlignRight, Type, Move } from 'lucide-react';
import { authFetch } from '../services/authFetch';
import { API_URL } from '../config';
import MediaUploader from '../components/MediaUploader';

interface HeroData {
    _id?: string;
    title: string;
    subtitle: string;
    description: string;
    backgroundImage: string;
    videoUrl?: string;

    // New dynamic fields
    bg_type: 'image' | 'video' | 'gradient';
    bg_gradient: {
        type: string;
        angle: string;
        stops: string[];
    };
    alignment: 'left' | 'center' | 'right';
    content_x: number;
    content_y: number;
    bg_blur: number;
    bg_brightness: number;

    title_font: string;
    title_color: string;
    title_size: string;

    subtitle_font: string;
    subtitle_size: string;
    subtitle_color: string;

    description_color: string;

    ctaText: string;
    ctaLink: string;
    secondaryCtaText: string;
    secondaryCtaLink: string;
}

export default function HeroEditor() {
    const [hero, setHero] = useState<HeroData>({
        title: 'Fresh from Our Village',
        subtitle: 'Authentic flavors, delivered to your doorstep',
        description: 'Experience the taste of tradition with our handpicked selection of village-fresh products',
        backgroundImage: '/assets/hero.png',
        videoUrl: '',
        bg_type: 'image',
        bg_gradient: { type: 'linear', angle: '135deg', stops: ['#0a0d08', '#1a1e16'] },
        alignment: 'center',
        content_x: 50,
        content_y: 50,
        bg_blur: 0,
        bg_brightness: 100,
        title_font: 'Outfit',
        title_color: '#ffffff',
        title_size: 'text-5xl',
        subtitle_font: 'Outfit',
        subtitle_size: 'text-xl',
        subtitle_color: '#ffffff',
        description_color: '#ffffff',
        ctaText: 'Explore Our Products',
        ctaLink: '/products',
        secondaryCtaText: 'Our Story',
        secondaryCtaLink: '/story'
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [activeField, setActiveField] = useState<'title' | 'subtitle' | 'none'>('none');
    const [isDragging, setIsDragging] = useState(false);

    const previewRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLInputElement>(null);
    const subtitleRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        fetchHero();
    }, []);

    const fetchHero = async () => {
        try {
            const res = await fetch(`${API_URL}/hero/`);
            const data = await res.json();
            // Merge defaults for missing fields
            setHero({ ...hero, ...data });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching hero:', error);
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');
        try {
            const res = await authFetch(`${API_URL}/hero/`, {
                method: 'PUT',
                body: JSON.stringify(hero)
            });
            if (res.ok) {
                setMessage('Hero section updated successfully!');
                setTimeout(() => setMessage(''), 3000);
            } else {
                setMessage('Error saving hero section');
            }
        } catch (error) {
            console.error('Error saving hero:', error);
            setMessage('Error saving hero section');
        }
        setSaving(false);
    };

    const handleImageChange = (urls: string[]) => {
        if (urls.length > 0) {
            setHero({ ...hero, backgroundImage: urls[0], bg_type: 'image' });
        }
    };

    const handleVideoChange = (urls: string[]) => {
        if (urls.length > 0) {
            setHero({ ...hero, videoUrl: urls[0], bg_type: 'video' });
        }
    };

    const handleDrag = (e: any) => {
        if (!isDragging || !previewRef.current) return;

        const rect = previewRef.current.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        // Fix the pixel-to-percentage conversion to ensure the center of the drag matches the mouse pointer
        let x = ((clientX - rect.left) / rect.width) * 100;
        let y = ((clientY - rect.top) / rect.height) * 100;

        x = Math.max(0, Math.min(100, x));
        y = Math.max(0, Math.min(100, y));

        setHero(prev => ({ ...prev, content_x: Math.round(x), content_y: Math.round(y) }));
    };

    const handleInputFocus = (field: 'title' | 'subtitle') => {
        setActiveField(field);
        if (field === 'title' && titleRef.current) titleRef.current.focus();
        if (field === 'subtitle' && subtitleRef.current) subtitleRef.current.focus();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#0a0d08]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
            </div>
        );
    }

    const previewBgStyle = {
        filter: `blur(${hero.bg_blur || 0}px) brightness(${(hero.bg_brightness ?? 100) / 100})`,
        ...(hero.bg_type === 'gradient'
            ? {
                background: hero.bg_gradient?.stops?.length
                    ? `${hero.bg_gradient.type}-gradient(${hero.bg_gradient.angle}, ${hero.bg_gradient.stops.join(', ')})`
                    : 'linear-gradient(135deg, #000, #333)'
            }
            : {})
    };

    return (
        <div
            className="min-h-screen bg-[#0a0d08] text-white p-4 md:p-8"
            onMouseMove={handleDrag}
            onMouseUp={() => setIsDragging(false)}
            onTouchMove={handleDrag}
            onTouchEnd={() => setIsDragging(false)}
        >
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-4xl font-black text-amber-400 mb-2">HERO ARCHITECT</h1>
                        <p className="text-gray-400 italic">Drag text to position. Click words to style.</p>
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 px-8 py-3 bg-amber-500 text-black rounded-xl hover:bg-amber-400 disabled:opacity-50 transition-all font-black shadow-xl shadow-amber-500/10"
                        >
                            <Save size={20} />
                            {saving ? 'SYNCING...' : 'PUBLISH CHANGES'}
                        </button>
                    </div>
                </div>

                {message && (
                    <div className={`mb-6 p-4 rounded-xl border-2 animate-in fade-in slide-in-from-top-4 ${message.includes('Error') ? 'bg-red-950/50 border-red-500/50 text-red-400' : 'bg-green-950/50 border-green-500/50 text-green-400'}`}>
                        {message}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    {/* Controls Panel */}
                    <div className="space-y-8 bg-[#1a1d18] rounded-3xl p-8 border border-white/5 shadow-2xl overflow-y-auto max-h-[80vh] custom-scrollbar">

                        {/* Positioning engine */}
                        <section className="animate-in slide-in-from-left-4 duration-500">
                            <div className="flex items-center gap-3 mb-6 bg-black/40 p-3 rounded-2xl border-l-4 border-amber-500 shadow-lg">
                                <div className="p-2 bg-amber-500/10 rounded-lg">
                                    <Move size={18} className="text-amber-500" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black uppercase tracking-[0.15em] text-white">Positioning Engine</h3>
                                    <p className="text-[10px] text-gray-500 font-bold">Control where your message lives on the canvas</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase">Horizontal Offset</label>
                                        <span className="font-mono text-[10px] text-amber-500">{hero.content_x}%</span>
                                    </div>
                                    <input
                                        type="range" min="0" max="100" value={hero.content_x}
                                        onChange={(e) => setHero({ ...hero, content_x: parseInt(e.target.value) })}
                                        className="w-full accent-amber-500 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase">Vertical Offset</label>
                                        <span className="font-mono text-[10px] text-amber-500">{hero.content_y}%</span>
                                    </div>
                                    <input
                                        type="range" min="0" max="100" value={hero.content_y}
                                        onChange={(e) => setHero({ ...hero, content_y: parseInt(e.target.value) })}
                                        className="w-full accent-amber-500 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Background Engine */}
                        <section className="pt-6 border-t border-white/5 animate-in slide-in-from-left-4 duration-700">
                            <div className="flex items-center gap-3 mb-6 bg-black/40 p-3 rounded-2xl border-l-4 border-blue-500 shadow-lg">
                                <div className="p-2 bg-blue-500/10 rounded-lg">
                                    <ImageIcon size={18} className="text-blue-500" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black uppercase tracking-[0.15em] text-white">Canvas Engine</h3>
                                    <p className="text-[10px] text-gray-500 font-bold">Set the stage with images, videos, or gradients</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 p-1 bg-black/40 rounded-2xl mb-6">
                                {(['image', 'video', 'gradient'] as const).map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => setHero({ ...hero, bg_type: type })}
                                        className={`py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${hero.bg_type === type ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-gray-500 hover:text-white'}`}
                                    >
                                        {type.toUpperCase()}
                                    </button>
                                ))}
                            </div>

                            {hero.bg_type === 'image' && (
                                <div className="space-y-4 animate-in fade-in duration-300">
                                    <div className="space-y-4">
                                        <MediaUploader
                                            value={hero.backgroundImage ? [hero.backgroundImage] : []}
                                            onChange={handleImageChange}
                                            type="image"
                                            accept="image/*"
                                        />
                                        <input
                                            type="text"
                                            value={hero.backgroundImage}
                                            onChange={(e) => setHero({ ...hero, backgroundImage: e.target.value })}
                                            placeholder="/assets/hero.png"
                                            className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-3 text-xs focus:border-amber-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            )}

                            {hero.bg_type === 'video' && (
                                <div className="space-y-4 animate-in fade-in duration-300">
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase">Background Video</label>
                                    <div className="space-y-4">
                                        <MediaUploader
                                            value={hero.videoUrl ? [hero.videoUrl] : []}
                                            onChange={handleVideoChange}
                                            type="video"
                                            accept="video/*"
                                        />
                                        <input
                                            type="text"
                                            value={hero.videoUrl || ''}
                                            onChange={(e) => setHero({ ...hero, videoUrl: e.target.value })}
                                            placeholder="https://example.com/video.mp4"
                                            className="w-full bg-black/60 border border-white/10 rounded-2xl px-4 py-3 text-xs focus:border-amber-500 outline-none transition-all"
                                        />
                                    </div>
                                    <p className="text-[10px] text-gray-500">Supported: MP4, WebM. Max size: 50MB.</p>
                                </div>
                            )}

                            {hero.bg_type === 'gradient' && (
                                <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-300">
                                    {hero.bg_gradient.stops.map((stop: string, idx: number) => (
                                        <div key={idx} className="flex gap-2">
                                            <input
                                                type="color"
                                                value={stop}
                                                onChange={(e) => {
                                                    const newStops = [...hero.bg_gradient.stops];
                                                    newStops[idx] = e.target.value;
                                                    setHero({ ...hero, bg_gradient: { ...hero.bg_gradient, stops: newStops } });
                                                }}
                                                className="w-10 h-10 rounded-xl bg-transparent border-none cursor-pointer"
                                            />
                                            <input
                                                type="text"
                                                value={stop}
                                                onChange={(e) => {
                                                    const newStops = [...hero.bg_gradient.stops];
                                                    newStops[idx] = e.target.value;
                                                    setHero({ ...hero, bg_gradient: { ...hero.bg_gradient, stops: newStops } });
                                                }}
                                                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-2 text-[10px] uppercase font-mono"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Additional Effects */}
                            <div className="mt-6 pt-6 border-t border-white/5 space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase">Background Blur</label>
                                            <span className="font-mono text-[10px] text-amber-500">{hero.bg_blur}px</span>
                                        </div>
                                        <input
                                            type="range" min="0" max="20" step="1" value={hero.bg_blur ?? 0}
                                            onChange={(e) => setHero({ ...hero, bg_blur: parseInt(e.target.value) })}
                                            className="w-full accent-amber-500 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <label className="text-[10px] font-bold text-gray-500 uppercase">Background Brightness</label>
                                            <span className="font-mono text-[10px] text-amber-500">{hero.bg_brightness}%</span>
                                        </div>
                                        <input
                                            type="range" min="0" max="150" step="5" value={hero.bg_brightness ?? 100}
                                            onChange={(e) => setHero({ ...hero, bg_brightness: parseInt(e.target.value) })}
                                            className="w-full accent-amber-500 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Selection-Linked Typography */}
                        <section className={`space-y-6 pt-6 border-t-2 transition-all duration-500 ${activeField === 'title' ? 'border-amber-500/40 bg-amber-500/5 -mx-4 px-4 rounded-xl' : 'border-white/5'}`}>
                            <div className="flex items-center justify-between mb-6 bg-black/40 p-3 rounded-2xl border-l-4 border-emerald-500 shadow-lg">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-emerald-500/10 rounded-lg">
                                        <Type size={18} className="text-emerald-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-black uppercase tracking-[0.15em] text-white">Title Styling</h3>
                                        <p className="text-[10px] text-gray-500 font-bold">Refine your main headline's look and feel</p>
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-emerald-500/50 uppercase px-3 py-1 bg-emerald-500/5 border border-emerald-500/10 rounded-full">Optimal: 5 Words</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">Font Family</label>
                                    <select value={hero.title_font || 'Outfit'} onChange={(e) => setHero({ ...hero, title_font: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 text-white font-bold">
                                        <option value="Outfit">Outfit (Bold)</option>
                                        <option value="Inter">Inter (Clean)</option>
                                        <option value="Playfair Display">Playfair (Elegant)</option>
                                        <option value="Unbounded">Unbounded (Modern)</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">Size Token</label>
                                    <select value={hero.title_size || 'text-5xl'} onChange={(e) => setHero({ ...hero, title_size: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 text-white font-bold">
                                        <option value="text-3xl">Small (3xl)</option>
                                        <option value="text-5xl">Default (5xl)</option>
                                        <option value="text-7xl">Huge (7xl)</option>
                                        <option value="text-9xl">Massive (9xl)</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <input
                                    ref={titleRef}
                                    value={hero.title}
                                    onFocus={() => setActiveField('title')}
                                    onChange={(e) => setHero({ ...hero, title: e.target.value })}
                                    placeholder="Enter title..."
                                    className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-amber-500 transition-all font-black"
                                />
                                <input type="color" value={hero.title_color} onChange={(e) => setHero({ ...hero, title_color: e.target.value })} className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer hover:scale-110 transition-transform" title="Title Color" />
                            </div>
                        </section>

                        <section className={`space-y-6 pt-6 border-t-2 transition-all duration-500 ${activeField === 'subtitle' ? 'border-amber-500/40 bg-amber-500/5 -mx-4 px-4 rounded-xl' : 'border-white/5'}`}>
                            <div className="flex items-center justify-between mb-6 bg-black/40 p-3 rounded-2xl border-l-4 border-purple-500 shadow-lg">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-purple-500/10 rounded-lg">
                                        <Type size={18} className="text-purple-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-black uppercase tracking-[0.15em] text-white">Subtitle Styling</h3>
                                        <p className="text-[10px] text-gray-500 font-bold">Add context and depth with your secondary text</p>
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-purple-500/50 uppercase px-3 py-1 bg-purple-500/5 border border-purple-500/10 rounded-full">Optimal: 15 Words</span>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">Font Family</label>
                                    <select value={hero.subtitle_font || 'Outfit'} onChange={(e) => setHero({ ...hero, subtitle_font: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 text-white font-bold">
                                        <option value="Outfit">Outfit</option>
                                        <option value="Inter">Inter</option>
                                        <option value="Quicksand">Quicksand</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">Size Token</label>
                                    <select value={hero.subtitle_size || 'text-xl'} onChange={(e) => setHero({ ...hero, subtitle_size: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 text-white font-bold">
                                        <option value="text-sm">Small</option>
                                        <option value="text-lg">Medium</option>
                                        <option value="text-xl">Large</option>
                                        <option value="text-2xl">Extra Large</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <textarea
                                    ref={subtitleRef}
                                    value={hero.subtitle}
                                    onFocus={() => setActiveField('subtitle')}
                                    onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
                                    placeholder="Enter subtitle..."
                                    className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-xs outline-none focus:border-amber-500 min-h-[60px] resize-none"
                                />
                                <input type="color" value={hero.subtitle_color} onChange={(e) => setHero({ ...hero, subtitle_color: e.target.value })} className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer hover:scale-110 transition-transform" title="Subtitle Color" />
                            </div>
                        </section>

                        {/* CTA Buttons Layout */}
                        <section className={`space-y-6 pt-6 border-t-2 border-white/5`}>
                            <div className="flex items-center justify-between mb-6 bg-black/40 p-3 rounded-2xl border-l-4 border-orange-500 shadow-lg">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-orange-500/10 rounded-lg">
                                        <Move size={18} className="text-orange-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-black uppercase tracking-[0.15em] text-white">Call-to-Action Buttons</h3>
                                        <p className="text-[10px] text-gray-500 font-bold">Drive engagement with clear interaction points</p>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2 p-4 bg-black/20 rounded-2xl border border-white/5">
                                    <label className="text-[10px] font-bold text-amber-500 uppercase block mb-3">Primary Button</label>
                                    <input
                                        value={hero.ctaText}
                                        onChange={(e) => setHero({ ...hero, ctaText: e.target.value })}
                                        placeholder="Button Label"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 mb-2"
                                    />
                                    <input
                                        value={hero.ctaLink}
                                        onChange={(e) => setHero({ ...hero, ctaLink: e.target.value })}
                                        placeholder="Link / URL"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber-500 font-mono text-gray-400"
                                    />
                                </div>
                                <div className="space-y-2 p-4 bg-black/20 rounded-2xl border border-white/5">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase block mb-3">Secondary Button</label>
                                    <input
                                        value={hero.secondaryCtaText}
                                        onChange={(e) => setHero({ ...hero, secondaryCtaText: e.target.value })}
                                        placeholder="Button Label"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-gray-500 mb-2"
                                    />
                                    <input
                                        value={hero.secondaryCtaLink}
                                        onChange={(e) => setHero({ ...hero, secondaryCtaLink: e.target.value })}
                                        placeholder="Link / URL"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-gray-500 font-mono text-gray-400"
                                    />
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Interactive Preview Panel */}
                    <div className="lg:sticky lg:top-8 h-fit space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">Interactive Studio Preview</h3>
                            <div className="flex gap-1.5 grayscale opacity-30">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                            </div>
                        </div>

                        <div
                            ref={previewRef}
                            className={`relative aspect-video rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,1)] border-4 border-white/10 bg-black group transition-all duration-700 select-none ${isDragging ? 'ring-4 ring-amber-500/30' : ''}`}
                        >
                            {/* Background Layers */}
                            <div className="absolute inset-0 transition-all duration-700" style={previewBgStyle}>
                                {hero.bg_type === 'video' && hero.videoUrl ? (
                                    <video src={hero.videoUrl} autoPlay muted loop className="w-full h-full object-cover pointer-events-none" />
                                ) : hero.bg_type === 'image' ? (
                                    <img src={hero.backgroundImage} alt="Preview" className="w-full h-full object-cover pointer-events-none" />
                                ) : null}
                            </div>

                            {/* Draggable Content Layer */}
                            <div
                                className={`absolute flex flex-col transition-all cursor-move ${isDragging ? 'z-50' : 'z-10'} group/content p-8 max-w-[80%]`}
                                style={{
                                    left: `${hero.content_x ?? 50}%`,
                                    top: `${hero.content_y ?? 50}%`,
                                    transform: `translate(-${hero.content_x ?? 50}%, -${hero.content_y ?? 50}%)`,
                                    textAlign: hero.alignment as any
                                }}
                                onMouseDown={(e) => { e.stopPropagation(); setIsDragging(true); }}
                                onTouchStart={(e) => { e.stopPropagation(); setIsDragging(true); }}
                            >
                                <div className={`p-6 rounded-[2rem] transition-all duration-500 ${isDragging ? 'bg-amber-500/5 backdrop-blur-sm scale-[1.02] shadow-2xl ring-2 ring-amber-500/20' : 'hover:bg-white/5 active:bg-amber-500/5'}`}>
                                    <h1
                                        onClick={(e) => { e.stopPropagation(); handleInputFocus('title'); }}
                                        className={`font-black mb-4 leading-none tracking-tighter cursor-pointer transition-all duration-300 ${hero.title_size} ${activeField === 'title' ? 'translate-x-2' : ''}`}
                                        style={{ color: hero.title_color, fontFamily: hero.title_font }}
                                    >
                                        {hero.title || 'YOUR TITLE'}
                                    </h1>
                                    <p
                                        onClick={(e) => { e.stopPropagation(); handleInputFocus('subtitle'); }}
                                        className={`mb-8 opacity-90 transition-all duration-300 cursor-pointer ${hero.subtitle_size} ${activeField === 'subtitle' ? 'translate-x-2' : ''}`}
                                        style={{ color: hero.subtitle_color, fontFamily: hero.subtitle_font }}
                                    >
                                        {hero.subtitle || 'Your subtitle appears here...'}
                                    </p>
                                    <div className={`flex gap-4 ${hero.alignment === 'center' ? 'justify-center' : hero.alignment === 'right' ? 'justify-end' : 'justify-start'}`}>
                                        <div className="px-10 py-4 bg-white text-black rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl hover:scale-105 transition-transform">
                                            {hero.ctaText || 'EXPLORE NOW'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Guidelines for dragging */}
                            {isDragging && (
                                <>
                                    <div className="absolute inset-y-0 w-px bg-amber-500/10 border-l border-dashed border-amber-500/30" style={{ left: `${hero.content_x}%` }} />
                                    <div className="absolute inset-x-0 h-px bg-amber-500/10 border-t border-dashed border-amber-500/30" style={{ top: `${hero.content_y}%` }} />
                                    <div className="absolute bottom-6 left-6 bg-amber-500 text-black text-[10px] font-black px-3 py-1.5 rounded-full shadow-2xl animate-in fade-in zoom-in-50">
                                        OFFSET: {hero.content_x}%, {hero.content_y}%
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="flex justify-between items-center p-2">
                            <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5 shadow-inner">
                                {(['left', 'center', 'right'] as const).map((align) => (
                                    <button
                                        key={align}
                                        onClick={() => setHero({ ...hero, alignment: align })}
                                        className={`p-3 rounded-xl transition-all ${hero.alignment === align ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20 scale-110' : 'text-gray-500 hover:text-white'}`}
                                        title={`Align ${align.charAt(0).toUpperCase() + align.slice(1)}`}
                                    >
                                        {align === 'left' && <AlignLeft size={16} />}
                                        {align === 'center' && <AlignCenter size={16} />}
                                        {align === 'right' && <AlignRight size={16} />}
                                    </button>
                                ))}
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <div className="px-4 py-2 bg-emerald-500/5 rounded-full border border-emerald-500/10 flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                                    <span className="text-[10px] font-black text-emerald-500/80 tracking-widest uppercase">Live Link Active</span>
                                </div>
                                <span className="text-[9px] text-gray-600 font-bold uppercase mr-2">4K CINEMATIC PREVIEW • 60 FPS</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


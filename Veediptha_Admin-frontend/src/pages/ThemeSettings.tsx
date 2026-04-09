import { useState, useEffect } from 'react';
import { Palette, Settings, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../utils/cn';
import { authFetch } from '../services/authFetch';
import { API_URL } from '../config';

interface ThemeColors {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
}

interface ThemeSettings {
    name: string;
    colors: ThemeColors;
    dark_mode_colors: ThemeColors;
    light_mode_colors: ThemeColors;
    button_styles: {
        borderRadius: string;
        padding: string;
        fontSize: string;
        fontWeight: string;
        textTransform: string;
    };
    typography: {
        fontFamily: string;
        headingFont: string;
    };
    animation_defaults: {
        duration: number;
        intensity: string;
    };
    global_background: {
        type: 'color' | 'gradient' | 'animation';
        color: string;
        gradient: {
            type: string;
            angle: string;
            stops: string[];
        };
        animation: {
            type: string;
            intensity: string;
        };
    };
    bg_blur: number;
    bg_brightness: number;
}

const COLOR_GUIDE = {
    primary: "Main brand color. Used for primary buttons, active states, and highlights.",
    secondary: "Support color. Used for secondary elements and subtle accents.",
    accent: "Attention Grabber. Used for badges, success states, or special call-outs.",
    background: "Main page floor. The deepest layer of the UI.",
    surface: "Card and Panel color. Used to distinguish content blocks from the background.",
    text: "Default typography color. Should have high contrast with the background."
};

const ThemeSettingsPage = () => {
    const [theme, setTheme] = useState<ThemeSettings | null>(null);
    const [saving, setSaving] = useState(false);
    const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        fetchTheme();
    }, []);

    const fetchTheme = async () => {
        try {
            const response = await fetch(`${API_URL}/theme/`);
            const data = await response.json();
            setTheme(data);
        } catch (error) {
            console.error('Failed to fetch theme:', error);
        }
    };

    const handleSave = async () => {
        if (!theme) return;
        setSaving(true);
        setStatusMsg(null);
        try {
            const response = await authFetch(`${API_URL}/theme/`, {
                method: 'PATCH',
                body: JSON.stringify(theme)
            });
            if (response.ok) {
                setStatusMsg({ type: 'success', text: 'Theme updated successfully!' });
            } else {
                setStatusMsg({ type: 'error', text: 'Failed to update theme.' });
            }
        } catch (error) {
            setStatusMsg({ type: 'error', text: 'Error saving theme settings.' });
        } finally {
            setSaving(false);
        }
    };

    const updateColor = (group: 'colors' | 'dark_mode_colors' | 'light_mode_colors', key: keyof ThemeColors, value: string) => {
        if (!theme) return;
        setTheme({
            ...theme,
            [group]: { ...theme[group], [key]: value }
        });
    };

    if (!theme) return <div className="p-8 text-slate-400">Loading settings...</div>;

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tighter">Global Branding</h1>
                    <p className="text-slate-400">Control colors, shapes, and styles for the whole website.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 px-8 py-3 bg-primary-600 hover:bg-primary-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary-500/20 transition-all disabled:opacity-50"
                >
                    {saving ? 'Saving...' : <><Save size={18} /> Save Branding</>}
                </button>
            </div>

            {statusMsg && (
                <div className={cn(
                    "p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-4",
                    statusMsg.type === 'success' ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"
                )}>
                    {statusMsg.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    <span className="text-sm font-bold uppercase tracking-wider">{statusMsg.text}</span>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Global Brand Colors */}
                <div className="lg:col-span-2 space-y-8">
                    <section className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 space-y-6">
                        <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-widest">
                            <Palette size={20} className="text-primary-500" />
                            Core Colors
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {(Object.keys(theme.colors) as Array<keyof ThemeColors>).map(key => (
                                <div key={key} className="space-y-2 p-4 bg-black/20 rounded-2xl border border-white/5">
                                    <div className="flex justify-between items-start mb-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">{key}</label>
                                        <div className="group relative">
                                            <AlertCircle size={14} className="text-slate-600 cursor-help" />
                                            <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-slate-800 text-[10px] text-slate-300 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 border border-white/10 shadow-2xl backdrop-blur-md">
                                                {COLOR_GUIDE[key]}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={theme.colors[key]}
                                            onChange={(e) => updateColor('colors', key, e.target.value)}
                                            className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-none"
                                        />
                                        <input
                                            type="text"
                                            value={theme.colors[key]}
                                            onChange={(e) => updateColor('colors', key, e.target.value)}
                                            className="flex-1 bg-transparent border-none text-sm text-white font-mono focus:ring-0 p-0"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Global Background Settings */}
                    <section className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 space-y-6">
                        <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-widest">
                            <Settings size={20} className="text-slate-400" />
                            Global Background
                        </h2>
                        <div className="space-y-8">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">Background Type</label>
                                <div className="grid grid-cols-3 gap-3 bg-black/40 p-1 rounded-2xl">
                                    {(['color', 'gradient', 'animation'] as const).map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setTheme({
                                                ...theme,
                                                global_background: { ...theme.global_background, type }
                                            })}
                                            className={cn(
                                                "py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                                theme.global_background.type === type ? "bg-white/5 text-primary-400" : "text-slate-600 hover:text-slate-400"
                                            )}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {theme.global_background.type === 'animation' && (
                                <div className="space-y-6 animate-in slide-in-from-top-2">
                                    <div>
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">Animation Style</label>
                                        <div className="grid grid-cols-3 gap-3 bg-black/40 p-1 rounded-2xl">
                                            {['mesh', 'fluid', 'particles'].map(style => (
                                                <button
                                                    key={style}
                                                    onClick={() => setTheme({
                                                        ...theme,
                                                        global_background: {
                                                            ...theme.global_background,
                                                            animation: { ...theme.global_background.animation, type: style }
                                                        }
                                                    })}
                                                    className={cn(
                                                        "py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                                        theme.global_background.animation.type === style ? "bg-white/10 text-white" : "text-slate-600"
                                                    )}
                                                >
                                                    {style}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">Intensity</label>
                                        <select
                                            value={theme.global_background.animation.intensity}
                                            onChange={(e) => setTheme({
                                                ...theme,
                                                global_background: {
                                                    ...theme.global_background,
                                                    animation: { ...theme.global_background.animation, intensity: e.target.value }
                                                }
                                            })}
                                            className="w-full bg-black/40 border border-white/5 text-xs text-white rounded-xl p-3 focus:ring-0"
                                        >
                                            <option value="low">Subtle (Balanced)</option>
                                            <option value="medium">Medium (Dynamic)</option>
                                            <option value="high">High (High Performance)</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            {theme.global_background.type === 'gradient' && (
                                <div className="space-y-6 animate-in slide-in-from-top-2">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {theme.global_background.gradient.stops.map((stop, idx) => (
                                            <div key={idx} className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Color Stop {idx + 1}</label>
                                                <div className="flex items-center gap-3 p-2 bg-black/20 rounded-2xl border border-white/5">
                                                    <input
                                                        type="color"
                                                        value={stop}
                                                        onChange={(e) => {
                                                            const newStops = [...theme.global_background.gradient.stops];
                                                            newStops[idx] = e.target.value;
                                                            setTheme({
                                                                ...theme,
                                                                global_background: {
                                                                    ...theme.global_background,
                                                                    gradient: { ...theme.global_background.gradient, stops: newStops }
                                                                }
                                                            });
                                                        }}
                                                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none"
                                                    />
                                                    <span className="text-[10px] font-mono text-white">{stop}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Mode Specifics & Typography */}
                <div className="space-y-8">
                    <section className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6">
                        <h2 className="text-lg font-black text-white flex items-center gap-3 uppercase tracking-widest">
                            <Settings size={18} className="text-slate-400" />
                            Canvas Effects
                        </h2>

                        <div className="space-y-6">
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Background Blur</label>
                                    <span className="font-mono text-[10px] text-primary-400">{theme.bg_blur}px</span>
                                </div>
                                <input
                                    type="range" min="0" max="100" value={theme.bg_blur}
                                    onChange={(e) => setTheme({ ...theme, bg_blur: parseInt(e.target.value) })}
                                    className="w-full accent-primary-500 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Brightness Filter</label>
                                    <span className="font-mono text-[10px] text-primary-400">{theme.bg_brightness}%</span>
                                </div>
                                <input
                                    type="range" min="0" max="200" value={theme.bg_brightness}
                                    onChange={(e) => setTheme({ ...theme, bg_brightness: parseInt(e.target.value) })}
                                    className="w-full accent-primary-500 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
                                />
                                <p className="text-[10px] text-slate-600">Lower to 50% for reading overlaid text on busy images.</p>
                            </div>
                        </div>
                    </section>

                    <section className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6">
                        <h2 className="text-lg font-black text-white flex items-center gap-3 uppercase tracking-widest">
                            <Settings size={18} className="text-slate-400" />
                            UI Shapes
                        </h2>
                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">Corner Radius</label>
                                <div className="grid grid-cols-3 gap-3 bg-black/40 p-1 rounded-2xl">
                                    {[
                                        { label: 'Sharp', value: '0px' },
                                        { label: 'Rounded', value: '16px' },
                                        { label: 'Pill', value: '9999px' }
                                    ].map(shape => (
                                        <button
                                            key={shape.value}
                                            onClick={() => setTheme({
                                                ...theme,
                                                button_styles: { ...theme.button_styles, borderRadius: shape.value }
                                            })}
                                            className={cn(
                                                "py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                                theme.button_styles.borderRadius === shape.value ? "bg-white/5 text-primary-400" : "text-slate-600 hover:text-slate-400"
                                            )}
                                        >
                                            {shape.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6">
                        <div className="flex items-center gap-3">
                            <AlertCircle size={20} className="text-primary-500" />
                            <h2 className="text-sm font-black text-white uppercase tracking-widest">Theme Guide</h2>
                        </div>
                        <div className="space-y-4 text-[11px] leading-relaxed text-slate-500">
                            <p>
                                <strong className="text-slate-300">Gradients:</strong> Best for premium vibes. Use 135deg angles for natural flow.
                            </p>
                            <p>
                                <strong className="text-slate-300">Animations:</strong> Mesh is the most professional. High intensity may affect older devices.
                            </p>
                            <p>
                                <strong className="text-white">Pro Tip:</strong> Ensure your "Surface" color is slightly lighter than "Background" to create depth.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default ThemeSettingsPage;

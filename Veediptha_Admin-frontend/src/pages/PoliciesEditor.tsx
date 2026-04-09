import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Save, Trash2, FileText, Eye, EyeOff, GripVertical, Check, Code, Layout } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const DEFAULT_POLICIES = [
    { title: 'Privacy Policy', slug: 'privacy-policy', order: 0 },
    { title: 'Terms & Conditions', slug: 'terms-conditions', order: 1 },
    { title: 'Return & Refund Policy', slug: 'return-refund-policy', order: 2 },
    { title: 'Shipping Policy', slug: 'shipping-policy', order: 3 },
];

interface Policy {
    id?: string;
    _id?: string;
    title: string;
    slug: string;
    content: string;
    order: number;
    is_active: boolean;
    updated_at?: string;
}

function slugify(text: string) {
    return text.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

export default function PoliciesEditor() {
    const [policies, setPolicies] = useState<Policy[]>([]);
    const [selected, setSelected] = useState<Policy | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');
    const [isVisual, setIsVisual] = useState(true);
    const { token } = useAuth();

    const quillModules = {
        toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            ['link', 'clean'],
        ],
    };

    const quillFormats = [
        'header', 'bold', 'italic', 'underline', 'strike',
        'list', 'bullet', 'link'
    ];

    useEffect(() => {
        fetchPolicies();
    }, []);

    const fetchPolicies = async () => {
        try {
            const res = await fetch(`${API_URL}/policies/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (Array.isArray(data)) {
                setPolicies(data.sort((a: Policy, b: Policy) => a.order - b.order));
            }
        } catch (err) {
            setError('Failed to load policies');
        } finally {
            setLoading(false);
        }
    };

    const seedDefaults = async () => {
        for (const p of DEFAULT_POLICIES) {
            if (!policies.find(existing => existing.slug === p.slug)) {
                await fetch(`${API_URL}/policies/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ ...p, content: '', is_active: true })
                });
            }
        }
        fetchPolicies();
    };

    const addPolicy = () => {
        const newPolicy: Policy = {
            title: 'New Policy',
            slug: `policy-${Date.now()}`,
            content: '',
            order: policies.length,
            is_active: true,
        };
        setSelected(newPolicy);
    };

    const savePolicy = async () => {
        if (!selected) return;
        setSaving(true);
        setError('');
        try {
            const isNew = !selected.id && !selected._id;
            const id = selected.id || selected._id;
            const url = isNew ? `${API_URL}/policies/` : `${API_URL}/policies/${id}/`;
            const method = isNew ? 'POST' : 'PUT';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(selected)
            });

            if (!res.ok) throw new Error('Save failed');
            const data = await res.json();

            if (isNew) {
                setPolicies([...policies, data]);
            } else {
                setPolicies(policies.map(p => (p.id || p._id) === id ? data : p));
            }
            setSelected(data);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (err) {
            setError('Failed to save policy');
        } finally {
            setSaving(false);
        }
    };

    const deletePolicy = async (policy: Policy) => {
        const id = policy.id || policy._id;
        if (!id) {
            if (selected === policy) setSelected(null);
            return;
        }
        if (!confirm(`Delete "${policy.title}"?`)) return;
        try {
            await fetch(`${API_URL}/policies/${id}/`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            setPolicies(policies.filter(p => (p.id || p._id) !== id));
            if (selected && (selected.id || selected._id) === id) setSelected(null);
        } catch (err) {
            setError('Delete failed');
        }
    };

    const toggleActive = async (policy: Policy) => {
        const id = policy.id || policy._id;
        if (!id) return;
        const updated = { ...policy, is_active: !policy.is_active };
        try {
            await fetch(`${API_URL}/policies/${id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(updated)
            });
            setPolicies(policies.map(p => (p.id || p._id) === id ? updated : p));
            if (selected && (selected.id || selected._id) === id) setSelected(updated);
        } catch {
            setError('Toggle failed');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
        </div>
    );

    return (
        <div className="flex h-[calc(100vh-80px)] gap-0">
            {/* Left Sidebar — Policy List */}
            <aside className="w-80 bg-[#0c0f12] border-r border-white/5 flex flex-col shrink-0">
                <div className="p-6 border-b border-white/5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-black text-white uppercase tracking-widest">Policies</h2>
                        <div className="flex gap-2">
                            {policies.length === 0 && (
                                <button
                                    onClick={seedDefaults}
                                    className="text-[9px] px-2 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg font-bold uppercase tracking-wider hover:bg-amber-500/20 transition-all"
                                >
                                    Seed Defaults
                                </button>
                            )}
                            <button
                                onClick={addPolicy}
                                className="p-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-all"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-500">
                        {policies.length} policies · visible to customers
                    </p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {policies.length === 0 && (
                        <div className="text-center py-8">
                            <FileText size={32} className="text-slate-700 mx-auto mb-3" />
                            <p className="text-slate-600 text-xs">No policies yet.</p>
                            <button onClick={seedDefaults} className="mt-3 text-primary-400 text-xs hover:underline">Seed 4 default policies</button>
                        </div>
                    )}
                    {policies.map(policy => {
                        const id = policy.id || policy._id;
                        const isSelected = selected && (selected.id || selected._id) === id;
                        return (
                            <motion.div
                                key={id || policy.slug}
                                layout
                                className={`p-3 rounded-xl border cursor-pointer transition-all group ${isSelected
                                    ? 'bg-primary-500/10 border-primary-500/30'
                                    : 'hover:bg-white/5 border-transparent hover:border-white/5'
                                    }`}
                                onClick={() => setSelected(policy)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                        <GripVertical size={12} className="text-slate-600 shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-xs font-bold truncate ${isSelected ? 'text-primary-400' : 'text-slate-300'}`}>{policy.title}</p>
                                            <p className="text-[9px] text-slate-600 truncate">/{policy.slug}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); toggleActive(policy); }}
                                            className={`p-1 rounded ${policy.is_active ? 'text-green-400' : 'text-slate-600'} hover:bg-white/10 transition-all`}
                                            title={policy.is_active ? 'Active — click to hide' : 'Hidden — click to publish'}
                                        >
                                            {policy.is_active ? <Eye size={11} /> : <EyeOff size={11} />}
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); deletePolicy(policy); }}
                                            className="p-1 rounded text-red-500 hover:bg-red-500/10 transition-all"
                                        >
                                            <Trash2 size={11} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </aside>

            {/* Right — Policy Editor */}
            <div className="flex-1 flex flex-col bg-[#080a0b]">
                {!selected ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                        <FileText size={48} className="text-slate-700 mb-4" />
                        <h3 className="text-slate-400 font-bold text-lg mb-2">Select a Policy to Edit</h3>
                        <p className="text-slate-600 text-sm max-w-sm">Choose a policy from the sidebar or click + to create a new one</p>
                        {policies.length === 0 && (
                            <button onClick={seedDefaults} className="mt-6 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-bold text-sm transition-all">
                                Seed Default Policies
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col h-full">
                        {/* Top Bar */}
                        <div className="h-14 border-b border-white/5 px-6 flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-4 flex-1">
                                <FileText size={16} className="text-primary-400" />
                                <input
                                    type="text"
                                    value={selected.title}
                                    onChange={e => setSelected({ ...selected, title: e.target.value, slug: slugify(e.target.value) })}
                                    className="bg-transparent text-white font-bold text-sm border-none focus:ring-0 flex-1"
                                    placeholder="Policy Title"
                                />
                                <span className="text-[9px] text-slate-600 font-mono">/{selected.slug}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                {error && <span className="text-red-400 text-xs">{error}</span>}
                                <button
                                    onClick={() => toggleActive(selected)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border ${selected.is_active
                                        ? 'border-green-500/30 text-green-400 bg-green-500/10'
                                        : 'border-slate-600 text-slate-500 bg-transparent'
                                        }`}
                                >
                                    {selected.is_active ? <Eye size={12} /> : <EyeOff size={12} />}
                                    {selected.is_active ? 'Published' : 'Hidden'}
                                </button>
                                <button
                                    onClick={savePolicy}
                                    disabled={saving}
                                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50"
                                >
                                    {saved ? <Check size={14} className="text-green-300" /> : <Save size={14} />}
                                    {saved ? 'Saved!' : saving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </div>

                        {/* Content Editor */}
                        <div className="flex-1 p-6 overflow-y-auto">
                            <div className="max-w-3xl mx-auto space-y-4">
                                <div>
                                    <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2 block">
                                        Slug (URL)
                                    </label>
                                    <input
                                        type="text"
                                        value={selected.slug}
                                        onChange={e => setSelected({ ...selected, slug: slugify(e.target.value) })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white text-sm font-mono focus:ring-1 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <div>
                                            <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">
                                                Policy Content
                                            </label>
                                            <p className="text-[10px] text-slate-600 mt-1">
                                                {isVisual ? 'Rich Text Editor — standard formatting supported' : 'Source Code Editor — manual HTML control'}
                                            </p>
                                        </div>
                                        <div className="flex bg-white/5 rounded-lg p-1 border border-white/5">
                                            <button
                                                onClick={() => setIsVisual(true)}
                                                className={`flex items-center gap-2 px-3 py-1 rounded-md text-[10px] font-bold transition-all ${isVisual ? 'bg-primary-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                                            >
                                                <Layout size={12} />
                                                Visual
                                            </button>
                                            <button
                                                onClick={() => setIsVisual(false)}
                                                className={`flex items-center gap-2 px-3 py-1 rounded-md text-[10px] font-bold transition-all ${!isVisual ? 'bg-primary-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                                            >
                                                <Code size={12} />
                                                HTML
                                            </button>
                                        </div>
                                    </div>

                                    {isVisual ? (
                                        <div className="quill-editor-container bg-white/5 border border-white/10 rounded-xl overflow-hidden min-h-[400px]">
                                            <style>{`
                                                .ql-toolbar.ql-snow { border: none !important; border-bottom: 1px solid rgba(255,255,255,0.05) !important; background: rgba(255,255,255,0.02); }
                                                .ql-container.ql-snow { border: none !important; font-family: inherit; font-size: 14px; color: #d1d5db; min-h: 400px; }
                                                .ql-editor { min-height: 400px; padding: 24px; line-height: 1.8; }
                                                .ql-editor p { margin-bottom: 12px; }
                                                .ql-editor h1, .ql-editor h2, .ql-editor h3 { color: #fff; margin: 24px 0 16px; border: none; font-family: "Outfit", sans-serif; }
                                                .ql-snow .ql-stroke { stroke: #94a3b8; }
                                                .ql-snow .ql-fill { fill: #94a3b8; }
                                                .ql-snow .ql-picker { color: #94a3b8; }
                                            `}</style>
                                            <ReactQuill
                                                theme="snow"
                                                value={selected.content}
                                                onChange={(val) => setSelected({ ...selected, content: val })}
                                                modules={quillModules}
                                                formats={quillFormats}
                                                placeholder="Write your policy content here..."
                                            />
                                        </div>
                                    ) : (
                                        <textarea
                                            value={selected.content}
                                            onChange={e => setSelected({ ...selected, content: e.target.value })}
                                            rows={22}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-6 text-slate-300 text-sm font-mono leading-relaxed focus:ring-1 focus:ring-primary-500 outline-none resize-none min-h-[440px]"
                                            placeholder={`<h2>Section Title</h2>\n\n<p>Write your policy text here...</p>`}
                                        />
                                    )}
                                </div>
                                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                                    <div>
                                        <p className="text-xs font-bold text-white">Display Order</p>
                                        <p className="text-[10px] text-slate-500">Controls the order shown on the Policies page</p>
                                    </div>
                                    <input
                                        type="number"
                                        value={selected.order}
                                        onChange={e => setSelected({ ...selected, order: parseInt(e.target.value) || 0 })}
                                        className="w-20 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm text-center focus:ring-1 focus:ring-primary-500 outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

import { useState, useEffect } from 'react';
import {
    ArrowLeft,
    Save,
    Image as ImageIcon,
    Play,
    GripVertical,
    Trash2,
    Layout as LayoutIcon,
    Heading1,
    Heading2,
    AlignLeft,
    Upload,
    FileSpreadsheet,
    Type,
    Plus
} from 'lucide-react';
import { motion } from 'framer-motion';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import * as XLSX from 'xlsx';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Reorder } from 'framer-motion';
import type { Story, StoryContent } from '../types';
import api from '../services/api';

const PALETTE_ITEMS = [
    { type: 'heading', icon: Heading1, label: 'Main Heading', description: 'Large cinematic title' },
    { type: 'subheading', icon: Heading2, label: 'Sub-heading', description: 'Section divider' },
    { type: 'text', icon: AlignLeft, label: 'Paragraph', description: 'Rich storytelling text' },
    { type: 'image', icon: ImageIcon, label: 'Image', description: 'High-quality photo' },
    { type: 'video', icon: Play, label: 'Video', description: 'Cinematic video clip' },
];

const WEBSITE_URL = import.meta.env.VITE_WEBSITE_URL || 'http://localhost:5176';

const resolveImageUrl = (url: string | undefined) => {
    if (!url) return '';
    if (url.startsWith('data:') || url.startsWith('http')) return url;
    
    let path = url.startsWith('/') ? url : `/${url}`;
    if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
        path = `/media${path}`;
    }
    return `https://testsitesdev.cloud${path}`;
};

const StoryEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { stories, addStory, updateStory } = useStore();
    const isNew = !id || id === 'new';

    const [storyData, setStoryData] = useState<Story>({
        title: '',
        subtitle: '',
        thumbnailImage: '',
        heroImage: '',
        shortExcerpt: '',
        fullStoryContent: [],
        is_active: true,
        format: 'narrative'
    });

    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [draggingType, setDraggingType] = useState<string | null>(null);

    useEffect(() => {
        if (!isNew && id) {
            // Optimistically load summary from context instantly
            const story = stories.find(s => (s.id === id || s._id === id));
            if (story && (!storyData.title)) {
                setStoryData({
                    ...story,
                    fullStoryContent: (story.fullStoryContent || []).map(block => ({
                        ...block,
                        id: block.id || (block as any)._id || `blk_${Math.random().toString(36).substr(2, 9)}`
                    }))
                });
            }

            // Immediately fetch the exact story from the backend to get the unstripped 'fullStoryContent'
            const fetchFullStory = async () => {
                try {
                    const res = await api.get(`/stories/${id}/`);
                    const fullObj = res.data;
                    if (fullObj) {
                        // Autodetect format if not present
                        let detectedFormat = fullObj.format;
                        if (!detectedFormat) {
                            const title = (fullObj.title || '').toLowerCase();
                            const content = fullObj.fullStoryContent || [];
                            const firstBlock = content[0] || {};

                            if (title.includes('catering')) detectedFormat = 'catering';
                            else if (title.includes('customer') || firstBlock.text) detectedFormat = 'experience';
                            else if (title.includes('vidya') || title.includes('pradeep') || firstBlock.signature) detectedFormat = 'owner';
                            else detectedFormat = 'narrative';
                        }

                        setStoryData({
                            ...fullObj,
                            format: detectedFormat,
                            fullStoryContent: (fullObj.fullStoryContent || []).map((block: any) => ({
                                ...block,
                                id: block.id || block._id || `blk_${Math.random().toString(36).substr(2, 9)}`
                            }))
                        });
                    }
                } catch (error) {
                    console.error("Failed to fetch full story workspace details:", error);
                }
            };
            fetchFullStory();
        }
        // Run only once per story load
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, isNew]);

    const handleSave = async () => {
        if (!storyData.title) {
            alert('Please enter a story title.');
            return;
        }
        if (!storyData.thumbnailImage) {
            alert('Please upload a Card Thumbnail image.');
            return;
        }
        if (!storyData.heroImage) {
            alert('Please upload a Hero Background image.');
            return;
        }
        if (!storyData.shortExcerpt) {
            alert('Please provide a Short Excerpt for the preview.');
            return;
        }

        setIsSaving(true);
        try {
            if (isNew) {
                await addStory(storyData);
            } else if (id) {
                await updateStory(id!, storyData);
            }
            navigate('/stories');
        } catch (err: any) {
            console.error(err);
            alert(`Failed to save story: ${err.message || 'Unknown error'}`);
        } finally {
            setIsSaving(false);
        }
    };

    const addBlock = (type: string, index?: number) => {
        const newBlock: StoryContent = {
            id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            type: type as any,
            content: (type === 'text' || type === 'heading' || type === 'subheading') ? '' : undefined,
            url: (type === 'image' || type === 'video') ? '' : undefined,
            caption: (type === 'image' || type === 'video') ? '' : undefined
        };

        const newContent = [...storyData.fullStoryContent];
        if (typeof index === 'number') {
            newContent.splice(index, 0, newBlock);
        } else {
            newContent.push(newBlock);
        }

        setStoryData({ ...storyData, fullStoryContent: newContent });
    };

    const updateBlock = (blockId: string, updates: Partial<StoryContent>) => {
        setStoryData({
            ...storyData,
            fullStoryContent: storyData.fullStoryContent.map(blk =>
                blk.id === blockId ? { ...blk, ...updates } : blk
            )
        });
    };

    const removeBlock = (blockId: string) => {
        setStoryData({
            ...storyData,
            fullStoryContent: storyData.fullStoryContent.filter(blk => blk.id !== blockId)
        });
    };

    const handleFileUpload = async (blockId: string, file: File | undefined, field: 'url' | 'thumbnailImage' | 'heroImage') => {
        if (!file) return;
        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post('/upload/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const fileUrl = res.data.filename;
            if (blockId === 'root') {
                setStoryData(prev => ({ ...prev, [field]: fileUrl }));
            } else {
                updateBlock(blockId, { [field]: fileUrl });
            }
        } catch (error: any) {
            console.error('Upload failed:', error);
            alert('Failed to upload media. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleExcelUpload = async (file: File) => {
        try {
            setIsUploading(true);
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(firstSheet) as any[];

                const getVal = (row: any, keys: string[]) => {
                    const foundKey = Object.keys(row).find(k => keys.some(target => k.toLowerCase().trim() === target.toLowerCase().trim()));
                    return foundKey ? row[foundKey] : '';
                };

                const newBlocks: StoryContent[] = jsonData.map((row, idx) => ({
                    id: `bulk_${Date.now()}_${idx}`,
                    type: storyData.format === 'owner' ? 'owner' : (storyData.format === 'catering' ? 'experience' : 'quote'),
                    name: getVal(row, ['Name', 'Reviewer', 'Author', 'Client']) || 'Valued Customer',
                    category_type: getVal(row, ['Category', 'Type', 'Event Type', 'Event']) || '',
                    text: getVal(row, ['Review', 'Testimonial', 'Content', 'Text', 'Story']) || '',
                    signature: getVal(row, ['Signature', 'Title', 'Role']) || '',
                    color: getVal(row, ['Color', 'Hex', 'Theme']) || (storyData.format === 'catering' ? '#fbbf24' : '#4ade80'),
                    is_active: true
                }));

                setStoryData(prev => ({
                    ...prev,
                    fullStoryContent: [...(prev.fullStoryContent || []), ...newBlocks]
                }));
                alert(`SUCCESS: ${newBlocks.length} records appended to your story workspace!`);
            };
            reader.readAsArrayBuffer(file);
        } catch (error) {
            console.error('Excel processing failed:', error);
            alert('CRITICAL: Failed to process Excel file. Please use the "Download Sample Template" below to ensure your headers are correct.');
        } finally {
            setIsUploading(false);
        }
    };

    const downloadTemplate = () => {
        const headers = ['Name', 'Review', 'Category', 'Signature', 'Color'];
        const sampleRows = [
            { 
                Name: 'Sample Name', 
                Review: 'This is where the story or review content goes. You can use Bold/Italic tags if you know them, but plain text is fine!', 
                Category: 'E.g. Corporate Event / Personal', 
                Signature: 'E.g. Food Blogger / Founder', 
                Color: '#4ade80' 
            }
        ];
        const worksheet = XLSX.utils.json_to_sheet(sampleRows, { header: headers });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Videeptha_Template");
        XLSX.writeFile(workbook, "Videeptha_Story_Template.xlsx");
    };

    const STORY_FORMATS = [
        { id: 'narrative', label: 'Cinematic Narrative', icon: LayoutIcon, desc: 'Drag-and-drop block builder for rich stories' },
        { id: 'experience', label: 'Customer Reviews', icon: AlignLeft, desc: 'Simple list of customer testimonial cards' },
        { id: 'catering', label: 'Catering Stories', icon: FileSpreadsheet, desc: 'Event reviews with category & service info' },
        { id: 'owner', label: 'Owner Profiles', icon: Type, desc: 'Dedicated layout for Vidya & Pradeep' },
    ];

    // Drag-from-palette logic
    const onPaletteDragStart = (type: string) => {
        setDraggingType(type);
    };

    const onPaletteDragEnd = () => {
        setDraggingType(null);
    };

    const onDropOnZone = (index: number) => {
        if (draggingType) {
            addBlock(draggingType, index);
            setDraggingType(null);
        }
    };

    const DropZone = ({ index, label }: { index: number, label?: string }) => {
        const [isOver, setIsOver] = useState(false);

        return (
            <div
                onDragOver={(e) => { e.preventDefault(); setIsOver(true); }}
                onDragLeave={() => setIsOver(false)}
                onDrop={() => { setIsOver(false); onDropOnZone(index); }}
                className={`relative transition-all duration-300 ${isOver ? 'py-12' : 'py-2'} group`}
            >
                <div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 rounded-full transition-all duration-300 ${isOver ? 'bg-primary-500 scale-x-100 opacity-100' : 'bg-white/5 scale-x-0 opacity-0 group-hover:scale-x-50 group-hover:opacity-20'}`} />
                {isOver && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-primary-500 text-white px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-2xl shadow-primary-500/50 animate-bounce">
                            DROP TO INSERT {draggingType?.toUpperCase()}
                        </div>
                    </div>
                )}
                {!isOver && label && (
                    <div className="flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={() => addBlock('text', index)}
                            className="bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-300 px-4 py-1.5 rounded-full border border-white/5 transition-all"
                        >
                            + Click to Insert Section
                        </button>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="h-screen bg-slate-950 text-slate-200 flex flex-col overflow-hidden">
            {/* Top Navigation */}
            <div className="sticky top-0 z-50 glass border-b border-white/5 py-4 px-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/stories" className="p-2 hover:bg-white/10 rounded-xl transition-all text-slate-400 hover:text-white">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-xl font-black text-white mb-0.5 tracking-tight">{isNew ? 'Create New Story' : 'Story Workspace'}</h1>
                        <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{storyData.title || 'Untitled Narrative'}</p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleSave}
                        disabled={isSaving || isUploading}
                        className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary-500/20 transition-all active:scale-95 group"
                    >
                        {isSaving || isUploading ? <Upload className="animate-bounce" size={18} /> : <Save className="group-hover:rotate-12 transition-transform" size={18} />}
                        <span>{isUploading ? 'UPLOADING...' : isNew ? 'PUBLISH STORY' : 'SAVE CHANGES'}</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar: Drag Palette */}
                <aside className="w-80 shrink-0 glass border-r border-white/5 flex flex-col p-8 space-y-8 overflow-y-auto hidden lg:flex select-none custom-scrollbar">
                    <section>
                        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8">Story Format</h3>
                        <div className="space-y-3">
                            {STORY_FORMATS.map((fmt) => (
                                <button
                                    key={fmt.id}
                                    onClick={() => {
                                        console.log(`Switching story format to: ${fmt.id}`);
                                        setStoryData(prev => ({ ...prev, format: fmt.id as any }));
                                    }}
                                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group cursor-pointer relative overflow-hidden ${storyData.format === fmt.id
                                        ? 'bg-primary-500/10 border-primary-500/30'
                                        : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05]'
                                        }`}
                                >
                                    <div className={`p-2.5 rounded-xl border transition-all ${storyData.format === fmt.id ? 'bg-primary-500 text-white border-primary-500' : 'bg-slate-900 border-white/5 text-slate-500'}`}>
                                        <fmt.icon size={18} />
                                    </div>
                                    <div>
                                        <p className={`text-xs font-black uppercase tracking-tight ${storyData.format === fmt.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{fmt.label}</p>
                                        <p className="text-[9px] text-slate-600 font-bold leading-tight">{fmt.desc}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </section>

                    {storyData.format === 'narrative' ? (
                        <section>
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8">Visual Library</h3>
                            <div className="space-y-4">
                                {PALETTE_ITEMS.map((item) => (
                                    <div
                                        key={item.type}
                                        draggable
                                        onDragStart={() => onPaletteDragStart(item.type)}
                                        onDragEnd={onPaletteDragEnd}
                                        onClick={() => addBlock(item.type)}
                                        className="flex items-center gap-4 p-5 rounded-3xl bg-white/[0.02] border border-white/5 cursor-grab active:cursor-grabbing hover:bg-white/[0.05] hover:border-primary-500/30 transition-all group relative overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center text-slate-400 group-hover:text-primary-400 group-hover:border-primary-500/30 transition-all shadow-xl">
                                            <item.icon size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-200 group-hover:text-white uppercase tracking-tight">{item.label}</p>
                                            <p className="text-[10px] text-slate-600 group-hover:text-slate-400 font-bold">{item.description}</p>
                                        </div>
                                        <div className="ml-auto text-slate-700 group-hover:text-primary-500 transition-colors">
                                            <GripVertical size={16} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ) : (
                        <section className="space-y-6">
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Bulk Import</h3>
                            <div className="p-6 bg-white/[0.02] border border-dashed border-white/10 rounded-3xl text-center space-y-4 group hover:border-primary-500/20 transition-all">
                                <div className="w-12 h-12 rounded-full bg-slate-950 flex items-center justify-center text-primary-500 mx-auto transform group-hover:scale-110 transition-transform">
                                    <FileSpreadsheet size={24} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-black text-white uppercase italic">Import via Excel</p>
                                    <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest leading-loose">Accepts .xlsx and .csv files.</p>
                                </div>
                                <div className="relative">
                                    <button className="w-full py-2.5 bg-primary-600/10 hover:bg-primary-600/20 text-primary-400 text-[10px] font-black uppercase rounded-xl border border-primary-500/20 transition-all">
                                        Choose File
                                    </button>
                                    <input
                                        type="file"
                                        accept=".xlsx, .xls, .csv"
                                        onChange={(e) => e.target.files?.[0] && handleExcelUpload(e.target.files[0])}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                </div>
                                <p className="text-[8px] text-slate-700 font-bold uppercase tracking-widest leading-relaxed pt-2">New reviews will be APPENDED to the existing story timeline.</p>
                            </div>

                            <div className="p-6 bg-slate-900/50 rounded-2xl border border-white/5 space-y-5">
                                <div className="flex items-center justify-between">
                                    <p className="text-[9px] font-black text-primary-500 uppercase tracking-[0.2em]">Import Logic</p>
                                    <button 
                                        onClick={downloadTemplate}
                                        className="text-[9px] text-white hover:text-primary-400 font-bold uppercase tracking-widest bg-white/5 px-3 py-1 rounded-lg border border-white/5 transition-all"
                                    >
                                        Download Sample
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    <p className="text-[10px] text-slate-400 font-bold leading-relaxed px-1">Ensure your Excel has these headers:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {['Name', 'Review', 'Category', 'Signature', 'Color'].map(h => (
                                            <span key={h} className="px-2.5 py-1 bg-primary-500/5 border border-primary-500/10 rounded-lg text-[8px] text-primary-400 font-mono font-bold uppercase tracking-widest">{h}</span>
                                        ))}
                                    </div>
                                    <p className="text-[9px] text-slate-600 font-medium italic leading-relaxed pt-1">Note: All uploads are APPENDED. Existing stories will remain safe.</p>
                                </div>
                            </div>
                        </section>
                    )}

                    <div className="mt-auto p-6 bg-primary-500/5 border border-primary-500/10 rounded-3xl">
                        <p className="text-[10px] text-primary-400/80 leading-relaxed font-bold uppercase tracking-widest mb-2">Editor Guide</p>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                            {storyData.format === 'narrative' 
                                ? 'DRAG elements and DROP them into the timeline. Use handles to reorder sections.'
                                : 'Manage individual review CARDS below. You can edit content directly in the cards or use Excel for bulk additions.'}
                        </p>
                    </div>
                </aside>

                {/* Main Story Canvas */}
                <main className="flex-1 overflow-y-auto bg-[#080a06] p-8 lg:px-24 lg:py-16 custom-scrollbar">
                    <div className="max-w-4xl mx-auto space-y-16">
                        {/* Story Identity */}
                        <section className="space-y-12">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em]">Story Title</label>
                                <input
                                    type="text"
                                    value={storyData.title}
                                    onChange={e => setStoryData({ ...storyData, title: e.target.value })}
                                    className="w-full bg-transparent border-none p-0 text-6xl font-black text-white placeholder:text-slate-900 outline-none focus:ring-0 leading-[1.1] tracking-tight"
                                    placeholder="The Legend of..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Subtitle / Tagline</label>
                                        <input
                                            type="text"
                                            value={storyData.subtitle}
                                            onChange={e => setStoryData({ ...storyData, subtitle: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-white focus:ring-2 focus:ring-primary-500 transition-all outline-none font-bold"
                                            placeholder="Write something evocative..."
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest block">Short Excerpt (Search Friendly)</label>
                                        <textarea
                                            value={storyData.shortExcerpt}
                                            onChange={e => setStoryData({ ...storyData, shortExcerpt: e.target.value })}
                                            className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-slate-300 focus:ring-2 focus:ring-primary-500 transition-all outline-none resize-none h-40 leading-relaxed"
                                            placeholder="Summarize the soul of this story..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Cinematic Covers</label>
                                    <div className="grid grid-cols-2 gap-6">
                                        {/* Thumbnail Browse */}
                                        <div className="flex flex-col gap-4">
                                            <div className="group relative aspect-[4/3] rounded-[2rem] bg-slate-900 border-2 border-dashed border-white/5 transition-all overflow-hidden shadow-2xl flex items-center justify-center">
                                                {storyData.thumbnailImage ? (
                                                    storyData.thumbnailImage.toLowerCase().endsWith('.mp4') || storyData.thumbnailImage.toLowerCase().endsWith('.webm') ? (
                                                        <video src={resolveImageUrl(storyData.thumbnailImage)} className="w-full h-full object-cover" autoPlay muted loop playsInline />
                                                    ) : (
                                                        <img src={resolveImageUrl(storyData.thumbnailImage)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                                    )
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-700 p-6 text-center cursor-pointer">
                                                        <Upload size={28} className="mb-3 opacity-20" />
                                                        <span className="text-[9px] font-black uppercase tracking-widest">Browse Card Thumbnail</span>
                                                        <input type="file" accept="image/*" onChange={e => handleFileUpload('root', e.target.files?.[0], 'thumbnailImage')} className="absolute inset-0 opacity-0 cursor-pointer" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex justify-center">
                                                <div className="relative overflow-hidden cursor-pointer hover:bg-white/5 px-4 py-2 rounded-full border border-primary-500/20 bg-primary-500/10 transition-colors inline-flex">
                                                    <span className="text-[9px] font-black text-primary-500 uppercase flex items-center gap-2">
                                                        <Upload size={12} /> {storyData.thumbnailImage ? 'Change Thumbnail' : 'Upload Thumbnail'}
                                                    </span>
                                                    <input type="file" accept="image/*" onChange={e => handleFileUpload('root', e.target.files?.[0], 'thumbnailImage')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Hero Browse */}
                                        <div className="flex flex-col gap-4">
                                            <div className="group relative aspect-[4/3] rounded-[2rem] bg-slate-900 border-2 border-dashed border-white/5 transition-all overflow-hidden shadow-2xl flex items-center justify-center">
                                                {storyData.heroImage ? (
                                                    storyData.heroImage.toLowerCase().endsWith('.mp4') || storyData.heroImage.toLowerCase().endsWith('.webm') ? (
                                                        <video src={resolveImageUrl(storyData.heroImage)} className="w-full h-full object-cover" autoPlay muted loop playsInline />
                                                    ) : (
                                                        <img src={resolveImageUrl(storyData.heroImage)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                                    )
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-700 p-6 text-center cursor-pointer">
                                                        <ImageIcon size={28} className="mb-3 opacity-20" />
                                                        <span className="text-[9px] font-black uppercase tracking-widest">Browse Hero Video/Image</span>
                                                        <input type="file" accept="image/*,video/*" onChange={e => handleFileUpload('root', e.target.files?.[0], 'heroImage')} className="absolute inset-0 opacity-0 cursor-pointer" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex justify-center">
                                                <div className="relative overflow-hidden cursor-pointer hover:bg-white/5 px-4 py-2 rounded-full border border-primary-500/20 bg-primary-500/10 transition-colors inline-flex">
                                                    <span className="text-[9px] font-black text-primary-500 uppercase flex items-center gap-2">
                                                        <ImageIcon size={12} /> {storyData.heroImage ? 'Change Video/Image' : 'Upload Video/Image'}
                                                    </span>
                                                    <input type="file" accept="image/*,video/*" onChange={e => handleFileUpload('root', e.target.files?.[0], 'heroImage')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-[9px] text-slate-700 italic font-medium">Card image is for the preview grid. Hero image is for the immersive details header.</p>
                                </div>
                            </div>
                        </section>

                        <div className="h-px bg-gradient-to-r from-transparent via-white/5 to-transparent w-full" />

                        {/* Story Builder Timeline */}
                        <section className="space-y-4">
                            <div className="flex items-center gap-4 mb-10">
                                <div className="h-px flex-1 bg-white/5" />
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">
                                    {storyData.format === 'narrative' ? 'Chronological Narrative' : (storyData.format === 'experience' ? 'Customer Testimonials' : (storyData.format === 'catering' ? 'Catering Reviews' : 'Owner Narrative'))}
                                </h3>
                                <div className="h-px flex-1 bg-white/5" />
                            </div>

                            <div className="space-y-6">
                                {storyData.fullStoryContent.length === 0 && (
                                    <div className="py-24 flex flex-col items-center justify-center text-slate-800 space-y-8 select-none">
                                        <div className="w-32 h-32 rounded-full bg-white/[0.01] border border-white/5 flex items-center justify-center shadow-inner">
                                            <LayoutIcon size={48} className="opacity-10" />
                                        </div>
                                        <div className="text-center space-y-2">
                                            <p className="font-black text-slate-700 uppercase tracking-widest text-sm">Narrative Canvas is Empty</p>
                                            <p className="text-xs max-w-xs text-slate-800 font-bold uppercase tracking-tight">Your story's heart is beating, add some chapters to bring it to life.</p>
                                        </div>
                                    </div>
                                )}

                                {storyData.format === 'narrative' ? (
                                    <Reorder.Group axis="y" values={storyData.fullStoryContent} onReorder={(newOrder) => setStoryData({ ...storyData, fullStoryContent: newOrder })} className="space-y-4">
                                        <DropZone index={0} label="Start Story Here" />
                                        {storyData.fullStoryContent.map((block, idx) => (
                                            <Reorder.Item key={block.id} value={block} className="group relative">
                                                <div className="absolute -left-16 top-1/2 -translate-y-1/2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all z-10">
                                                    <div className="p-3 glass rounded-2xl cursor-grab active:cursor-grabbing border border-white/10 shadow-2xl">
                                                        <GripVertical size={20} className="text-primary-500" />
                                                    </div>
                                                    <button onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }} className="p-3 glass rounded-2xl border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-2xl">
                                                        <Trash2 size={20} />
                                                    </button>
                                                </div>

                                                <div className="bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 rounded-[2.5rem] p-10 transition-all relative group-focus-within:border-primary-500/30">
                                                    <div className="flex items-center gap-3 mb-8">
                                                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary-500 bg-primary-500/10 px-4 py-1.5 rounded-full border border-primary-500/20 shadow-lg">
                                                            {block.type} BLOCK
                                                        </span>
                                                        <div className="h-px flex-1 bg-white/5" />
                                                    </div>

                                                    {/* Standard Narrative Editors */}
                                                    {block.type === 'heading' && (
                                                        <input type="text" value={block.content} onChange={e => updateBlock(block.id, { content: e.target.value })} className="w-full bg-transparent border-none p-0 text-4xl font-black text-white placeholder:text-slate-900 outline-none italic" placeholder="Chapter Title..." />
                                                    )}
                                                    {block.type === 'subheading' && (
                                                        <input type="text" value={block.content} onChange={e => updateBlock(block.id, { content: e.target.value })} className="w-full bg-transparent border-none p-0 text-2xl font-bold text-primary-400 placeholder:text-slate-900 outline-none" placeholder="Section Theme..." />
                                                    )}
                                                    {block.type === 'text' && (
                                                        <textarea value={block.content} onChange={e => updateBlock(block.id, { content: e.target.value })} className="w-full bg-transparent border-none p-0 text-slate-300 placeholder:text-slate-900 outline-none resize-none leading-relaxed text-xl font-medium" rows={Math.max(4, block.content?.split('\n').length || 0)} placeholder="Describe the moment in detail..." />
                                                    )}
                                                    {(block.type === 'image' || block.type === 'video') && (
                                                        <div className="space-y-10">
                                                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                                                                <div className="lg:col-span-7 space-y-6">
                                                                    <div className="group relative aspect-video rounded-3xl bg-slate-950 border-2 border-dashed border-white/5 hover:border-primary-500/40 transition-all overflow-hidden flex flex-col items-center justify-center text-slate-700 shadow-inner">
                                                                        {block.url ? (
                                                                            block.type === 'image' ? <img src={resolveImageUrl(block.url)} className="w-full h-full object-cover" /> : <video src={resolveImageUrl(block.url)} controls className="w-full h-full object-contain bg-black/40" />
                                                                        ) : (
                                                                            <div className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer">
                                                                                <Upload size={48} className="mb-4 opacity-10" />
                                                                                <span className="text-[10px] font-black uppercase tracking-widest">Browse {block.type} file</span>
                                                                                <input type="file" accept={block.type === 'image' ? "image/*" : "video/*"} onChange={e => handleFileUpload(block.id, e.target.files?.[0], 'url')} className="absolute inset-0 opacity-0 cursor-pointer" />
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <input type="text" value={block.url} onChange={e => updateBlock(block.id, { url: e.target.value })} className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-5 py-3 text-xs text-slate-500 outline-none focus:border-primary-500/50" placeholder="Media URL..." />
                                                                </div>
                                                                <div className="lg:col-span-5 flex flex-col gap-6">
                                                                    <textarea value={block.caption} onChange={e => updateBlock(block.id, { caption: e.target.value })} className="w-full bg-white/[0.03] border border-white/5 rounded-[2rem] px-6 py-6 text-sm text-slate-400 outline-none focus:border-primary-500/50 resize-none flex-1 min-h-[120px]" placeholder="Context snippet..." />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="mt-4"><DropZone index={idx + 1} /></div>
                                            </Reorder.Item>
                                        ))}
                                    </Reorder.Group>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
                                        {storyData.fullStoryContent.map((card) => (
                                            <motion.div
                                                key={card.id}
                                                layout
                                                className="group relative bg-[#0c0f12] border border-white/5 rounded-[2rem] p-8 flex flex-col gap-6 hover:border-primary-500/30 transition-all overflow-hidden"
                                            >
                                                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                                                {/* Card Header & Controls */}
                                                <div className="flex items-center justify-between relative z-10">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-sm" style={{ backgroundColor: card.color || '#4ade80' }}>
                                                            {card.name?.[0].toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <input
                                                                type="text"
                                                                value={card.name}
                                                                onChange={e => updateBlock(card.id, { name: e.target.value })}
                                                                className="bg-transparent border-none p-0 text-sm font-black text-white focus:ring-0 w-full"
                                                                placeholder="Name"
                                                            />
                                                            {storyData.format === 'catering' && (
                                                                <input
                                                                    type="text"
                                                                    value={card.category_type}
                                                                    onChange={e => updateBlock(card.id, { category_type: e.target.value })}
                                                                    className="bg-transparent border-none p-0 text-[10px] font-bold text-slate-500 focus:ring-0 w-full uppercase tracking-widest"
                                                                    placeholder="Event Type"
                                                                />
                                                            )}
                                                            {storyData.format === 'owner' && (
                                                                <input
                                                                    type="text"
                                                                    value={card.signature}
                                                                    onChange={e => updateBlock(card.id, { signature: e.target.value })}
                                                                    className="bg-transparent border-none p-0 text-[10px] font-bold text-primary-500 focus:ring-0 w-full uppercase tracking-widest"
                                                                    placeholder="Signature"
                                                                />
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="color"
                                                            value={card.color || '#4ade80'}
                                                            onChange={e => updateBlock(card.id, { color: e.target.value })}
                                                            className="w-8 h-8 rounded-full border-2 border-white/10 bg-transparent cursor-pointer"
                                                            title="Card Accent Color"
                                                        />
                                                        <button
                                                            onClick={() => removeBlock(card.id)}
                                                            className="p-2.5 rounded-xl border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-xl"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Card Content Editor - Professional Rich Text */}
                                                <div className="flex-1 relative z-10 flex flex-col gap-2">
                                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest pl-2">
                                                        {storyData.format === 'owner' ? 'Biography / Story' : 'Experience Context'}
                                                    </label>
                                                    <div className="quill-mini-container bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden min-h-[160px] focus-within:border-primary-500/30 transition-colors">
                                                        <style>{`
                                                            .quill-mini-container .ql-toolbar.ql-snow { border: none !important; border-bottom: 1px solid rgba(255,255,255,0.03) !important; background: rgba(255,255,255,0.01); padding: 6px 12px; }
                                                            .quill-mini-container .ql-container.ql-snow { border: none !important; font-family: inherit; font-size: 13px; color: #cbd5e1; }
                                                            .quill-mini-container .ql-editor { min-height: 140px; padding: 16px 20px; line-height: 1.7; }
                                                            .quill-mini-container .ql-editor.ql-blank::before { color: #334155; font-style: italic; left: 20px; }
                                                            .quill-mini-container .ql-snow .ql-stroke { stroke: #475569; }
                                                            .quill-mini-container .ql-snow .ql-fill { fill: #475569; }
                                                            .quill-mini-container .ql-snow .ql-picker { color: #475569; }
                                                        `}</style>
                                                        <ReactQuill
                                                            theme="snow"
                                                            value={card.text || card.content || ''}
                                                            onChange={(val: string) => updateBlock(card.id, storyData.format === 'owner' ? { content: val } : { text: val })}
                                                            modules={{ toolbar: [['bold', 'italic'], ['clean']] }}
                                                            placeholder={storyData.format === 'owner' ? "Share the owner's journey..." : "Write the review content here..."}
                                                        />
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                        <button
                                            onClick={() => addBlock(storyData.format === 'owner' ? 'owner' : 'experience')}
                                            className="group relative border-2 border-dashed border-white/5 rounded-[2rem] p-12 flex flex-col items-center justify-center text-slate-700 hover:border-primary-500/40 hover:text-primary-500 transition-all gap-4 bg-white/[0.01] hover:bg-primary-500/[0.02]"
                                        >
                                            <div className="w-16 h-16 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl">
                                                <Plus size={32} />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-sm font-black uppercase tracking-widest">Add New {storyData.format === 'catering' ? 'Catering Review' : (storyData.format === 'owner' ? 'Owner Bio' : 'Customer Review')}</p>
                                                <p className="text-[10px] font-bold uppercase tracking-tight opacity-50 mt-1">Or use the Excel button in sidebar to bulk upload</p>
                                            </div>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default StoryEditor;

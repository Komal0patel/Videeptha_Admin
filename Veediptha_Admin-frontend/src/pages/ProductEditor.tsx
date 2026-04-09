import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload, IndianRupee, Package, Tag, Info, AlertCircle, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { cn } from '../utils/cn';
import type { Product } from '../types';
import MediaUploader from '../components/MediaUploader';

const ProductEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { products, addProduct, updateProduct, mainCategories, subCategories } = useStore();
    const isNew = !id || id === 'new';

    // Local form state handles "image" as string and "price/stock" as string for input handling
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        main_category_id: '',
        subcategory_id: '',
        image: '',
        video: '',
        is_active: true,
        is_media_hidden: false
    });

    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!isNew && id) {
            const product = products.find(p => p.id === id || p._id === id);
            if (product) {
                setFormData({
                    name: product.name,
                    description: product.description,
                    price: product.price.toString(),
                    stock: product.stock.toString(),
                    main_category_id: product.main_category_id || '',
                    subcategory_id: product.subcategory_id || '',
                    image: product.images[0] || '',
                    video: product.videos ? product.videos[0] : '',
                    is_active: product.is_active,
                    is_media_hidden: product.is_media_hidden || false
                });
            }
        }
    }, [id, isNew, products, mainCategories, subCategories]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const productData: Product = {
            name: formData.name,
            description: formData.description,
            price: Number(formData.price) || 0,
            stock: Number(formData.stock) || 0,
            main_category_id: formData.main_category_id,
            subcategory_id: formData.subcategory_id,
            category_ids: formData.subcategory_id ? [formData.subcategory_id] : [],
            images: formData.image ? [formData.image] : [],
            videos: formData.video ? [formData.video] : [],
            is_active: formData.is_active,
            is_media_hidden: formData.is_media_hidden,
            attributes: {}
        };

        try {
            if (isNew) {
                await addProduct(productData);
            } else if (id) {
                await updateProduct(id, productData);
            }
            setSaveStatus('success');
            setMessage('Product saved successfully!');
            setTimeout(() => {
                navigate('/products');
            }, 1500);
        } catch (err: any) {
            console.error('Save product failed:', err);
            setSaveStatus('error');
            setMessage(typeof err === 'string' ? err : 'Failed to save product');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } finally {
            setSaving(false);
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/products" className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-100">
                            {isNew ? 'Add New Product' : 'Edit Product'}
                        </h1>
                        <p className="text-slate-400 mt-1">
                            {isNew ? 'Create a new item for your village menu.' : 'Update product details.'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {saveStatus !== 'idle' && (
                        <div className={cn(
                            "text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg border",
                            saveStatus === 'success' ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-red-500/10 border-red-500/50 text-red-400"
                        )}>
                            {message}
                        </div>
                    )}
                    <button
                        onClick={handleSubmit}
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
                                <Save size={20} />
                                <span>{saveStatus === 'success' ? 'Saved!' : 'Save Product'}</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass rounded-2xl p-6 border border-white/5 space-y-6">
                        <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                            <Info size={18} className="text-primary-400" />
                            Basic Information
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Product Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. Grandma's Chicken Curry"
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-100 placeholder:text-slate-600"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Describe the taste, ingredients, and story..."
                                    rows={4}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-100 placeholder:text-slate-600 resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="glass rounded-2xl p-6 border border-white/5 space-y-6">
                        <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                            <Upload size={18} className="text-primary-400" />
                            Media
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Image Upload */}
                            <div className="space-y-4">
                                <label className="block text-sm font-medium text-slate-400">Main Image</label>
                                <MediaUploader
                                    value={formData.image ? [formData.image] : []}
                                    onChange={(urls) => setFormData({ ...formData, image: urls[0] || '' })}
                                    accept="image/*"
                                    type="image"
                                />
                            </div>

                            {/* Video Upload */}
                            <div className="space-y-4">
                                <label className="block text-sm font-medium text-slate-400">Product Video</label>
                                <MediaUploader
                                    value={formData.video ? [formData.video] : []}
                                    onChange={(urls) => setFormData({ ...formData, video: urls[0] || '' })}
                                    accept="video/*"
                                    type="video"
                                />
                            </div>
                        </div>
                    </div>
                </div>


                {/* Right Column - Organization & Pricing */}
                <div className="space-y-6">
                    <div className="glass rounded-2xl p-6 border border-white/5 space-y-6">
                        <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                            <IndianRupee size={18} className="text-primary-400" />
                            Pricing & Stock
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Price (per 100g / 100ml)</label>
                                <div className="relative group">
                                    <IndianRupee size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500" />
                                    <input
                                        type="number"
                                        value={formData.price || ''}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        placeholder="e.g. 45.00"
                                        className="w-full pl-12 pr-4 py-4 bg-white/[0.03] border border-white/5 rounded-2xl focus:ring-2 focus:ring-primary-500 text-slate-100 placeholder:text-slate-800 transition-all shadow-inner font-black text-lg"
                                    />
                                </div>
                                <p className="text-[10px] text-slate-600 font-bold mt-2 ml-1 uppercase italic">* Total price will be calculated as (Quantity / 100) * Base Price.</p>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Stock Quantity (in Kg / Ltr)</label>
                                <div className="relative group">
                                    <Package size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500" />
                                    <input
                                        type="number"
                                        step="0.001"
                                        value={formData.stock || ''}
                                        onChange={e => setFormData({ ...formData, stock: e.target.value })}
                                        placeholder="e.g. 50.000"
                                        className="w-full pl-12 pr-4 py-4 bg-white/[0.03] border border-white/5 rounded-2xl focus:ring-2 focus:ring-primary-500 text-slate-100 placeholder:text-slate-800 transition-all shadow-inner font-black text-lg"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass rounded-2xl p-6 border border-white/5 space-y-6">
                        <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                            <Tag size={18} className="text-primary-400" />
                            Categorization
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Main Category</label>
                                <select 
                                    value={formData.main_category_id}
                                    onChange={e => setFormData({ ...formData, main_category_id: e.target.value, subcategory_id: '' })}
                                    className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-4 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-primary-500 appearance-none transition-all"
                                >
                                    <option value="" disabled>Select parent category...</option>
                                    {mainCategories.map(cat => (
                                        <option key={cat.id || cat._id} value={cat.id || cat._id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            <AnimatePresence>
                                {formData.main_category_id && (
                                    <motion.div 
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="space-y-2 overflow-hidden"
                                    >
                                        <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Subcategory</label>
                                        <select 
                                            value={formData.subcategory_id}
                                            onChange={e => setFormData({ ...formData, subcategory_id: e.target.value })}
                                            className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-4 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-primary-500 appearance-none transition-all"
                                        >
                                            <option value="" disabled>Select specific type...</option>
                                            {subCategories
                                                .filter(s => s.main_category_id === formData.main_category_id)
                                                .map(sub => (
                                                    <option key={sub.id || sub._id} value={sub.id || sub._id}>{sub.name}</option>
                                                ))
                                            }
                                        </select>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {!formData.main_category_id && (
                                <p className="text-[10px] text-slate-600 font-bold uppercase italic px-2">
                                    <AlertCircle size={10} className="inline mr-1 mb-0.5" /> Please select a Main Category first.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="glass rounded-2xl p-6 border border-white/5 space-y-6">
                        <div className="flex items-center justify-between p-4 bg-white/[0.02] rounded-2xl border border-white/5">
                            <div>
                                <p className="text-xs font-black text-white uppercase tracking-widest italic flex items-center gap-2">
                                    <Eye size={12} /> Media Visibility
                                </p>
                                <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase">Hide empty placeholders</p>
                            </div>
                            <button 
                                type="button"
                                onClick={() => setFormData({ ...formData, is_media_hidden: !formData.is_media_hidden })}
                                className={cn(
                                    "w-12 h-6 rounded-full relative transition-all",
                                    formData.is_media_hidden ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]" : "bg-slate-800"
                                )}
                            >
                                <div className={cn(
                                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                                    formData.is_media_hidden ? "right-1" : "left-1"
                                )} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductEditor;

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Tag, Calendar, Users, DollarSign, Target, Search, Check, Package } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { cn } from '../utils/cn';
import type { Coupon } from '../types';

const CouponEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { coupons, addCoupon, updateCoupon } = useStore();
    const isNew = !id || id === 'new';

    const [formData, setFormData] = useState({
        code: '',
        discount_type: 'percentage' as 'percentage' | 'flat',
        discount_value: '',
        min_cart_value: '',
        expiry_date: '',
        usage_limit: '',
        is_active: true,
        target_type: 'all' as 'all' | 'products' | 'categories',
        target_ids: [] as string[]
    });

    const [searchTerm, setSearchTerm] = useState('');

    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!isNew && id) {
            const coupon = coupons.find(c => c.id === id || c._id === id);
            if (coupon) {
                setFormData({
                    code: coupon.code,
                    discount_type: coupon.discount_type,
                    discount_value: coupon.discount_value.toString(),
                    min_cart_value: coupon.min_cart_value.toString(),
                    expiry_date: coupon.expiry_date || '',
                    usage_limit: coupon.usage_limit?.toString() || '',
                    is_active: coupon.is_active,
                    target_type: coupon.applied_to?.type || 'all',
                    target_ids: coupon.applied_to?.ids || []
                });
            }
        }
    }, [id, isNew, coupons]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const currentCoupon = coupons.find(c => c.id === id || c._id === id);
        const couponData: Coupon = {
            code: formData.code.toUpperCase(),
            discount_type: formData.discount_type,
            discount_value: Number(formData.discount_value),
            min_cart_value: Number(formData.min_cart_value),
            expiry_date: formData.expiry_date,
            usage_limit: Number(formData.usage_limit) || undefined,
            usage_count: isNew ? 0 : (currentCoupon?.usage_count || 0),
            is_active: formData.is_active,
            applied_to: { type: formData.target_type, ids: formData.target_ids }
        };

        try {
            if (isNew) {
                await addCoupon(couponData);
            } else if (id) {
                await updateCoupon(id, couponData);
            }
            navigate('/coupons');
        } catch (err) {
            console.error('Save coupon failed:', err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/coupons" className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-100">
                            {isNew ? 'Create Coupon' : 'Edit Coupon'}
                        </h1>
                        <p className="text-slate-400 mt-1">
                            {isNew ? 'Generate a new discount code.' : 'Update campaign details.'}
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleSubmit}
                    disabled={saving}
                    className={cn(
                        "flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-2 rounded-xl transition-all shadow-lg shadow-primary-500/20 font-bold disabled:opacity-50 disabled:cursor-not-allowed",
                        saving ? "animate-pulse" : ""
                    )}
                >
                    <Save size={20} />
                    <span>{saving ? 'Saving...' : 'Save Coupon'}</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto w-full">
                <div className="glass rounded-2xl p-6 border border-white/5 space-y-6">
                    <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                        <Tag size={18} className="text-primary-400" />
                        Campaign Details
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Coupon Code</label>
                            <input
                                type="text"
                                value={formData.code}
                                onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                placeholder="e.g. SUMMER20"
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-100 placeholder:text-slate-600 font-mono tracking-wider"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Discount Type</label>
                                <select
                                    value={formData.discount_type}
                                    onChange={e => setFormData({ ...formData, discount_type: e.target.value as 'percentage' | 'flat' })}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-100"
                                >
                                    <option value="percentage">Percentage (%)</option>
                                    <option value="flat">Flat Amount ($)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Value</label>
                                <input
                                    type="number"
                                    value={formData.discount_value}
                                    onChange={e => setFormData({ ...formData, discount_value: e.target.value })}
                                    placeholder="0"
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-100"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Minimum Cart Value</label>
                            <div className="relative">
                                <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="number"
                                    value={formData.min_cart_value}
                                    onChange={e => setFormData({ ...formData, min_cart_value: e.target.value })}
                                    placeholder="0.00"
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-100"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="glass rounded-2xl p-6 border border-white/5 space-y-6">
                    <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                        <Calendar size={18} className="text-primary-400" />
                        Limits & Validity
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Expiry Date</label>
                            <input
                                type="date"
                                value={formData.expiry_date}
                                onChange={e => setFormData({ ...formData, expiry_date: e.target.value })}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-100 placeholder:text-slate-600 block"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Usage Limit (Max Uses)</label>
                            <div className="relative">
                                <Users size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="number"
                                    value={formData.usage_limit}
                                    onChange={e => setFormData({ ...formData, usage_limit: e.target.value })}
                                    placeholder="Unlimited"
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-slate-100"
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-white/5">
                            <label className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={formData.is_active}
                                    onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                                    className="w-5 h-5 text-primary-500 rounded focus:ring-primary-500 bg-transparent border-slate-500"
                                />
                                <span className="font-medium text-slate-200">Review status: {formData.is_active ? 'Active' : 'Inactive'}</span>
                            </label>
                            <p className="text-xs text-slate-500 mt-2 px-1">Uncheck this box to disable the coupon without deleting it.</p>
                        </div>
                    </div>
                </div>

                {/* Targeting Section */}
                <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/5 space-y-6">
                    <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                        <Target size={18} className="text-primary-400" />
                        Campaign Targeting
                    </h2>

                    <div className="space-y-6">
                        <div className="flex p-1 bg-white/5 rounded-xl max-w-sm">
                            {(['all', 'categories', 'products'] as const).map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, target_type: type, target_ids: [] })}
                                    className={cn(
                                        "flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                        formData.target_type === type
                                            ? "bg-primary-600 text-white shadow-lg"
                                            : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                                    )}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>

                        {formData.target_type !== 'all' && (
                            <div className="space-y-4 animate-in fade-in duration-300">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                                    <input
                                        type="text"
                                        placeholder={`Search ${formData.target_type}...`}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all text-white"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                                    {formData.target_type === 'categories' ? (
                                        useStore().categories
                                            .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                            .map(cat => (
                                                <button
                                                    key={cat.id || cat._id}
                                                    type="button"
                                                    onClick={() => {
                                                        const idVal = cat.id || cat._id || cat.slug;
                                                        const isSelected = formData.target_ids.includes(idVal);
                                                        const next = isSelected
                                                            ? formData.target_ids.filter(i => i !== idVal)
                                                            : [...formData.target_ids, idVal];
                                                        setFormData({ ...formData, target_ids: next });
                                                    }}
                                                    className={cn(
                                                        "flex items-center justify-between p-3 rounded-xl border text-xs transition-all font-bold",
                                                        formData.target_ids.includes(cat.id || cat._id || cat.slug)
                                                            ? "bg-primary-600/10 border-primary-500/50 text-primary-400"
                                                            : "bg-white/5 border-transparent text-slate-400 hover:bg-white/10"
                                                    )}
                                                >
                                                    <span>{cat.name}</span>
                                                    {formData.target_ids.includes(cat.id || cat._id || cat.slug) && <Check size={14} />}
                                                </button>
                                            ))
                                    ) : (
                                        useStore().products
                                            .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                            .map(prod => (
                                                <button
                                                    key={prod.id || prod._id}
                                                    type="button"
                                                    onClick={() => {
                                                        const idVal = prod.id || prod._id;
                                                        if (!idVal) return;
                                                        const isSelected = formData.target_ids.includes(idVal);
                                                        const next = isSelected
                                                            ? formData.target_ids.filter(i => i !== idVal)
                                                            : [...formData.target_ids, idVal];
                                                        setFormData({ ...formData, target_ids: next });
                                                    }}
                                                    className={cn(
                                                        "flex items-center justify-between p-3 rounded-xl border text-xs transition-all font-bold",
                                                        formData.target_ids.includes(prod.id || prod._id || '')
                                                            ? "bg-primary-600/10 border-primary-500/50 text-primary-400"
                                                            : "bg-white/5 border-transparent text-slate-400 hover:bg-white/10"
                                                    )}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <Package size={14} className="text-slate-500" />
                                                        <span className="truncate max-w-[150px]">{prod.name}</span>
                                                    </div>
                                                    {formData.target_ids.includes(prod.id || prod._id || '') && <Check size={14} />}
                                                </button>
                                            ))
                                    )}
                                </div>
                            </div>
                        )}

                        {formData.target_type === 'all' && (
                            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6 text-center">
                                <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Check className="text-emerald-500" size={24} />
                                </div>
                                <h3 className="text-white font-bold mb-1">Global Campaign</h3>
                                <p className="text-slate-400 text-xs">This coupon will apply to all products across the entire store.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CouponEditor;

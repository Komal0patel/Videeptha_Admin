import { Plus, Edit2, Trash2, Tag, Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { cn } from '../utils/cn';

const PromotionList = () => {
    const { promotions, deletePromotion, updatePromotion } = useStore();

    const resolveMediaUrl = (url?: string) => {
        if (!url) return '';
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        
        let path = url.startsWith('/') ? url : `/${url}`;
        if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
            path = `/media${path}`;
        }
        return `https://testsitesdev.cloud${path}`;
    };

    const toggleStatus = (promo: any) => {
        updatePromotion(promo._id || promo.id, { ...promo, is_active: !promo.is_active });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Promotional Banners</h1>
                    <p className="text-slate-400 mt-1">Manage special offers, coupons, and big deal banners for the home page.</p>
                </div>
                <Link
                    to="/promotions/new"
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-xl transition-all shadow-lg shadow-primary-500/20"
                >
                    <Plus size={20} />
                    <span>Add New Banner</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {promotions.map((promo) => (
                    <div
                        key={promo._id || promo.id}
                        className="glass rounded-2xl overflow-hidden border border-white/5 group hover:border-primary-500/30 transition-all flex flex-col"
                    >
                        {/* Preview Area */}
                        <div className="aspect-video relative overflow-hidden bg-slate-900 flex items-center justify-center">
                            {promo.background_type === 'image' && promo.background_image ? (
                                <img src={resolveMediaUrl(promo.background_image)} alt="" className="w-full h-full object-cover opacity-60" />
                            ) : promo.background_type === 'video' && promo.background_video ? (
                                <video src={resolveMediaUrl(promo.background_video)} className="w-full h-full object-cover opacity-60" muted loop autoPlay />
                            ) : (
                                <div
                                    className="w-full h-full opacity-60"
                                    style={{
                                        background: promo.background_type === 'gradient' ?
                                            `${promo.background_gradient?.type}-gradient(${promo.background_gradient?.angle}, ${promo.background_gradient?.stops.join(', ')})` :
                                            promo.background_color
                                    }}
                                />
                            )}

                            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-400 mb-2">{promo.subtitle}</span>
                                <h3 className="text-xl font-bold text-white mb-2 leading-tight">{promo.title}</h3>
                                <div className="px-4 py-1.5 bg-white text-black rounded-full text-[10px] font-black uppercase tracking-widest">{promo.ctaText}</div>
                            </div>

                            <div className="absolute top-4 right-4 flex gap-2">
                                <button
                                    onClick={() => toggleStatus(promo)}
                                    className={cn(
                                        "p-2 rounded-lg backdrop-blur-md transition-all",
                                        promo.is_active ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-500/20 text-slate-400"
                                    )}
                                >
                                    {promo.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Info Area */}
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                                <Tag size={12} />
                                <span>Order: {promo.order}</span>
                                <span className="mx-2">•</span>
                                <span className="capitalize">{promo.background_type} Background</span>
                            </div>
                            <p className="text-sm text-slate-300 line-clamp-2 mb-4 flex-1">
                                {promo.description || "No description provided."}
                            </p>

                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                <Link
                                    to={`/promotions/edit/${promo._id || promo.id}`}
                                    className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                                >
                                    <Edit2 size={16} />
                                    <span>Edit Design</span>
                                </Link>
                                <button
                                    onClick={() => deletePromotion((promo._id || promo.id) || '')}
                                    className="p-2 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {promotions.length === 0 && (
                    <div className="col-span-full py-20 text-center glass rounded-2xl border border-dashed border-white/10">
                        <Tag className="mx-auto text-slate-600 mb-4" size={48} />
                        <h3 className="text-xl font-bold text-slate-300">No Banners Yet</h3>
                        <p className="text-slate-500 mt-2">Create your first promotional banner to showcase deals on the home page.</p>
                        <Link
                            to="/promotions/new"
                            className="inline-flex items-center gap-2 mt-6 bg-primary-600/20 text-primary-400 hover:bg-primary-600 hover:text-white px-6 py-2 rounded-xl border border-primary-500/30 transition-all"
                        >
                            <Plus size={20} />
                            <span>Add New Banner</span>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PromotionList;

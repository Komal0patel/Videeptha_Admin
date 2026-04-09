import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { UserPlus, Shield, Mail, User, Loader2, AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';

interface AdminUser {
    id: string;
    email: string;
    full_name: string;
    user_type: string;
    created_at?: string;
}

const AdminManagement = () => {
    const [admins, setAdmins] = useState<AdminUser[]>([]);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);

    // Form states
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        full_name: '',
        user_type: 'assistant_admin'
    });

    const fetchAdmins = async () => {
        try {
            const response = await api.get('/api/admins/');
            setAdmins(response.data);
        } catch (err: any) {
            console.error('Failed to fetch admins:', err);
        }
    };

    const fetchMe = async () => {
        try {
            const response = await api.get('/accounts/me/');
            setCurrentUser(response.data);
        } catch (err) {
            console.error('Failed to fetch current user:', err);
        }
    };

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            await Promise.all([fetchAdmins(), fetchMe()]);
            setLoading(false);
        };
        load();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            if (editingAdmin) {
                await api.patch(`/api/admins/${editingAdmin.id}/`, {
                    full_name: formData.full_name,
                    user_type: formData.user_type
                });
                setSuccess(`Admin ${formData.full_name || formData.email} updated successfully!`);
                setEditingAdmin(null);
            } else {
                await api.post('/api/admins/', formData);
                setSuccess(`Admin ${formData.full_name || formData.email} created successfully!`);
            }
            setFormData({ email: '', password: '', full_name: '', user_type: 'assistant_admin' });
            fetchAdmins();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (admin: AdminUser) => {
        setEditingAdmin(admin);
        setFormData({
            email: admin.email,
            password: '••••••••', // Placeholder
            full_name: admin.full_name || '',
            user_type: admin.user_type
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: string, username: string) => {
        if (!window.confirm(`Are you sure you want to delete admin "${username}"?`)) return;

        try {
            await api.delete(`/api/admins/${id}/`);
            fetchAdmins();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to delete admin');
        }
    };

    const isSuperAdmin = currentUser?.is_superuser || currentUser?.profile?.user_type === 'super_admin';

    const renderRoleBadge = (role: string) => {
        const styles = {
            super_admin: 'bg-primary-500/10 text-primary-400 border-primary-500/20',
            assistant_admin: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
            product_manager: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
            unknown: 'bg-slate-500/10 text-slate-400 border-slate-500/20'
        };
        const style = styles[role as keyof typeof styles] || styles.unknown;
        return (
            <span className={`px-2 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider border ${style}`}>
                {role.replace('_', ' ')}
            </span>
        );
    };

    return (
        <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between px-1">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white flex items-center gap-3">
                        <Shield className="text-primary-500" />
                        Admin Management
                    </h1>
                    <p className="text-slate-500 text-xs lg:text-sm mt-1 uppercase font-bold tracking-widest">System Access Control</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                {/* Create/Edit Form - Only for Super Admins */}
                <div className="lg:col-span-1">
                    {isSuperAdmin ? (
                        <div className="glass rounded-3xl p-6 border border-white/5 space-y-6 sticky top-8">
                            <h2 className="text-xl font-semibold text-white flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <UserPlus size={20} className="text-primary-400" />
                                    {editingAdmin ? 'Edit Admin' : 'Add New Admin'}
                                </div>
                                {editingAdmin && (
                                    <button
                                        onClick={() => {
                                            setEditingAdmin(null);
                                            setFormData({ email: '', password: '', full_name: '', user_type: 'assistant_admin' });
                                        }}
                                        className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-white"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </h2>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl flex items-center gap-2 text-sm">
                                    <AlertCircle size={16} />
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 p-3 rounded-xl flex items-center gap-2 text-sm">
                                    <CheckCircle2 size={16} />
                                    {success}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold tracking-widest text-slate-500 ml-1">Role / Responsibility</label>
                                    <select
                                        value={formData.user_type}
                                        onChange={(e) => setFormData({ ...formData, user_type: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none text-white text-sm appearance-none cursor-pointer"
                                    >
                                        <option value="assistant_admin" className="bg-slate-900">Assistant Admin</option>
                                        <option value="product_manager" className="bg-slate-900">Product Manager</option>
                                        <option value="super_admin" className="bg-slate-900">Super Admin (Full Access)</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold tracking-widest text-slate-500 ml-1">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-3 text-slate-500" size={18} />
                                        <input
                                            type="text"
                                            value={formData.full_name}
                                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none text-white text-sm"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>

                                {!editingAdmin && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase font-bold tracking-widest text-slate-500 ml-1">Email Address</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-3 text-slate-500" size={18} />
                                                <input
                                                    type="email"
                                                    required
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none text-white text-sm"
                                                    placeholder="admin@example.com"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase font-bold tracking-widest text-slate-500 ml-1">Initial Password</label>
                                            <input
                                                type="password"
                                                required
                                                value={formData.password}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none text-white text-sm"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </>
                                )}

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2 shadow-lg shadow-primary-600/20 active:scale-[0.98]"
                                >
                                    {submitting ? <Loader2 className="animate-spin" size={20} /> : (editingAdmin ? 'Update Admin' : 'Create Admin')}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="glass rounded-3xl p-8 border border-white/5 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                                <Shield className="text-slate-700" size={40} />
                            </div>
                            <div>
                                <h3 className="text-white font-bold text-lg">Access Limited</h3>
                                <p className="text-slate-500 text-xs mt-2 leading-relaxed uppercase tracking-wider font-bold">Only Super Admins can manage administrator accounts.</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* List */}
                <div className="lg:col-span-2">
                    <div className="glass rounded-3xl p-6 border border-white/5 min-h-[400px]">
                        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                            <Shield size={20} className="text-primary-400" />
                            Active Administrators
                        </h2>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                                <Loader2 className="animate-spin mb-4" size={32} />
                                <p className="text-[10px] font-bold uppercase tracking-widest">Retrieving data...</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {/* Desktop Table View */}
                                <div className="hidden lg:block overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-white/5">
                                                <th className="pb-4 font-black">User Details</th>
                                                <th className="pb-4 font-black text-center">Permission</th>
                                                {isSuperAdmin && <th className="pb-4 font-black text-right">Actions</th>}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {admins.map((admin) => (
                                                <tr key={admin.id} className="text-slate-300 hover:bg-white/5 transition-colors group">
                                                    <td className="py-5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-black text-primary-400 border border-white/10 group-hover:border-primary-500/30 transition-colors">
                                                                {(admin.full_name || admin.email)[0].toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-slate-100">{admin.full_name || admin.email}</div>
                                                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{admin.email}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-5 text-center">
                                                        {renderRoleBadge(admin.user_type)}
                                                    </td>
                                                    {isSuperAdmin && (
                                                        <td className="py-5 text-right">
                                                            <div className="flex items-center justify-end gap-2 text-slate-500">
                                                                <button
                                                                    onClick={() => handleEdit(admin)}
                                                                    className="p-2.5 hover:bg-white/10 rounded-xl hover:text-primary-400 transition-colors"
                                                                >
                                                                    <User size={18} />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(admin.id, admin.full_name || admin.email)}
                                                                    className="p-2.5 hover:bg-red-400/10 rounded-xl hover:text-red-400 transition-colors"
                                                                >
                                                                    <Trash2 size={18} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile Card View */}
                                <div className="lg:hidden space-y-4 pb-20">
                                    {admins.map((admin) => (
                                        <div key={admin.id} className="glass border border-white/5 rounded-3xl p-5 space-y-5">
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-2xl bg-primary-500/10 flex items-center justify-center text-primary-400 font-black border border-primary-500/20 shadow-inner">
                                                        {(admin.full_name || admin.email)[0].toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-black text-slate-100 text-sm tracking-tight">{admin.full_name || admin.email}</div>
                                                        <div className="text-[10px] text-slate-500 font-black uppercase tracking-tighter mt-0.5">{admin.email}</div>
                                                    </div>
                                                </div>
                                                {renderRoleBadge(admin.user_type)}
                                            </div>

                                            {isSuperAdmin && (
                                                <div className="flex gap-2 pt-1">
                                                    <button
                                                        onClick={() => handleEdit(admin)}
                                                        className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-black text-[10px] uppercase tracking-widest rounded-2xl border border-white/10 transition-all active:scale-[0.98]"
                                                    >
                                                        Modify
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(admin.id, admin.full_name || admin.email)}
                                                        className="px-5 py-3 bg-red-500/10 text-red-500 font-black text-[10px] uppercase tracking-widest rounded-2xl border border-red-500/20 transition-all"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminManagement;

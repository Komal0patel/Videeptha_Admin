import { useState } from 'react';
import { Save, Lock, Mail, MapPin, Store, User, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const { user } = useAuth();

    const tabs = [
        { id: 'profile', label: 'Admin Profile', icon: User },
        { id: 'general', label: 'Store General', icon: Store },
        { id: 'users', label: 'Admin Users', icon: User },
        { id: 'security', label: 'Security', icon: Lock },
    ];

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="px-1 lg:px-0">
                <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-100">Settings</h1>
                <p className="text-slate-400 mt-1 text-sm lg:text-base">Manage your personal and store-wide preferences.</p>
            </div>

            {/* Mobile Tab Scroller */}
            <div className="flex lg:hidden overflow-x-auto pb-2 -mx-1 px-1 gap-2 hide-scrollbar">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-primary-500 text-black' : 'bg-white/5 text-slate-400'}`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Desktop Settings Sidebar */}
                <div className="hidden lg:block w-64 shrink-0 glass rounded-2xl border border-white/5 p-2 space-y-1 h-fit">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-3 ${activeTab === tab.id ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 glass rounded-3xl border border-white/5 p-4 lg:p-8 animate-in fade-in duration-500">
                    {activeTab === 'profile' && (
                        <div className="space-y-8">
                            <div className="flex flex-col items-center lg:items-start gap-6">
                                <div className="relative group">
                                    <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-3xl bg-primary-500/10 flex items-center justify-center text-primary-400 border-2 border-primary-500/20 shadow-xl overflow-hidden">
                                        {user?.email ? (
                                            <span className="text-4xl font-black uppercase">{user.email[0]}</span>
                                        ) : (
                                            <User size={48} />
                                        )}
                                    </div>
                                    <button className="absolute bottom-2 right-2 p-2 bg-primary-600 rounded-xl text-white shadow-lg lg:opacity-0 lg:group-hover:opacity-100 transition-all">
                                        <Camera size={16} />
                                    </button>
                                </div>
                                <div className="text-center lg:text-left">
                                    <h2 className="text-xl font-bold text-white">{user?.email?.split('@')[0].toUpperCase()}</h2>
                                    <p className="text-slate-400 text-sm">System Administrator • Videeptha Foods HQ</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Admin Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input type="email" readOnly value={user?.email || 'admin@example.com'} className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-400 cursor-not-allowed text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Display Name</label>
                                    <input type="text" defaultValue={user?.email?.split('@')[0]} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-sm" />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-center lg:justify-end">
                                <button className="w-full lg:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary-500/20">
                                    <Save size={18} /> Update Profile
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'general' && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold text-slate-200 mb-6 flex items-center gap-2">
                                <Store size={22} className="text-primary-400" /> General Store Settings
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Store Name</label>
                                    <div className="relative">
                                        <Store className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input type="text" defaultValue="Videeptha Foods" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Support Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input type="email" defaultValue="support@videeptha.com" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none text-sm" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Currency (Base)</label>
                                    <select className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none text-sm appearance-none">
                                        <option value="INR">INR (₹)</option>
                                        <option value="USD">USD ($)</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Official Address</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input type="text" defaultValue="Karnataka, India" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-200 focus:ring-2 focus:ring-primary-500 outline-none text-sm" />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-white/5 flex justify-center lg:justify-end">
                                <button className="w-full lg:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary-500/20">
                                    <Save size={18} /> Save Changes
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                            <Lock size={48} className="mx-auto mb-4 text-slate-600" />
                            <h3 className="text-lg font-bold text-slate-300">Security Settings</h3>
                            <p className="text-slate-500 max-w-xs mx-auto text-sm mt-2 line-height-relaxed">
                                Change your password, rotate API keys, and manage 2FA sessions here.
                            </p>
                            <button className="mt-8 px-8 py-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl border border-white/10 transition-all font-bold text-sm">
                                Reset Admin Password
                            </button>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
                                    <User size={22} className="text-primary-400" /> User Management
                                </h2>
                                <button className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-primary-500/20">
                                    + Create New Admin
                                </button>
                            </div>

                            <div className="bg-black/20 border border-white/5 rounded-2xl overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-white/5 text-xs uppercase tracking-widest text-slate-500">
                                        <tr>
                                            <th className="px-6 py-4">User</th>
                                            <th className="px-6 py-4">Role</th>
                                            <th className="px-6 py-4">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        <tr>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-300">ddevelop776@gmail.com</td>
                                            <td className="px-6 py-4"><span className="px-2 py-1 bg-yellow-500/10 text-yellow-500 rounded text-xs font-bold uppercase">Super Admin</span></td>
                                            <td className="px-6 py-4"><span className="text-green-400 text-xs font-bold">● Active</span></td>
                                        </tr>
                                        <tr>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-300">videepthafoods1602@gmail.com</td>
                                            <td className="px-6 py-4"><span className="px-2 py-1 bg-yellow-500/10 text-yellow-500 rounded text-xs font-bold uppercase">Super Admin</span></td>
                                            <td className="px-6 py-4"><span className="text-green-400 text-xs font-bold">● Active</span></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;

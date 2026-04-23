import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LogIn, Loader2, AlertCircle, Eye, EyeOff, Mail, KeyRound, CheckCircle2 } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Forgot Password States
    const [view, setView] = useState<'login' | 'forgot' | 'reset'>('login');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const { login, user } = useAuth();
    const navigate = useNavigate();

    React.useEffect(() => {
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMsg('');

        try {
            // Backend expects 'email' not 'username'
            const response = await api.post('/accounts/login/', {
                email: username,
                password,
                portal: 'admin'
            });

            // Map backend top-level tokens to the structure expected by login()
            const { access_token, refresh_token, user, profile } = response.data;

            const userData = { ...user, profile };
            const tokens = { access: access_token, refresh: refresh_token };

            // Check for any of the admin roles
            const role = profile?.user_type;
            const isAdmin = ['super_admin', 'assistant_admin', 'product_manager'].includes(role);

            if (!isAdmin) {
                setError('Access denied. Admin role required.');
                return;
            }

            login(tokens, userData);
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMsg('');
        try {
            await api.post('/accounts/password-reset/', { email });
            setSuccessMsg('Reset code sent to your email');
            setView('reset');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to request reset');
        } finally {
            setLoading(false);
        }
    };

    const handleResetConfirm = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMsg('');
        try {
            await api.post('/accounts/password-reset-confirm/', {
                email,
                otp,
                new_password: newPassword
            });
            setSuccessMsg('Password updated! You can now sign in.');
            setView('login');
            setUsername(email);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="glass rounded-3xl p-8 border border-white/5 space-y-8 animate-in fade-in zoom-in duration-500">
                    <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-primary-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary-500/20">
                            {view === 'login' ? <LogIn size={32} className="text-primary-500" /> : <KeyRound size={32} className="text-primary-500" />}
                        </div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">
                            {view === 'login' ? 'Admin Login' : view === 'forgot' ? 'Reset Password' : 'New Password'}
                        </h1>
                        <p className="text-slate-400">
                            {view === 'login' ? 'Enter your credentials to access the dashboard' :
                                view === 'forgot' ? 'Enter your email to receive a reset code' :
                                    'Enter the code and your new password'}
                        </p>
                    </div>

                    {(error || successMsg) && (
                        <div className={`${error ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'} border px-4 py-3 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-2 duration-300`}>
                            {error ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
                            <p className="text-sm font-medium">{error || successMsg}</p>
                        </div>
                    )}

                    {view === 'login' && (
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300 ml-1">Username / Email</label>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white placeholder:text-slate-600 transition-all outline-none"
                                    placeholder="ddevelop776@gmail.com"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center ml-1">
                                    <label className="text-sm font-medium text-slate-300">Password</label>
                                    <button
                                        type="button"
                                        onClick={() => setView('forgot')}
                                        className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white placeholder:text-slate-600 transition-all outline-none"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 outline-none"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary-500/20 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? <Loader2 className="animate-spin" size={22} /> : <span>Sign In</span>}
                            </button>
                        </form>
                    )}

                    {view === 'forgot' && (
                        <form onSubmit={handleForgotRequest} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300 ml-1">Registered Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 text-slate-500" size={18} />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white placeholder:text-slate-600 transition-all outline-none"
                                        placeholder="your@email.com"
                                        required
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary-500/20 flex items-center justify-center gap-2 group disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="animate-spin" size={22} /> : <span>Send Reset Code</span>}
                            </button>
                            <button
                                type="button"
                                onClick={() => setView('login')}
                                className="w-full text-sm text-slate-400 hover:text-white transition-colors py-2"
                            >
                                Back to Login
                            </button>
                        </form>
                    )}

                    {view === 'reset' && (
                        <form onSubmit={handleResetConfirm} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300 ml-1">Reset Code (OTP)</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white placeholder:text-slate-600 transition-all text-center tracking-[0.5em] font-mono text-xl outline-none"
                                    placeholder="123456"
                                    maxLength={6}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300 ml-1">New Password</label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white placeholder:text-slate-600 transition-all outline-none"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 outline-none"
                                    >
                                        {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary-500/20 flex items-center justify-center gap-2 group disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="animate-spin" size={22} /> : <span>Update Password</span>}
                            </button>
                        </form>
                    )}

                    <div className="pt-4 text-center">
                        <p className="text-xs text-slate-500">
                            Secure session management active.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;

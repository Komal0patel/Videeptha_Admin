import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

interface User {
    id: string;
    username: string;
    email: string;
    is_superuser?: boolean;
    profile?: {
        user_type: string;
        full_name: string;
    };
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (tokens: { access: string; refresh: string }, user: User) => void;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyUser = async () => {
            const savedToken = localStorage.getItem('token');
            if (savedToken) {
                try {
                    const res = await api.get('/accounts/me/');
                    const { user: userData, profile } = res.data;
                    setUser({ ...userData, profile });
                } catch (err) {
                    console.error('Session expired or invalid token');
                    logout();
                }
            }
            setLoading(false);
        };
        verifyUser();
    }, []);

    const login = (tokens: { access: string; refresh: string }, userData: User) => {
        localStorage.setItem('token', tokens.access);
        localStorage.setItem('refresh_token', tokens.refresh);
        setToken(tokens.access);
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

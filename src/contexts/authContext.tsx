"use client";

import authService from '@/api/services/authService';
import userService from '@/api/services/userService';
import { createContext, useContext, ReactNode, useCallback, useState, useMemo, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
    children: ReactNode;
}

interface User {
    userId: number;
    email: string;
}

interface IAuthContext {
    login: (email: string, password: string, redirectTo?: string | null) => Promise<boolean>;
    googleLogin: () => void;
    register: (email: string, password: string, confirmPassword: string) => Promise<void>;
    logout: () => Promise<void>;
    checkSession: () => Promise<boolean>;
    user: User | null;
    loading: boolean;
}

export function sanitizeRedirectPath(path?: string | null, fallback = '/'): string {
    if (!path || !path.startsWith('/') || path.startsWith('//')) {
        return fallback;
    }
    if (path.startsWith('/signin') || path.startsWith('/signup') || path.startsWith('/session-expired')) {
        return fallback;
    }
    return path;
}

const AuthContext = createContext<IAuthContext | null>(null);
const REVALIDATE_MIN_INTERVAL_MS = 30_000;

export const AuthProvider = ({ children }: Props) => {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const lastCheckRef = useRef<number>(0);

    const checkSession = useCallback(async (): Promise<boolean> => {
        lastCheckRef.current = Date.now();
        try {
            const response = await authService.getMe();
            setUser({ userId: response.data.id, email: response.data.email });
            localStorage.setItem('@app:session', 'active');
            return true;
        } catch {
            setUser(null);
            return false;
        }
    }, []);

    useEffect(() => {
        checkSession().finally(() => {
            setLoading(false);
        });
    }, [checkSession]);

    // Sync logout / expiration across browser tabs and interceptor events
    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (event.key === '@app:session' && event.newValue === null) {
                setUser(null);
            }
        };

        const handleSessionExpired = () => {
            setUser(null);
        };

        window.addEventListener('storage', handleStorage);
        window.addEventListener('auth:session-expired', handleSessionExpired);

        return () => {
            window.removeEventListener('storage', handleStorage);
            window.removeEventListener('auth:session-expired', handleSessionExpired);
        };
    }, []);

    // Revalidate session when user returns to the tab after being idle
    useEffect(() => {
        if (!user) return;

        const revalidateIfStale = () => {
            if (document.visibilityState === 'hidden') return;
            if (Date.now() - lastCheckRef.current < REVALIDATE_MIN_INTERVAL_MS) return;
            void checkSession();
        };

        window.addEventListener('focus', revalidateIfStale);
        document.addEventListener('visibilitychange', revalidateIfStale);

        return () => {
            window.removeEventListener('focus', revalidateIfStale);
            document.removeEventListener('visibilitychange', revalidateIfStale);
        };
    }, [user, checkSession]);

    const login = useCallback(async (email: string, password: string, redirectTo?: string | null) => {
        try {
            setLoading(true);
            await authService.getAccessToken({ email, password });
            const meResponse = await authService.getMe();
            setUser({ userId: meResponse.data.id, email: meResponse.data.email });
            localStorage.setItem('@app:session', 'active');
            lastCheckRef.current = Date.now();

            router.push(sanitizeRedirectPath(redirectTo, '/'));
            return true;
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [router]);

    const googleLogin = useCallback(() => {
        window.location.href = authService.googleOAuth();
    }, []);

    const register = useCallback(async (email: string, password: string, confirmPassword: string) => {
        try {
            setLoading(true);
            await userService.createUser({
                email,
                password,
                confirm_password: confirmPassword,
            });
        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            setUser(null);
            localStorage.removeItem('@app:session');
            router.push('/signin');
        }
    }, [router]);

    const value = useMemo(() => ({
        register,
        login,
        googleLogin,
        logout,
        checkSession,
        user,
        loading,
    }), [register, login, googleLogin, logout, checkSession, user, loading]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (context === null) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
};
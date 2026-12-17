"use client";

import authService from '@/api/services/authService';
import userService from '@/api/services/userService';
import axios from 'axios';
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
    googleLogin: (redirectTo?: string | null) => void;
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
const REVALIDATE_MIN_INTERVAL_MS = 5 * 60_000; // 5 minutes

export const AuthProvider = ({ children }: Props) => {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const lastCheckRef = useRef<number>(0);

    const checkSession = useCallback(async (isBackgroundRevalidation = false): Promise<boolean> => {
        lastCheckRef.current = Date.now();
        try {
            const response = await authService.getMe();
            setUser({ userId: response.data.id, email: response.data.email });
            localStorage.setItem('@app:session', 'active');
            return true;
        } catch (error) {
            const status = axios.isAxiosError(error) ? error.response?.status : undefined;
            const isUnauthorized = status === 401 || status === 403;

            console.warn('[auth] checkSession failed:', {
                isBackgroundRevalidation,
                status,
                code: axios.isAxiosError(error) ? error.code : undefined,
                detail: axios.isAxiosError(error) ? error.response?.data?.detail : undefined,
            });

            // During background revalidation, only log out on confirmed 401/403
            // (ignore HMR/Fast Refresh cancellations or transient network errors)
            if (!isBackgroundRevalidation || isUnauthorized) {
                setUser(null);
                return false;
            }

            return true;
        }
    }, []);

    useEffect(() => {
        checkSession(false).finally(() => {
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
            void checkSession(true);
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

    const googleLogin = useCallback((redirectTo?: string | null) => {
        const safeRedirect = sanitizeRedirectPath(redirectTo, '/');
        window.location.href = authService.googleOAuth(safeRedirect);
    }, []);

    const register = useCallback(async (email: string, password: string, confirmPassword: string) => {
        try {
            setLoading(true);
            await userService.createUser({
                email,
                password,
                confirm_password: confirmPassword,
            });
            await login(email, password, '/');
        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [login]);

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
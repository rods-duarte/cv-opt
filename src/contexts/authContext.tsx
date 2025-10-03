"use client";

import authService from '@/api/services/authService';
import { createContext, useContext, ReactNode, useCallback, useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import userService from '@/api/services/userService';

interface Props {
    children: ReactNode;
}

interface User {
    userId: number;
    email: string;
}

interface TokenPayload {
    user_id: number;
    user_email: string;
    exp: number;
}

interface IAuthContext {
    login: (email: string, password: string) => Promise<boolean>,
    googleLogin: () => void,
    register: (email: string, password: string, confirmPassword: string) => Promise<any>,
    logout: () => void,
    getCurrentToken: () => string | null,
    user: User | null,
    loading: boolean
}

const AuthContext = createContext<IAuthContext | null>(null);

export const AuthProvider = ({children}: Props) => {
    const router = useRouter();
    const [ user, setUser ] = useState<User | null>(null);
    const [ loading, setLoading ] = useState<boolean>(false);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            try {
                const payload = jwtDecode<TokenPayload>(token);

                // if (payload.exp * 1000 < Date.now()) {
                //     localStorage.removeItem('access_token');
                //     return;
                // }

                setUser({ userId: payload.user_id, email: payload.user_email });
            } catch (error) {
                console.error('Invalid token:', error);
                localStorage.removeItem('access_token');
            }
        }
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        try {
            setLoading(true);
            const response = await authService.getAccessToken({ email, password })
            
            if (response?.data?.access_token) {
                console.log('Login successful:', response);
                localStorage.setItem('access_token', response.data.access_token);
                const payload = jwtDecode<any>(response.data.access_token);
                setUser({ userId: payload.user_id, email: payload.email });
                router.push('/'); // Redirect to home page after login
                return true;
            }
            return false;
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
            const response = await userService.createUser({
                email: email,
                password: password,
                confirm_password: confirmPassword
            });

            console.log('RESPONSE REGISTER: --------->', response);

        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('access_token');
        window.location.href = '/login';
    }, []);

    const getCurrentToken = () => {
        return localStorage.getItem('access_token');
    };

    const value = useMemo(() => ({
        register,
        login,
        googleLogin,
        logout,
        user,
        loading,
        getCurrentToken
    }), [login, googleLogin, logout, user, loading]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (context === null) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
}
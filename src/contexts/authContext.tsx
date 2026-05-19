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
    user: User | null,
    loading: boolean
}

const AuthContext = createContext<IAuthContext | null>(null);

export const AuthProvider = ({children}: Props) => {
    const router = useRouter();
    const [ user, setUser ] = useState<User | null>(null);
    const [ loading, setLoading ] = useState<boolean>(true);

    useEffect(() => {
        authService.getMe().then(response => {
            setUser({ userId: response.data.id, email: response.data.email });
        }).catch(error => {
            setUser(null);
        }).finally(() => {
            setLoading(false);
        })
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        try {
            setLoading(true);
            await authService.getAccessToken({ email, password });
            const meResponse = await authService.getMe();
            setUser({ userId: meResponse.data.id, email: meResponse.data.email });
            localStorage.setItem('@app:session', 'active');

            router.push('/'); // Redirect to home page after login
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

    const logout = useCallback(async () => {
        try {
            await authService.logout();
        }
        catch (error) {
            console.error('Logout failed:', error);
        } finally {
            setUser(null);
            localStorage.removeItem('@app:session');
            router.push('/signin'); 
        }
    }, []);

    const value = useMemo(() => ({
        register,
        login,
        googleLogin,
        logout,
        user,
        loading,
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
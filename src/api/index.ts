import axios from 'axios';
const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    headers: {
        'Content-Type': 'application/json',
    },
});

const signInWithGoogle = () => {
    window.location.href = `${apiClient.defaults.baseURL}/auth/signin/google`;
}

const api = {
    signInWithGoogle,
}

export default api;
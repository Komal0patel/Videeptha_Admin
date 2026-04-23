import axios from 'axios';

import { API_URL } from '../config';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            // Check if it's not the login request failing
            // Only redirect if not already on the login page to avoid loops
            if (!error.config?.url?.includes('/accounts/login/') && !window.location.pathname.startsWith('/login')) {
                localStorage.removeItem('token');
                localStorage.removeItem('refresh_token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const pageService = {
    getPages: () => api.get('/pages/'),
    getPage: (id: string) => api.get(`/pages/${id}/`),
    createPage: (data: any) => api.post('/pages/', data),
    updatePage: (id: string, data: any) => api.patch(`/pages/${id}/`, data),
    deletePage: (id: string) => api.delete(`/pages/${id}/`),
};

export const bannerService = {
    getBanners: () => api.get('/banners/'),
    getBanner: (id: string) => api.get(`/banners/${id}/`),
    createBanner: (data: any) => api.post('/banners/', data),
    updateBanner: (id: string, data: any) => api.put(`/banners/${id}/`, data),
    deleteBanner: (id: string) => api.delete(`/banners/${id}/`),
};

export const productService = {
    getProducts: () => api.get('/products/'),
    getProduct: (id: string) => api.get(`/products/${id}/`),
    createProduct: (data: any) => api.post('/products/', data),
    updateProduct: (id: string, data: any) => api.patch(`/products/${id}/`, data),
    deleteProduct: (id: string) => api.delete(`/products/${id}/`),
};

export const authService = {
    login: (credentials: any) => api.post('/accounts/login/', credentials),
    getMe: () => api.get('/accounts/me/'),
};

export const promotionService = {
    getPromotions: () => api.get('/promotions/'),
    getPromotion: (id: string) => api.get(`/promotions/${id}/`),
    createPromotion: (data: any) => api.post('/promotions/', data),
    updatePromotion: (id: string, data: any) => api.put(`/promotions/${id}/`, data),
    deletePromotion: (id: string) => api.delete(`/promotions/${id}/`),
};

export const heroService = {
    getHero: () => api.get('/hero/'),
    updateHero: (data: any) => api.put('/hero/', data),
};

export default api;

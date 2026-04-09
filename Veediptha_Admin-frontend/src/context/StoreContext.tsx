import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import type { Product, Page, Coupon, MainCategory, SubCategory, Story, Navigation, Order, Stock, Promotion, BulkOrder } from '../types';
import api from '../services/api';

interface StoreContextType {
    products: Product[];
    pages: Page[];
    coupons: Coupon[];
    mainCategories: MainCategory[];
    subCategories: SubCategory[];
    stories: Story[];
    orders: Order[];
    bulkOrders: BulkOrder[];
    stocks: Stock[];
    promotions: Promotion[];
    addProduct: (product: Product) => void;
    updateProduct: (id: string, product: Product) => void;
    deleteProduct: (id: string) => void;
    bulkUpdateProducts: (ids: string[], updates: Partial<Product>) => Promise<void>;
    addPage: (page: Page) => void;
    updatePage: (id: string, page: Page) => void;
    deletePage: (id: string) => void;
    addCoupon: (coupon: Coupon) => void;
    updateCoupon: (id: string, coupon: Coupon) => void;
    deleteCoupon: (id: string) => void;
    addMainCategory: (category: Partial<MainCategory>) => Promise<void>;
    updateMainCategory: (id: string, category: Partial<MainCategory>) => Promise<void>;
    deleteMainCategory: (id: string) => Promise<void>;
    addSubCategory: (category: Partial<SubCategory>) => Promise<void>;
    updateSubCategory: (id: string, category: Partial<SubCategory>) => Promise<void>;
    deleteSubCategory: (id: string) => Promise<void>;
    addStory: (story: Story) => void;
    updateStory: (id: string, story: Story) => void;
    deleteStory: (id: string) => void;
    navigation: Navigation | null;
    updateNavigation: (nav: Navigation) => void;
    updateOrderStatus: (id: string, status: Order['status']) => void;
    updateOrder: (id: string, order: Partial<Order>) => Promise<void>;
    updateBulkOrder: (id: string, order: Partial<BulkOrder>) => Promise<void>;
    updateStock: (productId: string, change: number, reason: string) => void;
    addPromotion: (promo: Promotion) => void;
    updatePromotion: (id: string, promo: Promotion) => void;
    deletePromotion: (id: string) => void;
    loading: boolean;
    error: string | null;
    fetchData: () => Promise<void>;
    exportCatalog: () => Promise<void>;
    importCatalog: (file: File) => Promise<{created: number, updated: number, errors: string[]}>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
    const context = useContext(StoreContext);
    if (!context) {
        throw new Error('useStore must be used within a StoreProvider');
    }
    return context;
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { token } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [pages, setPages] = useState<Page[]>([]);
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [mainCategories, setMainCategories] = useState<MainCategory[]>([]);
    const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
    const [stories, setStories] = useState<Story[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [bulkOrders, setBulkOrders] = useState<BulkOrder[]>([]);
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [navigation, setNavigation] = useState<Navigation | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async () => {
        try {
            setLoading(true);

            const fetchItem = async (endpoint: string, setter: (data: any) => void) => {
                try {
                    const res = await api.get(endpoint);
                    // Ensure we always have an array for list endpoints
                    if (Array.isArray(res.data)) {
                        setter(res.data);
                    } else if (endpoint === '/navigation/') {
                        // Navigation is an object, not an array
                        setter(res.data);
                    } else {
                        console.warn(`Expected array from ${endpoint}, got:`, res.data);
                        setter([]);
                    }
                } catch (err: any) {
                    console.warn(`Failed to fetch ${endpoint}:`, err.message);
                    // Silently fail protected endpoints if unauthorized
                    if (err.response?.status !== 401 && err.response?.status !== 403) {
                        setError(`Failed to fetch ${endpoint}`);
                    }
                }
            };

            await Promise.all([
                fetchItem('/products/', setProducts),
                fetchItem('/pages/', setPages),
                fetchItem('/coupons/', setCoupons),
                fetchItem('/main-categories/', setMainCategories),
                fetchItem('/sub-categories/', setSubCategories),
                fetchItem('/stories/', setStories),
                fetchItem('/orders/', setOrders),
                fetchItem('/bulk-orders/', setBulkOrders),
                fetchItem('/stock/', setStocks),
                fetchItem('/navigation/', setNavigation),
                fetchItem('/promotions/', setPromotions)
            ]);

        } catch (err: any) {
            console.error('Core error in fetchData:', err);
            setError('System error during data synchronization');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    // Products
    const addProduct = async (product: Product) => {
        try {
            const res = await api.post('/products/', product);
            setProducts([...products, res.data]);
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.error || err.response?.data?.message || err.message;
        }
    };

    const updateProduct = async (id: string, product: Product) => {
        try {
            const res = await api.put(`/products/${id}/`, product);
            setProducts(products.map((p: Product) => (p.id === id || p._id === id) ? res.data : p));
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.error || err.response?.data?.message || err.message;
        }
    };

    const deleteProduct = async (id: string) => {
        try {
            await api.delete(`/products/${id}/`);
            setProducts(products.filter(p => p.id !== id && p._id !== id));
        } catch (err) { console.error(err); }
    };

    const bulkUpdateProducts = async (ids: string[], updates: Partial<Product>) => {
        try {
            await api.post('/products/bulk-update/', { ids, updates });
            // Update local state for all updated products
            setProducts(products.map(p => {
                if (ids.includes(p.id || p._id || '')) {
                    return { ...p, ...updates };
                }
                return p;
            }));
        } catch (err) {
            setError('Failed to perform bulk update');
            throw err;
        }
    };

    // Pages
    const addPage = async (page: Page) => {
        try {
            const res = await api.post('/pages/', page);
            setPages([...pages, res.data]);
            return res.data;
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.error || err.response?.data?.message || err.message;
        }
    };

    const updatePage = async (id: string, page: Page) => {
        try {
            const res = await api.put(`/pages/${id}/`, page);
            setPages(pages.map((p: Page) => (p.id === id || p._id === id) ? res.data : p));
            return res.data;
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.error || err.response?.data?.message || err.message;
        }
    };

    const deletePage = async (id: string) => {
        try {
            await api.delete(`/pages/${id}/`);
            setPages(pages.filter((p: Page) => (p.id !== id && p._id !== id)));
        } catch (err) { console.error(err); }
    };

    // Coupons
    const addCoupon = async (coupon: Coupon) => {
        try {
            const res = await api.post('/coupons/', coupon);
            setCoupons([...coupons, res.data]);
        } catch (err) { console.error(err); }
    };

    const updateCoupon = async (id: string, coupon: Coupon) => {
        try {
            const res = await api.put(`/coupons/${id}/`, coupon);
            setCoupons(coupons.map((c: Coupon) => (c.id === id || c._id === id) ? res.data : c));
        } catch (err) { console.error(err); }
    };

    const deleteCoupon = async (id: string) => {
        try {
            await api.delete(`/coupons/${id}/`);
            setCoupons(coupons.filter((c: Coupon) => (c.id !== id && c._id !== id)));
        } catch (err) { console.error(err); }
    };

    // Categories
    const addMainCategory = async (category: Partial<MainCategory>) => {
        try {
            const res = await api.post('/main-categories/', category);
            setMainCategories([...mainCategories, res.data]);
        } catch (err) {
            setError('Failed to add main category');
        }
    };

    const updateMainCategory = async (id: string, category: Partial<MainCategory>) => {
        try {
            const res = await api.put(`/main-categories/${id}/`, category);
            setMainCategories(mainCategories.map(c => (c.id === id || c._id === id) ? res.data : c));
        } catch (err) {
            setError('Failed to update main category');
        }
    };

    const deleteMainCategory = async (id: string) => {
        try {
            await api.delete(`/main-categories/${id}/`);
            setMainCategories(mainCategories.filter(c => c.id !== id && c._id !== id));
        } catch (err) {
            setError('Failed to delete main category');
        }
    };

    const addSubCategory = async (category: Partial<SubCategory>) => {
        try {
            const res = await api.post('/sub-categories/', category);
            setSubCategories([...subCategories, res.data]);
        } catch (err) {
            setError('Failed to add sub category');
        }
    };

    const updateSubCategory = async (id: string, category: Partial<SubCategory>) => {
        try {
            const res = await api.put(`/sub-categories/${id}/`, category);
            setSubCategories(subCategories.map(c => (c.id === id || c._id === id) ? res.data : c));
        } catch (err) {
            setError('Failed to update sub category');
        }
    };

    const deleteSubCategory = async (id: string) => {
        try {
            await api.delete(`/sub-categories/${id}/`);
            setSubCategories(subCategories.filter(c => c.id !== id && c._id !== id));
        } catch (err) {
            setError('Failed to delete sub category');
        }
    };

    // Stories
    const addStory = async (story: Story) => {
        try {
            const res = await api.post('/stories/', story);
            setStories([...stories, res.data]);
            return res.data;
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.message || err.message;
        }
    };

    const updateStory = async (id: string, story: Story) => {
        try {
            const res = await api.put(`/stories/${id}/`, story);
            setStories(stories.map((s: Story) => (s.id === id || s._id === id) ? res.data : s));
            return res.data;
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.message || err.message;
        }
    };

    const deleteStory = async (id: string) => {
        try {
            await api.delete(`/stories/${id}/`);
            setStories(stories.filter((s: Story) => (s.id !== id && s._id !== id)));
        } catch (err) { console.error(err); }
    };

    const updateOrderStatus = async (id: string, status: Order['status']) => {
        try {
            await updateOrder(id, { status });
        } catch (err: any) {
            console.error(err);
            throw err;
        }
    };

    const updateOrder = async (id: string, orderData: Partial<Order>) => {
        try {
            const res = await api.put(`/orders/${id}/`, orderData);
            setOrders(orders.map((o: Order) => (o.id === id || o._id === id) ? res.data : o));
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.message || err.message;
        }
    };

    const updateBulkOrder = async (id: string, orderData: Partial<BulkOrder>) => {
        try {
            const res = await api.put(`/bulk-orders/${id}/`, orderData);
            setBulkOrders(bulkOrders.map((o: BulkOrder) => (o.id === id || o._id === id) ? res.data : o));
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.message || err.message;
        }
    };

    const updateStock = async (productId: string, quantity: number, reason: string) => {
        try {
            const response = await api.post(`/admin/stock/${productId}/update/`, { 
                quantity, 
                reason 
            });
            // Update products state with new stock
            setProducts(prev => prev.map(p => 
                (p.id === productId || p._id === productId) 
                    ? { ...p, stock: response.data.current_quantity } 
                    : p
            ));
        } catch (err: any) {
            throw err.response?.data?.message || err.message;
        }
    };

    const updateNavigation = async (nav: Navigation) => {
        try {
            const res = await api.put('/navigation/', nav);
            setNavigation(res.data);
        } catch (err: any) {
            console.error(err);
            throw err.response?.data?.message || err.message;
        }
    };

    // Promotions
    const addPromotion = async (promo: Promotion) => {
        try {
            const res = await api.post('/promotions/', promo);
            setPromotions([...promotions, res.data]);
        } catch (err: any) {
            console.error('Failed to add promotion:', err);
            throw err.response?.data?.message || err.message;
        }
    };

    const updatePromotion = async (id: string, promo: Promotion) => {
        try {
            const res = await api.put(`/promotions/${id}/`, promo);
            setPromotions(promotions.map((p: Promotion) => (p.id === id || p._id === id) ? res.data : p));
        } catch (err: any) {
            console.error('Failed to update promotion:', err);
            throw err.response?.data?.message || err.message;
        }
    };

    const deletePromotion = async (id: string) => {
        try {
            await api.delete(`/promotions/${id}/`);
            setPromotions(promotions.filter((p: Promotion) => (p.id !== id && p._id !== id)));
        } catch (err: any) {
            console.error(err);
        }
    };

    const exportCatalog = async () => {
        try {
            const res = await api.get('/products/export/', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'videeptha_catalog.xlsx');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err: any) {
            console.error('Export failed:', err);
            throw err;
        }
    };

    const importCatalog = async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await api.post('/products/import/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            await fetchData(); // Refresh local state
            return res.data;
        } catch (err: any) {
            console.error('Import failed:', err);
            throw err;
        }
    };

    return (
        <StoreContext.Provider value={{
            products, pages, coupons, mainCategories, subCategories, stories,
            addProduct, updateProduct, deleteProduct, bulkUpdateProducts,
            addPage, updatePage, deletePage,
            addCoupon, updateCoupon, deleteCoupon,
            addMainCategory, updateMainCategory, deleteMainCategory,
            addSubCategory, updateSubCategory, deleteSubCategory,
            addStory, updateStory, deleteStory,
            navigation, updateNavigation,
            orders, updateOrderStatus, updateOrder,
            bulkOrders, updateBulkOrder,
            stocks, updateStock,
            promotions, addPromotion, updatePromotion, deletePromotion,
            loading, error, fetchData,
            exportCatalog, importCatalog
        }}>
            {children}
        </StoreContext.Provider>
    );
};

/**
 * MIRROR TEST WEBSITE - CORE BACKEND LOGIC
 * Consolidates all data synchronization and architectural resolvers.
 */

export const BACKEND_URL = 'https://testsitesdev.cloud';
export const API_URL = `${BACKEND_URL}/api`;

export interface BannerData {
    id: string;
    _id?: string;
    title: string;
    subtitle: string;
    description: string;
    images: string[];
    videoUrl?: string;
    ctaText: string;
    ctaLink: string;
    is_active: boolean;
    order: number;
    speed: number;
    titleColor?: string;
    subtitleColor?: string;
    descriptionColor?: string;
    titleSize?: string;
    subtitleSize?: string;
    descriptionSize?: string;
    titleSpacing?: string;
    subtitleSpacing?: string;
    descriptionSpacing?: string;
    titleFont?: string;
    subtitleFont?: string;
    descriptionFont?: string;
    titleTopGap?: string;
    titleBottomGap?: string;
    subtitleTopGap?: string;
    subtitleBottomGap?: string;
    descriptionTopGap?: string;
    descriptionBottomGap?: string;
    ctaTextColor?: string;
    ctaBgColor?: string;
    show_leaf?: boolean;
}

/**
 * FETCH LOGIC: Communicates with the Banner Collection
 */
export const BannerService = {
    getHero: async () => {
        const response = await fetch(`${API_URL}/hero/`);
        if (!response.ok) throw new Error('Failed to fetch Hero');
        const data = await response.json();
        // Handle array or object response
        return Array.isArray(data) ? data[0] : data;
    },

    getBanners: async () => {
        const response = await fetch(`${API_URL}/banners/`);
        if (!response.ok) throw new Error('Failed to fetch Banners');
        const data = await response.json();
        
        // Return filtered and sorted collection
        return (data || [])
            .filter((b: any) => b.is_active)
            .sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
    }
};

/**
 * Handles all path resolution for images and videos from the backend
 */
export const getMediaUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    
    let path = url.startsWith('/') ? url : `/${url}`;
    if (!path.startsWith('/media/') && !path.startsWith('/static/')) {
        path = `/media${path}`;
    }
    return `${BACKEND_URL}${path}`;
};

/**
 * Validates if a media URL is a video format
 */
export const isVideo = (url?: string) => {
    if (!url) return false;
    return !!url.toLowerCase().match(/\.(mp4|webm|ogg|mov)$|^data:video/i);
};

/**
 * Resolves Tailwind design tokens (sizes, tracking, gaps) to CSS values
 */
export const resolveDesignScale = (type: 'size' | 'spacing' | 'gap', value?: string) => {
    if (!value && type !== 'gap') return undefined;
    
    if (type === 'size') {
        const sizeMap: Record<string, string> = {
            'text-[10px]': '10px', 'text-[12px]': '12px', 'text-xs': '0.75rem', 
            'text-sm': '0.875rem', 'text-base': '1rem', 'text-lg': '1.125rem', 
            'text-xl': 'clamp(0.8rem, 3vw, 1.25rem)', 'text-2xl': 'clamp(0.9rem, 4vw, 1.5rem)', 
            'text-3xl': 'clamp(1rem, 5vw, 1.875rem)', 'text-4xl': 'clamp(1.2rem, 6vw, 2.25rem)',
            'text-5xl': 'clamp(1.4rem, 7vw, 3rem)', 'text-6xl': 'clamp(1.6rem, 8vw, 3.75rem)', 
            'text-7xl': 'clamp(1.8rem, 9vw, 4.5rem)', 'text-8xl': 'clamp(2rem, 10vw, 6rem)', 
            'text-9xl': 'clamp(2.5rem, 11vw, 8rem)', 'text-[9rem]': 'clamp(3rem, 12vw, 9rem)', 
            'text-[10rem]': 'clamp(3.5rem, 13vw, 10rem)', 'text-[12rem]': 'clamp(4rem, 14vw, 12rem)', 
            'text-[14rem]': 'clamp(4.5rem, 16vw, 14rem)', 'text-[16rem]': 'clamp(5rem, 18vw, 16rem)'
        };
        return value ? sizeMap[value] : undefined;
    }
    
    if (type === 'spacing') {
        const spacingMap: Record<string, string> = {
            'tracking-[-0.1em]': '-0.1em', 'tracking-[-0.05em]': '-0.05em', 
            'tracking-tighter': '-0.05em', 'tracking-tight': '-0.025em',
            'tracking-normal': '0em', 'tracking-wide': '0.025em', 
            'tracking-wider': '0.05em', 'tracking-widest': '0.1em',
            'tracking-[0.3em]': 'clamp(0.02em, 2vw, 0.3em)', 
            'tracking-[0.5em]': 'clamp(0.04em, 3vw, 0.5em)', 
            'tracking-[0.8em]': 'clamp(0.06em, 5vw, 0.8em)', 
            'tracking-[1.2em]': 'clamp(0.1em, 8vw, 1.2em)'
        };
        return value ? spacingMap[value] : undefined;
    }
    
    if (type === 'gap') {
        const gap = parseInt(value || '0');
        return `clamp(0rem, ${gap * 1}vw, ${gap * 0.4}rem)`;
    }
    return undefined;
};

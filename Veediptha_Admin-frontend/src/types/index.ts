export type BlockType =
    | 'text'
    | 'image'
    | 'video'
    | 'button'
    | 'product_list'
    | 'offer_banner'
    | 'coupon_block'
    | 'faq'
    | 'testimonial'
    | 'html';

export interface Block {
    id: string;
    _id?: string;
    type: BlockType;
    content: any;
    styles: Record<string, any>;
    animations: Record<string, any>;
    visibility: {
        mobile: boolean;
        tablet: boolean;
        desktop: boolean;
    };
}

export interface Section {
    id: string;
    _id?: string;
    layout: 'full' | 'boxed' | 'split';
    background_type?: 'color' | 'image' | 'video' | 'gradient' | 'animation';
    background_video?: {
        url: string;
        muted: boolean;
        loop: boolean;
        opacity: number;
    };
    background_gradient?: {
        type: 'linear' | 'radial';
        angle: string;
        stops: string[];
    };
    background_animation?: {
        type: 'none' | 'mesh' | 'fluid' | 'particles';
        intensity: 'low' | 'medium' | 'high';
    };
    styles: Record<string, any>;
    blocks: Block[];
    order: number;
}

export interface Page {
    id?: string;
    _id?: string;
    name: string;
    slug: string;
    meta_title: string;
    meta_description: string;
    layout: 'default' | 'landing' | 'minimal';
    is_active: boolean;
    status: 'draft' | 'published';
    sections: Section[];
    version: number;
}

export interface Product {
    id?: string;
    _id?: string;
    name: string;
    description: string;
    price: number;
    discount_price?: number;
    stock: number;
    images: string[];
    videos: string[];
    main_category_id?: string;
    subcategory_id?: string;
    category_ids: string[];
    attributes: Record<string, any>;
    is_active: boolean;
    is_media_hidden: boolean;
    unit?: 'kg' | 'liter' | 'pcs';
}

export interface MainCategory {
    id?: string;
    _id?: string;
    name: string;
    slug: string;
    description: string;
    media_url: string;
    media_type: 'image' | 'video';
    is_active: boolean;
    order: number;
}

export interface SubCategory {
    id?: string;
    _id?: string;
    main_category_id: string;
    name: string;
    slug: string;
    description: string;
    media_url: string;
    media_type: 'image' | 'video';
    is_active: boolean;
    order: number;
}

export interface Coupon {
    id?: string;
    _id?: string;
    code: string;
    discount_type: 'percentage' | 'flat';
    discount_value: number;
    min_cart_value: number;
    expiry_date?: string;
    usage_limit?: number;
    usage_count: number;
    is_active: boolean;
    applied_to: {
        type: 'all' | 'products' | 'categories';
        ids: string[];
    };
}

export interface StoryContent {
    id: string;
    type: 'text' | 'image' | 'video' | 'heading' | 'subheading' | 'quote' | 'experience' | 'owner';
    content?: string;
    url?: string;
    caption?: string;
    mediaLayout?: 'full' | 'half-left' | 'half-right' | 'center-small' | 'center-medium' | 'center-large' | 'grid-2' | 'grid-3' | 'float-left' | 'float-right';
    
    // Fields for specialized stories (Experiences, Catering, Owner)
    name?: string;
    signature?: string;
    text?: string;
    color?: string;
    category_type?: string; 
}

export interface NavigationItem {
    label: string;
    link: string;
    order: number;
    is_active: boolean;
}

export interface Navigation {
    id?: string;
    _id?: string;
    name: string;
    items: NavigationItem[];
}

export interface Story {
    id?: string;
    _id?: string;
    title: string;
    subtitle: string;
    thumbnailImage: string;
    heroImage: string;
    shortExcerpt: string;
    fullStoryContent: StoryContent[];
    is_active: boolean;
    format?: 'narrative' | 'experience' | 'catering' | 'owner';
}

export interface OrderItem {
    product_id: string;
    product_name: string;
    quantity: number;
    price_at_purchase: number;
    subtotal: number;
}

export interface Order {
    id?: string;
    _id?: string;
    user_id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    items: OrderItem[];
    total_amount: number;
    currency: string;
    status: 'received' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    shipping_address: any;
    payment_details?: any;
    admin_notes: string;
    transportation_info: {
        vehicle?: string;
        driver?: string;
        phone?: string;
        link?: string;
    };
    tracking_link: string;
    delivery_time_estimate: string;
    created_at: string;
    updated_at: string;
}

export interface Stock {
    id?: string;
    _id?: string;
    product_id: string;
    current_quantity: number;
    last_updated: string;
}

export interface StockMovement {
    id?: string;
    _id?: string;
    product_id: string;
    change: number;
    reason: string;
    created_at: string;
}

export interface Promotion {
    id?: string;
    _id?: string;
    title: string;
    subtitle?: string;
    description?: string;
    ctaText: string;
    ctaLink: string;

    // Typography
    title_font?: string;
    title_size?: string;
    title_color?: string;
    subtitle_font?: string;
    subtitle_size?: string;
    subtitle_color?: string;

    // Targeting
    target_type?: 'all' | 'category' | 'product';
    target_ids?: string[];
    coupon_code?: string;

    background_type: 'color' | 'image' | 'video' | 'gradient';
    background_image?: string;
    background_video?: string;
    background_color?: string;
    background_gradient?: {
        type: 'linear' | 'radial';
        angle: string;
        stops: string[];
    };
    is_active: boolean;
    order: number;
}

export interface BulkOrder {
    id?: string;
    _id?: string;
    user_id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    items: any[];
    total_amount: number;
    negotiated_price?: number;
    currency: string;
    status: string;
    bulk_status: string;
    shipping_address: any;
    manager_instructions: string;
    confirmed_delivery_date?: string;
    confirmed_delivery_time?: string;
    transportation_info?: {
        vehicle?: string;
        driver?: string;
        phone?: string;
        link?: string;
    };
    tracking_link?: string;
    is_completed: boolean;
    created_at: string;
    updated_at: string;
}

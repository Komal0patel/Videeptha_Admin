import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    BannerService,
    getMediaUrl, 
    isVideo, 
    resolveDesignScale, 
    type BannerData 
} from './services/BannerService';

const cn = (...classes: (string | undefined | null | boolean)[]) => classes.filter(Boolean).join(' ');

interface HeroData {
    title: string;
    subtitle: string;
    backgroundImage: string;
    bg_blur: number;
    bg_brightness: number;
    title_font: string;
    title_color: string;
    title_size: string;
}

export default function Home() {
    const [hero, setHero] = useState<HeroData | null>(null);
    const [banners, setBanners] = useState<BannerData[]>([]);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [titleWidth, setTitleWidth] = useState(0);

    const titleRef = (node: HTMLHeadingElement | null) => {
        if (node) {
            const width = node.offsetWidth;
            if (width !== titleWidth) {
                setTitleWidth(width);
            }
        }
    };

    const fetchData = async () => {
        try {
            const [heroData, bannerData] = await Promise.all([
                BannerService.getHero(),
                BannerService.getBanners()
            ]);
            
            // Shallow compare to avoid unnecessary re-renders
            setHero(prev => JSON.stringify(prev) === JSON.stringify(heroData) ? prev : heroData);
            setBanners(prev => JSON.stringify(prev) === JSON.stringify(bannerData) ? prev : bannerData);
        } catch (err) {
            console.error('Fetch error:', err);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (banners.length > 0 && banners[0].images?.length > 1) {
            const rotationSpeed = Math.max(banners[0].speed || 3000, 1000);
            const timer = setInterval(() => {
                setCurrentImageIndex((prev) => (prev + 1) % banners[0].images.length);
            }, rotationSpeed);
            return () => clearInterval(timer);
        } else {
            setCurrentImageIndex(0);
        }
    }, [banners]);

    if (!hero) return null;

    const activeBanner = banners.length > 0 ? banners[0] : null;
    const currentBgImage = activeBanner && activeBanner.images?.length > 0 
        ? getMediaUrl(activeBanner.images[currentImageIndex]) 
        : getMediaUrl(hero.backgroundImage);

    return (
        <div className="relative min-h-screen bg-black overflow-x-hidden font-['Outfit'] text-white">
            <section className="relative w-full h-auto min-h-[50vh] md:min-h-screen flex flex-col items-center justify-center bg-black overflow-hidden shadow-3xl">
                {/* Media Layer */}
                <div className="absolute inset-0 z-0 text-white">
                    <AnimatePresence mode="wait">
                        {(activeBanner && (activeBanner.videoUrl || isVideo(activeBanner.images[currentImageIndex]))) ? (
                            <motion.video
                                key={activeBanner.videoUrl || activeBanner.images[currentImageIndex]}
                                src={getMediaUrl(activeBanner.videoUrl || activeBanner.images[currentImageIndex])}
                                autoPlay loop muted playsInline
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                transition={{ duration: 0.8 }}
                                className="w-full h-full object-cover"
                                style={{ filter: `blur(${hero.bg_blur}px) brightness(${hero.bg_brightness/100})` }}
                            />
                        ) : (
                            <motion.img
                                key={currentBgImage}
                                src={currentBgImage}
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                transition={{ duration: 0.8 }}
                                className="w-full h-full object-cover"
                                style={{ filter: `blur(${hero.bg_blur}px) brightness(${hero.bg_brightness/100})` }}
                            />
                        )}
                    </AnimatePresence>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30 z-10 pointer-events-none" />

                <div className="relative z-30 w-full min-h-[50vh] md:min-h-screen flex flex-col items-center justify-center pt-24 pb-12 md:py-20 px-6 md:px-8 text-center bg-transparent">
                    {activeBanner ? (
                        <motion.div 
                            key={activeBanner._id || activeBanner.id}
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
                            className="text-center px-6 mb-8 max-w-7xl w-full"
                        >
                            {activeBanner.title && activeBanner.title.trim() && activeBanner.title !== '\u200B' && (
                                <div className="relative inline-block mx-auto">
                                    {!!activeBanner.show_leaf && (
                                        <div className="absolute top-0 left-0 pointer-events-none z-[200]">
                                            <motion.div
                                                animate={{ rotate: [10, 45, 10], x: [-20, titleWidth || 1000], y: [20, -40, 20] }}
                                                transition={{ repeat: Infinity, duration: 6, ease: "linear", repeatType: "loop" }}
                                                className="w-10 h-10 md:w-16 md:h-16 text-[#4ea93b] opacity-90 drop-shadow-lg"
                                            >
                                                <svg viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z" />
                                                </svg>
                                            </motion.div>
                                        </div>
                                    )}
                                    <h2 
                                        ref={titleRef}
                                        className={cn(
                                            "font-black italic uppercase leading-[1.1] md:leading-[0.9] mb-4 md:mb-6 whitespace-normal break-words",
                                            activeBanner.titleSize || 'text-3xl md:text-7xl lg:text-9xl',
                                            activeBanner.titleSpacing || 'tracking-tighter'
                                        )} 
                                        style={{ 
                                            color: activeBanner.titleColor || '#ffffff',
                                            fontSize: resolveDesignScale('size', activeBanner.titleSize),
                                            letterSpacing: resolveDesignScale('spacing', activeBanner.titleSpacing),
                                            paddingTop: resolveDesignScale('gap', activeBanner.titleTopGap),
                                            paddingBottom: resolveDesignScale('gap', activeBanner.titleBottomGap)
                                        }}
                                    >
                                        {activeBanner.title}
                                    </h2>
                                </div>
                            )}
                            {activeBanner.subtitle && activeBanner.subtitle.trim() && activeBanner.subtitle !== '\u200B' && (
                                <p 
                                    className={cn("mb-4 md:mb-10", activeBanner.subtitleSize || 'text-base md:text-3xl', activeBanner.subtitleSpacing || 'tracking-[0.1em] md:tracking-[0.4em]')} 
                                    style={{ 
                                        color: activeBanner.subtitleColor || '#cccccc',
                                        fontSize: resolveDesignScale('size', activeBanner.subtitleSize),
                                        letterSpacing: resolveDesignScale('spacing', activeBanner.subtitleSpacing),
                                        paddingTop: resolveDesignScale('gap', activeBanner.subtitleTopGap),
                                        paddingBottom: resolveDesignScale('gap', activeBanner.subtitleBottomGap),
                                        fontWeight: 300
                                    }}
                                >
                                    {activeBanner.subtitle}
                                </p>
                            )}
                            {activeBanner.description && activeBanner.description.trim() && activeBanner.description !== '\u200B' && (
                                <p 
                                    className={cn("font-medium opacity-80 max-w-[95%] md:max-w-6xl mx-auto leading-relaxed mb-8 md:mb-16", activeBanner.descriptionSize || 'text-base md:text-2xl')} 
                                    style={{ 
                                        color: activeBanner.descriptionColor || '#ffffff',
                                        fontSize: resolveDesignScale('size', activeBanner.descriptionSize),
                                        letterSpacing: resolveDesignScale('spacing', activeBanner.descriptionSpacing),
                                        paddingTop: resolveDesignScale('gap', activeBanner.descriptionTopGap),
                                        paddingBottom: resolveDesignScale('gap', activeBanner.descriptionBottomGap)
                                    }}
                                >
                                    {activeBanner.description}
                                </p>
                            )}
                            {activeBanner.ctaText && activeBanner.ctaText.trim() && activeBanner.ctaText !== '\u200B' && (
                                <motion.a
                                    href={activeBanner.ctaLink}
                                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    className="inline-block px-10 py-4 font-black uppercase tracking-widest text-[10px] rounded-full shadow-2xl transition-all hover:opacity-90"
                                    style={{ 
                                        backgroundColor: (activeBanner.ctaBgColor?.startsWith('#') ? activeBanner.ctaBgColor : `#${activeBanner.ctaBgColor || 'ffffff'}`),
                                        color: (activeBanner.ctaTextColor?.startsWith('#') ? activeBanner.ctaTextColor : `#${activeBanner.ctaTextColor || '000000'}`)
                                    }}
                                >
                                    {activeBanner.ctaText}
                                </motion.a>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center px-6 mb-8">
                            <h1 className={cn("font-black tracking-tighter italic uppercase text-white", hero.title_size || 'text-4xl md:text-7xl')} style={{ color: hero.title_color }}>
                                {hero.title}
                            </h1>
                        </motion.div>
                    )}

                    {activeBanner && activeBanner.images.length > 1 && (
                        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-40">
                            {activeBanner.images.map((_, idx) => (
                                <div key={idx} className={`h-1 transition-all duration-500 rounded-full ${idx === currentImageIndex ? 'w-10 bg-white shadow-[0_0_15px_rgba(255,255,255,1)]' : 'w-4 bg-white/20'}`} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
            <div className="p-20 text-center">
                <p className="text-white/20 uppercase tracking-[1em] text-[10px] font-black italic">Village Fresh Journey Continues Below</p>
            </div>
        </div>
    );
}

import React, { useState, useEffect, useRef, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Story } from '../../types';
import { X, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { AppContext } from '../../App';

const STORY_DURATION = 7000; // 7 seconds per story

interface StoryViewerProps {
    stories: Story[];
    startIndex: number;
    onClose: () => void;
}

const StoryViewer: React.FC<StoryViewerProps> = ({ stories, startIndex, onClose }) => {
    const context = useContext(AppContext);
    const [currentIndex, setCurrentIndex] = useState(startIndex);
    const [progress, setProgress] = useState(0);
    // FIX: The type for browser timer IDs is `number`, not `NodeJS.Timeout`. Using ReturnType is a robust way to get the correct type.
    const timerRef = useRef<ReturnType<typeof setTimeout>>();
    // FIX: The type for browser timer IDs is `number`, not `NodeJS.Timeout`. Using ReturnType is a robust way to get the correct type.
    const progressRef = useRef<ReturnType<typeof setInterval>>();
    const modalRef = useRef<HTMLDivElement>(null);
    const product = context?.products.find(p => p.id === stories[currentIndex]?.productId);

    const goToNext = useCallback(() => {
        setCurrentIndex(prev => {
            if (prev < stories.length - 1) {
                return prev + 1;
            }
            onClose(); // Close viewer when last story finishes
            return prev;
        });
    }, [stories.length, onClose]);
    
    const goToPrev = useCallback(() => {
        setCurrentIndex(prev => (prev > 0 ? prev - 1 : prev));
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') goToNext();
            if (e.key === 'ArrowLeft') goToPrev();
            if (e.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'auto';
        };
    }, [goToNext, goToPrev, onClose]);
    
    useEffect(() => {
        if (currentIndex >= stories.length) return;

        // Preload next image
        if (currentIndex < stories.length - 1) {
            const img = new Image();
            img.src = stories[currentIndex + 1].imageUrl;
        }

        // Reset and start timers
        clearTimeout(timerRef.current);
        clearInterval(progressRef.current);
        setProgress(0);

        timerRef.current = setTimeout(goToNext, STORY_DURATION);

        const startTime = Date.now();
        progressRef.current = setInterval(() => {
            const elapsedTime = Date.now() - startTime;
            const newProgress = (elapsedTime / STORY_DURATION) * 100;
            if (newProgress >= 100) {
                clearInterval(progressRef.current);
            } else {
                setProgress(newProgress);
            }
        }, 100);

        return () => {
            clearTimeout(timerRef.current);
            clearInterval(progressRef.current);
        };
    }, [currentIndex, stories, goToNext]);
    
    if (currentIndex >= stories.length) return null;
    const currentStory = stories[currentIndex];

    return (
        <div 
            ref={modalRef}
            className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label="Story viewer"
            onClick={onClose}
        >
            <div className="relative w-full h-full max-w-md max-h-[95vh] bg-stone-900 rounded-xl overflow-hidden shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
                {/* Progress Bars */}
                <div className="absolute top-2 left-2 right-2 flex gap-1 z-20">
                    {stories.map((_, index) => (
                        <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-white transition-all duration-100 linear"
                                style={{ width: `${index < currentIndex ? 100 : (index === currentIndex ? progress : 0)}%` }}
                            ></div>
                        </div>
                    ))}
                </div>

                {/* Header */}
                <div className="absolute top-5 left-4 right-4 flex justify-between items-center z-20">
                     <p className="text-white font-bold text-shadow">{currentStory.productName}</p>
                     <button onClick={onClose} className="text-white/80 hover:text-white focus-ring rounded-full p-1"><X size={28}/></button>
                </div>
                
                {/* Main Content */}
                <div className="flex-grow relative">
                     <img src={currentStory.imageUrl} alt={currentStory.title} className="w-full h-full object-cover" />
                </div>
                
                {/* Navigation overlay */}
                <div className="absolute inset-0 flex">
                    <div className="w-1/3 h-full cursor-pointer" onClick={goToPrev}></div>
                    <div className="w-1/3 h-full"></div>
                    <div className="w-1/3 h-full cursor-pointer" onClick={goToNext}></div>
                </div>
                
                {/* Product Link */}
                {product && (
                     <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-full px-4">
                        <Link to={`/product/${product.id}`} onClick={onClose} className="w-full block bg-white/90 text-stone-900 font-bold text-center py-3 px-6 rounded-lg backdrop-blur-sm hover:bg-white transition-colors focus-ring">
                            <div className="flex items-center justify-center gap-2">
                                <ShoppingBag size={20} />
                                View Product
                            </div>
                        </Link>
                    </div>
                )}
            </div>

            {/* Desktop Navigation Buttons */}
            <button onClick={(e) => { e.stopPropagation(); goToPrev(); }} className="hidden md:block absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 text-white rounded-full p-2 hover:bg-white/40 transition-colors focus-ring disabled:opacity-0" disabled={currentIndex === 0}>
                <ChevronLeft size={32} />
            </button>
             <button onClick={(e) => { e.stopPropagation(); goToNext(); }} className="hidden md:block absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 text-white rounded-full p-2 hover:bg-white/40 transition-colors focus-ring disabled:opacity-0" disabled={currentIndex === stories.length -1}>
                <ChevronRight size={32} />
            </button>
            <style>{`.text-shadow { text-shadow: 1px 1px 3px rgba(0,0,0,0.5); }`}</style>
        </div>
    );
};

export default StoryViewer;
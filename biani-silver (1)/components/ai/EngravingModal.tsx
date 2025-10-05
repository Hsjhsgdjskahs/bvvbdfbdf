import React, { useState, useEffect, useRef } from 'react';
import { suggestEngraving } from '../../services/geminiService';
import LoadingSpinner from '../LoadingSpinner';
import { X, Sparkles } from 'lucide-react';
import { useI18n } from '../../i18n/I18nProvider';

interface EngravingModalProps {
    productName: string;
    onClose: () => void;
}

const EngravingModal: React.FC<EngravingModalProps> = ({ productName, onClose }) => {
    const { t } = useI18n();
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchSuggestions = async () => {
            setIsLoading(true);
            setError('');
            try {
                const result = await suggestEngraving(productName);
                setSuggestions(result);
            } catch (err: any) {
                setError(err.message || t('engraving.error'));
            } finally {
                setIsLoading(false);
            }
        };
        fetchSuggestions();
    }, [productName, t]);
    
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        document.body.style.overflow = 'hidden';

        const firstFocusableElement = modalRef.current?.querySelector('button') as HTMLElement;
        firstFocusableElement?.focus();

        return () => {
            window.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'unset';
        };
    }, [onClose]);

    return (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="engraving-title"
        >
            <div
                ref={modalRef}
                className="bg-white rounded-lg shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden relative p-8"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-4">
                    <h2 id="engraving-title" className="text-2xl font-serif text-stone-800 flex items-center">
                        <Sparkles size={20} className="me-3 text-[--color-gold-dark]"/>
                        {t('engraving.title')}
                    </h2>
                     <button 
                        onClick={onClose} 
                        className="text-stone-500 hover:text-stone-800 transition-colors hover:scale-110 active:scale-95 focus-ring rounded-full"
                        aria-label={t('engraving.closeAria')}
                    >
                        <X size={24} />
                    </button>
                </div>
                <p className="text-stone-600 mb-6">{t('engraving.subtitle', { productName })}</p>

                {isLoading && <div className="py-8"><LoadingSpinner /></div>}
                {error && <p className="text-red-500 py-8 text-center">{error}</p>}
                {!isLoading && !error && (
                    <ul className="space-y-3">
                        {suggestions.map((s, i) => (
                            <li key={i} className="p-4 bg-stone-50 border border-stone-200 rounded-md text-stone-700 font-serif italic text-center text-lg">
                                "{s}"
                            </li>
                        ))}
                    </ul>
                )}
                 <button 
                    onClick={onClose}
                    className="w-full mt-8 bg-stone-800 text-white font-bold py-2 px-6 rounded-md hover:bg-stone-900 transition-colors shadow-sm focus-ring"
                >
                    {t('engraving.closeButton')}
                </button>
            </div>
        </div>
    );
};

export default EngravingModal;

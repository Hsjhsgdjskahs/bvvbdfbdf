import React, { useState, useContext } from 'react';
import { AppContext } from '../../App';
import { generateSocialMediaPost } from '../../services/geminiService';
import { SocialMediaPost } from '../../types';
import LoadingSpinner from '../LoadingSpinner';
import { Sparkles, Copy } from 'lucide-react';
import { useI18n } from '../../i18n/I18nProvider';

const MarketingTools: React.FC = () => {
    const context = useContext(AppContext);
    const { t } = useI18n();
    const [selectedProduct, setSelectedProduct] = useState<string>(context?.products[0]?.name || '');
    const [platform, setPlatform] = useState<'Instagram' | 'Twitter'>('Instagram');
    const [post, setPost] = useState<SocialMediaPost | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isCopied, setIsCopied] = useState(false);

    const handleGenerate = async () => {
        if (!selectedProduct) return;
        setIsLoading(true);
        setError('');
        setPost(null);
        try {
            const result = await generateSocialMediaPost(selectedProduct, platform);
            setPost(result);
        } catch (err: any) {
            setError(err.message || t('marketing.error'));
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleCopy = () => {
        if (!post) return;
        const textToCopy = `${post.post}\n\n${post.hashtags}`;
        navigator.clipboard.writeText(textToCopy);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg border border-stone-200 animate-fade-in">
            <h2 className="text-2xl font-serif text-stone-800 mb-2">{t('marketing.title')}</h2>
            <p className="text-stone-600 mb-6">{t('marketing.subtitle')}</p>
            
            <div className="space-y-4 p-4 border rounded-md bg-stone-50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="product" className="block text-sm font-medium text-stone-700">{t('marketing.productLabel')}</label>
                        <select id="product" value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} className="mt-1 w-full form-input focus-ring">
                            {context?.products.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="platform" className="block text-sm font-medium text-stone-700">{t('marketing.platformLabel')}</label>
                        <select id="platform" value={platform} onChange={e => setPlatform(e.target.value as 'Instagram' | 'Twitter')} className="mt-1 w-full form-input focus-ring">
                            <option value="Instagram">Instagram</option>
                            <option value="Twitter">Twitter</option>
                        </select>
                    </div>
                </div>
                 <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="w-full inline-flex items-center justify-center bg-stone-800 text-white font-bold py-2 px-4 rounded-md hover:bg-stone-900 transition-colors disabled:opacity-50"
                >
                    <Sparkles size={16} className="me-2" />
                    {isLoading ? t('marketing.loading') : t('marketing.generateButton')}
                </button>
            </div>
            
            {error && <p className="text-red-500 mt-4">{error}</p>}
            
            {post && (
                <div className="mt-6 p-4 border rounded-md animate-fade-in relative">
                    <button onClick={handleCopy} className="absolute top-2 right-2 text-stone-500 hover:text-stone-800 p-2 rounded-md hover:bg-stone-100 transition-colors">
                        <Copy size={16} />
                    </button>
                    {isCopied && <div className="absolute top-10 right-2 bg-stone-800 text-white text-xs px-2 py-1 rounded-md">{t('marketing.copied')}</div>}
                    <h3 className="font-semibold text-lg mb-2">{t('marketing.generatedPost')}</h3>
                    <p className="whitespace-pre-wrap bg-stone-50 p-3 rounded-md">{post.post}</p>
                    <h4 className="font-semibold mt-4 mb-2">{t('marketing.suggestedHashtags')}</h4>
                    <p className="text-sm text-stone-600 bg-stone-50 p-3 rounded-md">{post.hashtags}</p>
                </div>
            )}
        </div>
    );
};

export default MarketingTools;
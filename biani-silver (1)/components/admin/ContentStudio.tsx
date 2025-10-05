import React, { useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { generateDescription, generateMetaDescription, generateProductStory } from '../../services/geminiService';
import LoadingSpinner from '../LoadingSpinner';
import { Sparkles, Copy } from 'lucide-react';

const ContentStudio: React.FC = () => {
    const { t } = useI18n();
    const [productName, setProductName] = useState('');
    const [category, setCategory] = useState('Tableware');
    const [results, setResults] = useState<{
        description: string;
        metaDescription: string;
        story: string;
    } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [copiedField, setCopiedField] = useState<string | null>(null);
    
    // State for the new feature
    const [locketStory, setLocketStory] = useState<string>('');
    const [isLocketStoryLoading, setIsLocketStoryLoading] = useState(false);
    const [locketStoryError, setLocketStoryError] = useState('');


    const handleGenerate = async () => {
        if (!productName.trim()) {
            setError(t('contentStudio.error'));
            return;
        }
        setIsLoading(true);
        setError('');
        setResults(null);
        try {
            // Generate description and story in parallel
            const [description, story] = await Promise.all([
                generateDescription(productName, category),
                generateProductStory(productName, category)
            ]);
            // Generate meta description based on the new description
            const metaDescription = await generateMetaDescription(productName, description);
            
            setResults({ description, metaDescription, story });
        } catch (err: any) {
            setError(err.message || t('contentStudio.errorGeneral'));
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGenerateLocketStory = async () => {
        setIsLocketStoryLoading(true);
        setLocketStoryError('');
        setLocketStory('');
        try {
            const story = await generateProductStory('Moonstone Silver Locket', 'Jewelry');
            setLocketStory(story);
        } catch (err: any) {
            setLocketStoryError(err.message || t('contentStudio.locketStoryError'));
        } finally {
            setIsLocketStoryLoading(false);
        }
    };

    const handleCopy = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg border border-stone-200 animate-fade-in">
            <h2 className="text-2xl font-serif text-stone-800 mb-2">{t('contentStudio.title')}</h2>
            <p className="text-stone-600 mb-6">{t('contentStudio.subtitle')}</p>
            
            <div className="space-y-4 p-4 border rounded-md bg-stone-50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="productName" className="block text-sm font-medium text-stone-700">{t('contentStudio.productNameLabel')}</label>
                        <input
                            type="text"
                            id="productName"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            placeholder={t('contentStudio.productNamePlaceholder')}
                            className="mt-1 w-full form-input focus-ring"
                        />
                    </div>
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-stone-700">{t('contentStudio.categoryLabel')}</label>
                        <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full form-input focus-ring">
                            <option>Tableware</option>
                            <option>Jewelry</option>
                            <option>Decor</option>
                            <option>Other</option>
                        </select>
                    </div>
                </div>
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="w-full mt-2 inline-flex items-center justify-center bg-stone-800 text-white font-bold py-2 px-4 rounded-md hover:bg-stone-900 transition-colors disabled:opacity-50"
                >
                    <Sparkles size={16} className="me-2" />
                    {isLoading ? t('contentStudio.loading') : t('contentStudio.generateButton')}
                </button>
            </div>
            
            {isLoading && <div className="mt-6 text-center"><LoadingSpinner /></div>}
            
            {results && (
                <div className="mt-6 space-y-6 animate-fade-in">
                    <GeneratedField 
                        title={t('contentStudio.descriptionTitle')} 
                        content={results.description}
                        onCopy={() => handleCopy(results.description, 'description')}
                        isCopied={copiedField === 'description'}
                    />
                    <GeneratedField 
                        title={t('contentStudio.metaDescriptionTitle')} 
                        content={results.metaDescription}
                        onCopy={() => handleCopy(results.metaDescription, 'meta')}
                        isCopied={copiedField === 'meta'}
                    />
                    <GeneratedField 
                        title={t('contentStudio.storyTitle')} 
                        content={results.story}
                        onCopy={() => handleCopy(results.story, 'story')}
                        isCopied={copiedField === 'story'}
                    />
                </div>
            )}
            
            {/* Featured Story Generator */}
            <div className="mt-8 pt-6 border-t border-stone-200">
                <h3 className="text-xl font-serif text-stone-800 mb-2">{t('contentStudio.featuredStoryGeneratorTitle')}</h3>
                <div className="p-4 border rounded-md bg-stone-50">
                    <button
                        onClick={handleGenerateLocketStory}
                        disabled={isLocketStoryLoading}
                        className="w-full inline-flex items-center justify-center bg-indigo-600 text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                        <Sparkles size={16} className="me-2" />
                        {isLocketStoryLoading ? t('contentStudio.generatingLocketStory') : t('contentStudio.generateLocketStoryButton')}
                    </button>
                </div>

                {isLocketStoryLoading && <div className="mt-6 text-center"><LoadingSpinner /></div>}
                {locketStoryError && <p className="text-red-500 text-sm mt-4">{locketStoryError}</p>}
                
                {locketStory && (
                    <div className="mt-6 animate-fade-in">
                        <GeneratedField 
                            title={t('contentStudio.generatedLocketStoryTitle')} 
                            content={locketStory}
                            onCopy={() => handleCopy(locketStory, 'locketStory')}
                            isCopied={copiedField === 'locketStory'}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

interface GeneratedFieldProps {
    title: string;
    content: string;
    onCopy: () => void;
    isCopied: boolean;
}

const GeneratedField: React.FC<GeneratedFieldProps> = ({ title, content, onCopy, isCopied }) => {
    const { t } = useI18n();
    return (
        <div className="relative">
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-lg text-stone-700">{title}</h3>
                <button 
                    onClick={onCopy} 
                    className="text-stone-500 hover:text-stone-800 p-2 rounded-full hover:bg-stone-100 transition-colors"
                    title="Copy"
                >
                    <Copy size={16} />
                </button>
            </div>
            <textarea
                readOnly
                value={content}
                rows={5}
                className="w-full whitespace-pre-wrap bg-stone-50 p-3 rounded-md text-stone-800 border form-input resize-y"
            />
            {isCopied && <div className="absolute top-0 right-12 bg-stone-800 text-white text-xs px-2 py-1 rounded-md animate-fade-in">{t('contentStudio.copied')}</div>}
        </div>
    );
};

export default ContentStudio;
import React, { useContext, useState, useEffect, useRef } from 'react';
import { AppContext } from '../../App';
import { useI18n } from '../../i18n/I18nProvider';
import { Fingerprint, Sparkles, Image as ImageIcon, Upload } from 'lucide-react';
import { generateWelcomeMessage } from '../../services/geminiService';
import LoadingSpinner from '../LoadingSpinner';
import { DEFAULT_HERO_IMAGE } from '../../constants';

// Helper functions to handle ArrayBuffers for WebAuthn
const bufferEncode = (value: ArrayBuffer) => btoa(String.fromCharCode.apply(null, Array.from(new Uint8Array(value))));

const AdminSettings: React.FC = () => {
    const context = useContext(AppContext);
    const { t } = useI18n();
    const [welcomeTitle, setWelcomeTitle] = useState('');
    const [welcomeSubtitle, setWelcomeSubtitle] = useState('');
    const [heroImage, setHeroImage] = useState<string | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    
    const heroImageInputRef = useRef<HTMLInputElement>(null);
    
    // WebAuthn state
    const [biometricStatus, setBiometricStatus] = useState<'unsupported' | 'not_registered' | 'registered'>('unsupported');
    const [biometricError, setBiometricError] = useState('');
    
    // AI Generator state
    const [keywords, setKeywords] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatorError, setGeneratorError] = useState('');


    useEffect(() => {
        if (context) {
            setWelcomeTitle(context.welcomeMessage.title);
            setWelcomeSubtitle(context.welcomeMessage.subtitle);
            setHeroImage(context.heroImage);
        }
    }, [context]);
    
    useEffect(() => {
        if (window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) {
            const credentialId = localStorage.getItem('biani_webauthn_credentialId');
            setBiometricStatus(credentialId ? 'registered' : 'not_registered');
        } else {
            setBiometricStatus('unsupported');
        }
    }, []);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        context?.setWelcomeMessage({ title: welcomeTitle, subtitle: welcomeSubtitle });
        if (heroImage) {
            context?.setHeroImage(heroImage);
        }
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
    };
    
    const handleGenerateMessage = async () => {
        if (!keywords) {
            setGeneratorError(t('settings.errorKeywords'));
            return;
        }
        setGeneratorError('');
        setIsGenerating(true);
        try {
            const { title, subtitle } = await generateWelcomeMessage(keywords);
            setWelcomeTitle(title);
            setWelcomeSubtitle(subtitle);
        } catch (err) {
            setGeneratorError(t('settings.errorGenerate'));
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRegisterBiometrics = async () => {
        setBiometricError('');
        try {
            const options: CredentialCreationOptions = {
                publicKey: {
                    rp: { name: "Biani Silver Admin" },
                    user: {
                        id: new Uint8Array(16), 
                        name: "admin@bianisilver.com",
                        displayName: "Admin",
                    },
                    challenge: new Uint8Array(32),
                    pubKeyCredParams: [{ type: "public-key", alg: -7 }],
                    authenticatorSelection: {
                        authenticatorAttachment: "platform",
                        userVerification: "required",
                    },
                    timeout: 60000,
                }
            };
            const credential = await navigator.credentials.create(options) as PublicKeyCredential;
            
            localStorage.setItem('biani_webauthn_credentialId', bufferEncode(credential.rawId));
            setBiometricStatus('registered');
        } catch (err) {
            console.error('Biometric registration failed:', err);
            setBiometricError(t('settings.biometricRegisterError'));
        }
    };
    
    const handleHeroImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setHeroImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const resetHeroImage = () => {
        setHeroImage(DEFAULT_HERO_IMAGE);
    };

    return (
        <div className="space-y-8">
            <div className="bg-white p-8 rounded-lg shadow-lg border border-stone-200 animate-fade-in">
                <h2 className="text-2xl font-serif text-stone-800 mb-6 border-b pb-4">{t('settings.title')}</h2>
                
                <form onSubmit={handleSave} className="space-y-8">
                    {/* Welcome Message Section */}
                    <section>
                        <h3 className="text-lg font-semibold text-stone-700">{t('settings.welcomeTitle')}</h3>
                        <p className="text-sm text-stone-600 mb-4">{t('settings.welcomeSubtitle')}</p>
                        
                        <div className="p-4 bg-stone-50 rounded-lg border border-stone-200 mb-6">
                            <h4 className="text-base font-semibold text-stone-700 flex items-center"><Sparkles size={18} className="me-2 text-yellow-500"/>{t('settings.aiGeneratorTitle')}</h4>
                            <p className="text-sm text-stone-600 mb-3">{t('settings.aiGeneratorSubtitle')}</p>
                            <div className="flex items-center gap-2">
                                <input type="text" value={keywords} onChange={e => setKeywords(e.target.value)} placeholder={t('settings.aiKeywordsPlaceholder')} className="flex-grow form-input focus-ring"/>
                                <button type="button" onClick={handleGenerateMessage} disabled={isGenerating} className="py-2 px-4 bg-stone-800 text-white font-bold rounded-md hover:bg-stone-900 transition-colors disabled:opacity-50 focus-ring">
                                   {isGenerating ? <LoadingSpinner size="sm"/> : t('settings.aiGenerateButton')}
                                </button>
                            </div>
                            {generatorError && <p className="text-red-500 text-xs mt-1">{generatorError}</p>}
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="welcomeTitle" className="block text-sm font-medium text-stone-700">{t('settings.titleLabel')}</label>
                                <input type="text" id="welcomeTitle" value={welcomeTitle} onChange={(e) => setWelcomeTitle(e.target.value)} className="mt-1 w-full form-input focus-ring"/>
                            </div>
                            <div>
                                <label htmlFor="welcomeSubtitle" className="block text-sm font-medium text-stone-700">{t('settings.subtitleLabel')}</label>
                                <textarea id="welcomeSubtitle" value={welcomeSubtitle} onChange={(e) => setWelcomeSubtitle(e.target.value)} rows={3} className="mt-1 w-full form-input focus-ring"/>
                            </div>
                        </div>
                    </section>
                    
                     {/* Hero Image Section */}
                    <section>
                         <h3 className="text-lg font-semibold text-stone-700">{t('settings.heroImageTitle')}</h3>
                         <p className="text-sm text-stone-600 mb-4">{t('settings.heroImageSubtitle')}</p>
                         <div className="mt-2 flex items-center gap-6">
                            <div className="w-48 h-28 rounded-md overflow-hidden shadow-md">
                                {heroImage ? (
                                    <img src={heroImage} alt={t('settings.currentImage')} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-stone-200 flex items-center justify-center">
                                        <ImageIcon size={32} className="text-stone-400" />
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <input type="file" ref={heroImageInputRef} onChange={handleHeroImageChange} accept="image/*" className="hidden"/>
                                <button type="button" onClick={() => heroImageInputRef.current?.click()} className="inline-flex items-center bg-white text-stone-700 font-bold py-2 px-4 rounded-md border border-stone-300 text-sm hover:bg-stone-50 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 focus-ring">
                                    <Upload size={16} className="me-2" />
                                    {t('settings.changeImageButton')}
                                </button>
                                <button type="button" onClick={resetHeroImage} className="text-sm text-stone-500 hover:text-stone-800 focus-ring rounded-md p-2">
                                    {t('settings.resetToDefault')}
                                </button>
                            </div>
                         </div>
                    </section>

                    <div className="flex justify-end items-center pt-6 border-t border-stone-200">
                        {isSaved && <p className="text-green-600 text-sm me-4 transition-opacity">{t('settings.savedMessage')}</p>}
                        <button type="submit" className="py-2 px-6 bg-stone-800 text-white font-bold rounded-md hover:bg-stone-900 transition-all duration-300 shadow-sm transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 focus-ring">
                            {t('common.saveChanges')}
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-lg border border-stone-200 animate-fade-in">
                <h3 className="text-lg font-semibold text-stone-700">{t('settings.biometricTitle')}</h3>
                <p className="text-sm text-stone-600 mb-4">{t('settings.biometricSubtitle')}</p>
                {biometricStatus === 'unsupported' && <p className="text-sm text-stone-500">{t('settings.biometricUnsupported')}</p>}
                {biometricStatus === 'not_registered' && (
                    <button onClick={handleRegisterBiometrics} className="inline-flex items-center bg-stone-100 text-stone-700 font-bold py-2 px-4 rounded-md text-sm hover:bg-stone-200 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 focus-ring">
                        <Fingerprint size={16} className="me-2"/>
                        {t('settings.biometricRegisterButton')}
                    </button>
                )}
                 {biometricStatus === 'registered' && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-md text-sm text-green-800">
                        {t('settings.biometricRegistered')}
                    </div>
                )}
                {biometricError && <p className="text-red-500 text-sm mt-2">{biometricError}</p>}
            </div>
        </div>
    );
};

export default AdminSettings;
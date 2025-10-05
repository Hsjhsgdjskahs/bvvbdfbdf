





import React, { useState, createContext, useMemo, useEffect } from 'react';
import { HashRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AdminPage from './pages/AdminPage';
import WishlistPage from './pages/WishlistPage';
import GiftFinderPage from './pages/GiftFinderPage';
import VisualSearchPage from './pages/VisualSearchPage';
import CustomerGalleryPage from './pages/CustomerGalleryPage';
import DreamPiecePage from './pages/DreamPiecePage';
import { Product, Review, Order, Story } from './types';
import { INITIAL_PRODUCTS, INITIAL_WELCOME_MESSAGE, INITIAL_ORDERS, DEFAULT_HERO_IMAGE, INITIAL_STORIES } from './constants';
import useLocalStorage from './hooks/useLocalStorage';
import { Heart, Lock, Shield, Gift, Search, Instagram, Twitter, Facebook, Wand2, Sun, Moon } from 'lucide-react';
import ShoppingAssistantButton from './components/ai/ShoppingAssistantButton';
import { I18nProvider, useI18n } from './i18n/I18nProvider';
import LanguageSwitcher from './components/LanguageSwitcher';
import { CurrencyProvider } from './contexts/CurrencyProvider';
import CurrencySwitcher from './components/CurrencySwitcher';

type Theme = 'light' | 'dark';

interface AppContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  reviews: Review[];
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  welcomeMessage: { title: string; subtitle: string; };
  setWelcomeMessage: React.Dispatch<React.SetStateAction<{ title: string; subtitle: string; }>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
  heroImage: string;
  setHeroImage: React.Dispatch<React.SetStateAction<string>>;
  stories: Story[];
  setStories: React.Dispatch<React.SetStateAction<Story[]>>;
}

export const AppContext = createContext<AppContextType | null>(null);

const PageRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-fade-in">
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/gift-finder" element={<GiftFinderPage />} />
        <Route path="/visual-search" element={<VisualSearchPage />} />
        <Route path="/gallery" element={<CustomerGalleryPage />} />
        <Route path="/dream-piece" element={<DreamPiecePage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </div>
  );
};

const ThemedApp: React.FC = () => {
  const { language } = useI18n();
  const context = React.useContext(AppContext);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    if (language === 'fa') {
      document.body.classList.add('font-fa');
    } else {
      document.body.classList.remove('font-fa');
    }
  }, [language]);
  
  useEffect(() => {
    if (context?.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [context?.theme]);


  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <PageRoutes />
      </main>
      <Footer />
      <ShoppingAssistantButton />
    </div>
  );
}

const App: React.FC = () => {
  const [products, setProducts] = useLocalStorage<Product[]>('biani_products', INITIAL_PRODUCTS);
  const [isAuthenticated, setIsAuthenticated] = useLocalStorage<boolean>('biani_auth', false);
  const [reviews, setReviews] = useLocalStorage<Review[]>('biani_reviews', []);
  const [wishlist, setWishlist] = useLocalStorage<string[]>('biani_wishlist', []);
  const [welcomeMessage, setWelcomeMessage] = useLocalStorage<{ title: string; subtitle: string; }>('biani_welcome', INITIAL_WELCOME_MESSAGE);
  const [orders, setOrders] = useLocalStorage<Order[]>('biani_orders', INITIAL_ORDERS);
  const [theme, setTheme] = useLocalStorage<Theme>('biani_theme', 'light');
  const [heroImage, setHeroImage] = useLocalStorage<string>('biani_hero_image', DEFAULT_HERO_IMAGE);
  const [stories, setStories] = useLocalStorage<Story[]>('biani_stories', INITIAL_STORIES);

  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);

  const toggleWishlist = (productId: string) => {
    setWishlist(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };
  
  const contextValue = useMemo(() => ({
    products,
    setProducts,
    isAuthenticated,
    login,
    logout,
    reviews,
    setReviews,
    wishlist,
    toggleWishlist,
    welcomeMessage,
    setWelcomeMessage,
    orders,
    setOrders,
    theme,
    setTheme,
    heroImage,
    setHeroImage,
    stories,
    setStories,
  }), [products, setProducts, isAuthenticated, reviews, wishlist, welcomeMessage, orders, theme, setTheme, heroImage, setHeroImage, stories, setStories]);

  return (
    <AppContext.Provider value={contextValue}>
      <I18nProvider>
        <CurrencyProvider>
          <HashRouter>
            <ThemedApp />
          </HashRouter>
        </CurrencyProvider>
      </I18nProvider>
    </AppContext.Provider>
  );
};

const ThemeSwitcher: React.FC = () => {
    const context = React.useContext(AppContext);
    if (!context) return null;

    const { theme, setTheme } = context;
    
    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 transition-all focus-ring"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            <div className="relative w-5 h-5">
                <Sun size={20} className={`absolute transition-all duration-300 ${theme === 'light' ? 'opacity-100 transform scale-100 rotate-0' : 'opacity-0 transform scale-0 -rotate-90'}`} />
                <Moon size={20} className={`absolute transition-all duration-300 ${theme === 'dark' ? 'opacity-100 transform scale-100 rotate-0' : 'opacity-0 transform scale-0 rotate-90'}`} />
            </div>
        </button>
    );
};


const Header: React.FC = () => {
  const context = React.useContext(AppContext);
  const [isScrolled, setIsScrolled] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeLinkStyle = { color: 'var(--color-gold-dark)' };
  const getLinkClass = "text-stone-600 dark:text-stone-300 hover:text-[--color-gold-dark] transition-colors pb-2 focus-ring rounded-sm nav-link-underline";

  return (
    <header className={`bg-white/80 dark:bg-stone-900/80 backdrop-blur-lg sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'shadow-md dark:shadow-black/20' : 'shadow-sm dark:shadow-black/10'}`}>
      <nav className={`container mx-auto px-6 flex justify-between items-center transition-all duration-300 ${isScrolled ? 'py-3' : 'py-5'}`}>
        <NavLink to="/" className="group inline-flex items-center gap-3 text-3xl font-bold font-serif text-stone-700 dark:text-stone-200 tracking-wider focus-ring rounded-sm nav-link-underline">
           <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-stone-700 dark:text-stone-200 group-hover:text-[--color-gold-dark] transition-colors duration-300">
            <path d="M12.5 3H8.5C5.46243 3 3 5.46243 3 8.5V15.5C3 18.5376 5.46243 21 8.5 21H11.5C14.2614 21 16.5 18.7614 16.5 16V15.5C16.5 13.0147 14.4853 11 12 11H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8.5 12H12C14.7614 12 17 9.76142 17 7V6.5C17 4.01472 14.9853 2 12.5 2H8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="hidden sm:inline-block group-hover:text-[--color-gold-dark] transition-colors">Biani Silver</span>
        </NavLink>
        <div className="flex items-center space-x-2 md:space-x-6">
          <NavLink to="/" className={getLinkClass} style={({ isActive }) => isActive ? activeLinkStyle : {}}>{t('header.home')}</NavLink>
          <NavLink to="/products" className={getLinkClass} style={({ isActive }) => isActive ? activeLinkStyle : {}}>{t('header.shop')}</NavLink>
          <NavLink to="/gift-finder" title={t('header.giftFinder')} className={getLinkClass} style={({ isActive }) => isActive ? activeLinkStyle : {}}>
            <Gift size={20} className="md:hidden" />
            <span className="hidden md:inline">{t('header.giftFinder')}</span>
          </NavLink>
           <NavLink to="/dream-piece" title={t('header.dreamPiece')} className={getLinkClass} style={({ isActive }) => isActive ? activeLinkStyle : {}}>
            <Wand2 size={20} className="md:hidden" />
            <span className="hidden md:inline">{t('header.dreamPiece')}</span>
          </NavLink>
          <NavLink to="/visual-search" title={t('header.visualSearch')} className={getLinkClass} style={({ isActive }) => isActive ? activeLinkStyle : {}}>
            <Search size={20} className="md:hidden" />
            <span className="hidden md:inline">{t('header.visualSearch')}</span>
          </NavLink>
          <NavLink to="/wishlist" title={t('header.wishlist')} className={getLinkClass} style={({ isActive }) => isActive ? activeLinkStyle : {}}>
            <Heart size={20} className="md:hidden" />
            <span className="hidden md:inline">{t('header.wishlist')}</span>
          </NavLink>
          <NavLink to="/admin" title={t('header.admin')} className={getLinkClass} style={({ isActive }) => isActive ? activeLinkStyle : {}}>
            {context?.isAuthenticated ? <Shield size={20} className="md:hidden" /> : <Lock size={20} className="md:hidden" />}
             <span className="hidden md:inline">{t('header.admin')}</span>
          </NavLink>
          <div className="w-px h-6 bg-stone-300 dark:bg-stone-700"></div>
          <ThemeSwitcher />
          <CurrencySwitcher />
          <LanguageSwitcher />
        </div>
      </nav>
    </header>
  );
};

const Footer: React.FC = () => {
  const { t } = useI18n();
  return (
    <footer className="bg-stone-100 dark:bg-stone-800/50 border-t border-stone-200 dark:border-stone-800 mt-24">
      <div className="container mx-auto px-6 py-10 text-center text-stone-600 dark:text-stone-400">
        <p className="font-serif text-3xl mb-3 text-[--color-gold-dark]">{t('footer.brand')}</p>
        <p className="max-w-md mx-auto">{t('footer.tagline')}</p>
        <div className="flex justify-center space-x-6 my-6">
          <a href="#" aria-label="Instagram" className="text-stone-500 dark:text-stone-400 hover:text-[--color-gold-dark] transition-transform duration-300 hover:scale-125 focus-ring rounded-md"><Instagram/></a>
          <a href="#" aria-label="Twitter" className="text-stone-500 dark:text-stone-400 hover:text-[--color-gold-dark] transition-transform duration-300 hover:scale-125 focus-ring rounded-md"><Twitter/></a>
          <a href="#" aria-label="Facebook" className="text-stone-500 dark:text-stone-400 hover:text-[--color-gold-dark] transition-transform duration-300 hover:scale-125 focus-ring rounded-md"><Facebook/></a>
        </div>
         <div className="text-sm my-6">
            <NavLink to="/gallery" className="text-stone-600 dark:text-stone-300 hover:text-[--color-gold-dark] transition-colors nav-link-underline">
              {t('header.gallery')}
            </NavLink>
        </div>
        <p className="text-sm mt-4">{t('footer.copyright', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
};

export default App;
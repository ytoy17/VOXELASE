
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Product, Cart, UserRole, AppState, CartItem, Language } from '../types';

interface LoginPayload {
  email: string;
  role: UserRole;
  fullName?: string;
  dateOfBirth?: string;
  city: string;
  lat?: number;
  lng?: number;
}

interface StoreContextType extends AppState {
  login: (payload: LoginPayload) => void;
  logout: () => void;
  addProduct: (p: Omit<Product, 'id' | 'sellerId' | 'views' | 'purchaseCount' | 'createdAt' | 'city'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  setCity: (city: string | null) => void;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  addToCart: (productId: string, price: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  detectCity: (lat: number, lng: number) => string;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEY = 'nova_market_data_v4';

export const MOROCCAN_CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Fes',
  'Tangier',
  'Agadir',
  'Meknes',
  'Oujda',
  'Kenitra',
  'Tetouan',
  'Safi',
  'El Jadida',
  'Nador',
  'Settat',
  'Laayoune',
  'Dakhla',
  'Khenifra'
];

export const CATEGORIES = [
  'All',
  'Phones & Tablets',
  'Clothing',
  'Shoes',
  'Electronics',
  'Home & Kitchen',
  'Beauty',
  'Sports',
  'Toys & Games',
  'Automotive'
];

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  [Language.ENGLISH]: {
    explore: 'EXPLORE',
    vendorHub: 'Vendor Hub',
    cart: 'Your Cart',
    login: 'Log In',
    signup: 'Sign Up',
    welcome: 'Welcome Back',
    createAccount: 'Create Account',
    joinMarket: 'Join the Moroccan marketplace today',
    continueShopping: 'Log in to continue your shopping journey',
    fullName: 'Full Name',
    dob: 'Date of Birth',
    emailAddress: 'Email Address',
    iamA: 'I am a...',
    shopper: 'Shopper',
    vendor: 'Vendor',
    notRobot: "I'm not a robot",
    detectLocation: 'Detect My City',
    locationRequired: 'Location permission is required to find local sellers.',
    search: 'Ask Gemini to find something...',
    categories: 'Categories',
    inventory: 'My Inventory',
    city: 'City',
    reset: 'Reset all filters',
    noResults: 'No results found in your city.',
    sellerWelcome: 'Welcome back, vendor',
    totalViews: 'Total Views',
    itemsSold: 'Items Sold',
    addProduct: 'Add Product',
    inStock: 'In Stock',
    subtotal: 'Subtotal',
    total: 'Total',
    checkout: 'Checkout with NovaPay',
    orderConfirmed: 'Order Confirmed!',
    selectCity: 'Select Your City'
  },
  [Language.FRENCH]: {
    explore: 'EXPLORER',
    vendorHub: 'Centre Vendeur',
    cart: 'Votre Panier',
    login: 'Connexion',
    signup: "S'inscrire",
    welcome: 'Bon retour',
    createAccount: 'Créer un compte',
    joinMarket: 'Rejoignez le marché marocain',
    continueShopping: 'Connectez-vous pour continuer',
    fullName: 'Nom Complet',
    dob: 'Date de Naissance',
    emailAddress: 'Adresse Email',
    iamA: 'Je suis un...',
    shopper: 'Acheteur',
    vendor: 'Vendeur',
    notRobot: "Je ne suis pas un robot",
    detectLocation: 'Détecter ma ville',
    locationRequired: 'La localisation est requise.',
    search: 'Demander à Gemini...',
    categories: 'Catégories',
    inventory: 'Mon Inventaire',
    city: 'Ville',
    reset: 'Réinitialiser',
    noResults: 'Aucun résultat dans votre ville.',
    sellerWelcome: 'Bienvenue, vendeur',
    totalViews: 'Vues Totales',
    itemsSold: 'Articles Vendus',
    addProduct: 'Ajouter',
    inStock: 'En Stock',
    subtotal: 'Sous-total',
    total: 'Total',
    checkout: 'Payer avec NovaPay',
    orderConfirmed: 'Commande confirmée !',
    selectCity: 'Choisir votre ville'
  },
  [Language.ARABIC]: {
    explore: 'استكشف',
    vendorHub: 'مركز البائع',
    cart: 'سلتي',
    login: 'تسجيل الدخول',
    signup: 'إنشاء حساب',
    welcome: 'مرحباً بعودتك',
    createAccount: 'إنشاء حساب جديد',
    joinMarket: 'انضم إلى السوق المغربي اليوم',
    continueShopping: 'سجل دخولك لمتابعة التسوق',
    fullName: 'الاسم الكامل',
    dob: 'تاريخ الميلاد',
    emailAddress: 'البريد الإلكتروني',
    iamA: 'أنا...',
    shopper: 'متسوق',
    vendor: 'بائع',
    notRobot: "أنا لست روبوت",
    detectLocation: 'تحديد مدينتي',
    locationRequired: 'يجب السماح بالوصول للموقع.',
    search: 'اسأل جيميناي...',
    categories: 'الفئات',
    inventory: 'مخزوني',
    city: 'المدينة',
    reset: 'إعادة ضبط',
    noResults: 'لم يتم العثور على نتائج في مدينتك.',
    sellerWelcome: 'مرحباً بك، أيها البائع',
    totalViews: 'إجمالي المشاهدات',
    itemsSold: 'المواد المباعة',
    addProduct: 'إضافة منتج',
    inStock: 'متوفر',
    subtotal: 'المجموع الفرعي',
    total: 'الإجمالي',
    checkout: 'الدفع بواسطة NovaPay',
    orderConfirmed: 'تم تأكيد الطلب!',
    selectCity: 'اختر مدينتك'
  }
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    return {
      currentUser: null,
      products: [],
      cart: null,
      selectedCity: null,
      language: Language.ENGLISH,
      isInitialLoad: true
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, isInitialLoad: false }));
  }, [state]);

  useEffect(() => {
    const isRtl = state.language === Language.ARABIC;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = state.language;
  }, [state.language]);

  const detectCity = useCallback((lat: number, lng: number): string => {
    // Simple mock logic for Geocoder based on Morocco coordinates
    if (lat > 33.5 && lat < 34.1) return 'Casablanca';
    if (lat > 33.9 && lat < 34.3) return 'Rabat';
    if (lat > 31.5 && lat < 31.8) return 'Marrakech';
    if (lat > 35.6 && lat < 36.0) return 'Tangier';
    if (lat > 30.3 && lat < 30.6) return 'Agadir';
    if (lat > 33.8 && lat < 34.2 && lng < -4.8) return 'Fes';
    return MOROCCAN_CITIES[Math.floor(Math.random() * MOROCCAN_CITIES.length)];
  }, []);

  const login = useCallback((payload: LoginPayload) => {
    const user: User = {
      uid: Math.random().toString(36).substring(7),
      email: payload.email,
      role: payload.role,
      fullName: payload.fullName,
      dateOfBirth: payload.dateOfBirth,
      city: payload.city,
      lat: payload.lat,
      lng: payload.lng,
      createdAt: Date.now()
    };
    setState(prev => ({ 
      ...prev, 
      currentUser: user,
      selectedCity: user.city,
      cart: user.role === UserRole.BUYER ? { buyerId: user.uid, items: [], updatedAt: Date.now() } : null 
    }));
  }, []);

  const logout = useCallback(() => {
    setState(prev => ({ ...prev, currentUser: null, cart: null, selectedCity: null }));
  }, []);

  const addProduct = useCallback((p: Omit<Product, 'id' | 'sellerId' | 'views' | 'purchaseCount' | 'createdAt' | 'city'>) => {
    if (!state.currentUser || state.currentUser.role !== UserRole.SELLER) return;

    const newProduct: Product = {
      ...p,
      id: Math.random().toString(36).substring(7),
      sellerId: state.currentUser.uid,
      city: state.currentUser.city,
      views: 0,
      purchaseCount: 0,
      createdAt: Date.now()
    };

    setState(prev => ({ ...prev, products: [...prev.products, newProduct] }));
  }, [state.currentUser]);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setState(prev => ({
      ...prev,
      products: prev.products.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      products: prev.products.filter(p => p.id !== id)
    }));
  }, []);

  const setCity = useCallback((city: string | null) => {
    setState(prev => ({ ...prev, selectedCity: city }));
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setState(prev => ({ ...prev, language: lang }));
  }, []);

  const t = useCallback((key: string) => {
    return TRANSLATIONS[state.language]?.[key] || key;
  }, [state.language]);

  const addToCart = useCallback((productId: string, price: number) => {
    if (!state.cart) return;
    setState(prev => {
      const existing = prev.cart?.items.find(i => i.productId === productId);
      let newItems: CartItem[];
      if (existing) {
        newItems = prev.cart!.items.map(i => i.productId === productId ? { ...i, qty: i.qty + 1 } : i);
      } else {
        newItems = [...prev.cart!.items, { productId, qty: 1, priceAtAdd: price }];
      }
      return {
        ...prev,
        cart: { ...prev.cart!, items: newItems, updatedAt: Date.now() }
      };
    });
  }, [state.cart]);

  const removeFromCart = useCallback((productId: string) => {
    if (!state.cart) return;
    setState(prev => ({
      ...prev,
      cart: {
        ...prev.cart!,
        items: prev.cart!.items.filter(i => i.productId !== productId),
        updatedAt: Date.now()
      }
    }));
  }, [state.cart]);

  const clearCart = useCallback(() => {
    if (!state.cart) return;
    setState(prev => ({
      ...prev,
      cart: { ...prev.cart!, items: [], updatedAt: Date.now() }
    }));
  }, [state.cart]);

  return (
    <StoreContext.Provider value={{ 
      ...state, 
      login, 
      logout, 
      addProduct, 
      updateProduct, 
      deleteProduct, 
      setCity,
      setLanguage,
      t,
      addToCart, 
      removeFromCart, 
      clearCart,
      detectCity
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};

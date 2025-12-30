
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, MOROCCAN_CITIES, CATEGORIES } from '../context/StoreContext';
import { geminiService } from '../services/gemini';
import { Product } from '../types';

const BuyerHome: React.FC = () => {
  const { products, cart, logout, selectedCity, setCity, t, currentUser } = useStore();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isSearching, setIsSearching] = useState(false);
  const [filteredProductIds, setFilteredProductIds] = useState<string[]>([]);
  const [showCityPicker, setShowCityPicker] = useState(false);

  const cartCount = useMemo(() => cart?.items.reduce((acc, curr) => acc + curr.qty, 0) || 0, [cart]);

  // City filtering: Show products from user's city first, or filter based on manual city picker
  const productsFilteredPool = useMemo(() => {
    let pool = products;
    if (selectedCity) {
      pool = pool.filter(p => p.city === selectedCity);
    }
    if (selectedCategory && selectedCategory !== 'All') {
      pool = pool.filter(p => p.category === selectedCategory);
    }
    return pool;
  }, [products, selectedCity, selectedCategory]);

  useEffect(() => {
    const handler = setTimeout(async () => {
      if (!searchQuery.trim()) {
        setFilteredProductIds(productsFilteredPool.map(p => p.id));
        return;
      }
      setIsSearching(true);
      const results = await geminiService.semanticSearch(searchQuery, productsFilteredPool);
      setFilteredProductIds(results);
      setIsSearching(false);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery, productsFilteredPool]);

  const displayedProducts = productsFilteredPool.filter(p => filteredProductIds.includes(p.id));

  return (
    <div className="flex-1 flex flex-col h-full bg-white relative">
      <div className="pt-4 bg-white sticky top-0 z-20 shadow-sm border-b border-gray-50">
        <div className="px-6 pb-2">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">{t('explore')}</h1>
            <div className="flex gap-4">
              <button onClick={() => navigate('/cart')} className="relative p-2 text-gray-700 bg-gray-100 rounded-xl">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{cartCount}</span>}
              </button>
              <button onClick={logout} className="p-2 text-gray-700 bg-gray-100 rounded-xl">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>

          {/* Map Preview Section */}
          <div className="w-full h-32 mb-4 rounded-2xl overflow-hidden relative border border-gray-100 group">
            <iframe 
              title="City Map"
              width="100%" 
              height="100%" 
              frameBorder="0" 
              style={{ border: 0 }}
              src={`https://www.google.com/maps/embed/v1/view?key=${process.env.API_KEY || ''}&center=${currentUser?.lat || 33.5731},${currentUser?.lng || -7.5898}&zoom=11&maptype=roadmap`}
              allowFullScreen
            ></iframe>
            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors pointer-events-none"></div>
            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black uppercase text-gray-900 tracking-tighter">{currentUser?.city || 'Detecting...'}</span>
            </div>
            <button 
              onClick={() => setShowCityPicker(true)}
              className="absolute bottom-2 right-2 bg-indigo-600 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              {t('selectCity')}
            </button>
          </div>

          <div className="relative mb-4">
            <input
              type="text"
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium placeholder-gray-400"
              placeholder={t('search')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              {isSearching ? <div className="animate-spin h-4 w-4 border-2 border-indigo-500 border-t-transparent rounded-full"></div> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
            </div>
          </div>
        </div>

        <div className="flex overflow-x-auto px-6 pb-4 gap-3 no-scrollbar scroll-smooth">
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${selectedCategory === category ? 'bg-gray-900 text-white border-gray-900 shadow-md' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 custom-scrollbar">
        {displayedProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 font-medium">{t('noResults')}</p>
            <button onClick={() => { setCity(currentUser?.city || null); setSelectedCategory('All'); setSearchQuery(''); }} className="mt-4 text-indigo-600 font-bold text-sm hover:underline">{t('reset')}</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 pb-20">
            {displayedProducts.map(product => (
              <div key={product.id} onClick={() => navigate(`/product/${product.id}`)} className="bg-white group cursor-pointer">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-50 mb-3 relative border border-gray-100">
                  <img src={product.imageUrls?.[0]} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-2 left-2 bg-white/80 backdrop-blur px-2 py-0.5 rounded-lg border border-white/40 shadow-sm flex items-center gap-1">
                    <span className="text-[8px] font-black text-gray-900 uppercase tracking-tighter">{product.city}</span>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-indigo-600/95 backdrop-blur px-2 py-1 rounded-lg">
                    <p className="text-xs font-black text-white">${product.price}</p>
                  </div>
                </div>
                <h3 className="text-sm font-bold text-gray-900 truncate px-1">{product.title}</h3>
                <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider px-1">{product.category}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCityPicker && (
        <div className="absolute inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end">
          <div className="w-full bg-white rounded-t-[32px] p-8 animate-slide-up max-h-[80%] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-gray-900">{t('selectCity')}</h2>
              <button onClick={() => setShowCityPicker(false)} className="p-2 text-gray-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-2 gap-3 pb-8">
              {MOROCCAN_CITIES.map(city => (
                <button
                  key={city}
                  onClick={() => { setCity(city); setShowCityPicker(false); }}
                  className={`px-4 py-3 rounded-2xl text-sm font-bold transition-all border ${selectedCity === city ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-gray-50 text-gray-600 border-gray-100'}`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuyerHome;

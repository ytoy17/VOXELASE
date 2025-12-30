
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { geminiService, playPCM } from '../services/gemini';

const ProductDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, addToCart, updateProduct, t } = useStore();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<any>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const product = products.find(p => p.id === id);

  useEffect(() => {
    if (product) {
      updateProduct(product.id, { views: product.views + 1 });
    }
  }, []);

  if (!product) return null;

  const handleVoiceExplain = async () => {
    if (isPlaying) {
      currentAudio?.stop();
      setIsPlaying(false);
      return;
    }
    
    setIsPlaying(true);
    const audioBuffer = await geminiService.generateProductAudio(product);
    if (audioBuffer) {
      const source = await playPCM(audioBuffer);
      setCurrentAudio(source);
      source.onended = () => setIsPlaying(false);
    } else {
      setIsPlaying(false);
    }
  };

  const handleAddToCart = () => {
    addToCart(product.id, product.price);
    navigate('/');
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-y-auto custom-scrollbar">
      <div className="relative">
        <button 
          onClick={() => navigate('/')} 
          className="absolute top-12 left-6 z-10 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center text-gray-900 shadow-lg"
        >
          <svg className="w-6 h-6 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        
        <div className="w-full aspect-square bg-gray-100">
           <img src={product.imageUrls?.[activeImageIndex] || 'https://via.placeholder.com/600'} alt={product.title} className="w-full h-full object-cover transition-all duration-300" />
        </div>

        <div className="flex gap-2 p-4 overflow-x-auto custom-scrollbar bg-white">
          {(product.imageUrls || []).map((url, idx) => (
            <button 
              key={idx} 
              onClick={() => setActiveImageIndex(idx)}
              className={`w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                activeImageIndex === idx ? 'border-indigo-600 scale-110 shadow-md' : 'border-transparent opacity-60'
              }`}
            >
              <img src={url} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 bg-white -mt-4 rounded-t-[32px] p-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">{product.title}</h1>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 font-medium">{product.category}</span>
              <span className="text-gray-200">|</span>
              <div className="flex items-center gap-1 text-indigo-600 font-bold text-xs uppercase">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zM7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 2.88-2.88 7.19-5 9.88C9.92 16.21 7 11.85 7 9z"/>
                </svg>
                {product.city}
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-indigo-600">${product.price}</p>
            <p className="text-xs text-gray-400 mt-1 uppercase font-bold tracking-widest">{product.stockQty} {t('inStock')}</p>
          </div>
        </div>

        <div className="mb-8">
           <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest">{t('aboutProduct')}</h2>
              <button 
                onClick={handleVoiceExplain}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  isPlaying ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'
                }`}
              >
                {isPlaying ? (
                   <>
                     <div className="flex gap-1">
                        <span className="w-1 h-3 bg-red-400 animate-pulse"></span>
                        <span className="w-1 h-3 bg-red-400 animate-pulse delay-75"></span>
                        <span className="w-1 h-3 bg-red-400 animate-pulse delay-150"></span>
                     </div>
                     {t('stopAI')}
                   </>
                ) : (
                  <>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" /></svg>
                    {t('explainAI')}
                  </>
                )}
              </button>
           </div>
           <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-wrap">{product.description}</p>
        </div>

        <div className="flex gap-4 sticky bottom-8 pt-4 pb-2 bg-white">
          <button className="p-4 bg-gray-100 rounded-2xl text-gray-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <button 
            onClick={handleAddToCart}
            className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-gray-800 shadow-2xl transition-all"
          >
            {t('addToCart')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

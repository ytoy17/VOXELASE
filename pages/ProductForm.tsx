
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, MOROCCAN_CITIES, CATEGORIES } from '../context/StoreContext';
import { geminiService } from '../services/gemini';

const ProductForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addProduct, updateProduct, products, t } = useStore();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    price: 0,
    description: '',
    category: CATEGORIES[1],
    city: MOROCCAN_CITIES[1],
    stockQty: 0,
    imageUrls: [] as string[]
  });

  useEffect(() => {
    if (id) {
      const p = products.find(x => x.id === id);
      if (p) {
        setFormData({
          title: p.title,
          price: p.price,
          description: p.description,
          category: p.category,
          city: p.city || MOROCCAN_CITIES[1],
          stockQty: p.stockQty,
          imageUrls: p.imageUrls || []
        });
      }
    }
  }, [id, products]);

  const addRandomImage = () => {
    const newImg = `https://picsum.photos/seed/${Math.random().toString(36).substring(7)}/600/600`;
    setFormData(prev => ({ ...prev, imageUrls: [...prev.imageUrls, newImg] }));
    setError(null);
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index)
    }));
  };

  const populateMinImages = () => {
    const currentCount = formData.imageUrls.length;
    const needed = Math.max(0, 10 - currentCount);
    const newImages = Array.from({ length: needed }).map(() => 
      `https://picsum.photos/seed/${Math.random().toString(36).substring(7)}/600/600`
    );
    setFormData(prev => ({ ...prev, imageUrls: [...prev.imageUrls, ...newImages] }));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.imageUrls.length < 10) {
      setError(`Please add at least 10 images (Current: ${formData.imageUrls.length})`);
      return;
    }

    if (id) {
      updateProduct(id, formData);
    } else {
      addProduct(formData);
    }
    navigate('/');
  };

  const handleImproveAI = async () => {
    if (!formData.title || !formData.description) return;
    setLoading(true);
    const improved = await geminiService.improveDescription(formData.title, formData.description);
    setFormData(prev => ({ ...prev, description: improved }));
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-y-auto custom-scrollbar">
      <div className="px-6 pt-12 pb-6 border-b border-gray-100 flex items-center gap-4">
        <button onClick={() => navigate('/')} className="p-2 -ml-2 text-gray-500">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="text-2xl font-extrabold text-gray-900">{id ? t('editProduct') : t('addProduct')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div>
          <div className="flex justify-between items-end mb-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700">{t('productImages')}</label>
              <p className="text-xs text-gray-400">{t('minPhotos')}</p>
            </div>
            <button 
              type="button" 
              onClick={populateMinImages}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              {t('autoGenerate')}
            </button>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            {formData.imageUrls.map((url, idx) => (
              <div key={idx} className="aspect-square relative rounded-xl overflow-hidden group border border-gray-100 shadow-sm">
                <img src={url} alt={`Product ${idx}`} className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 bg-black/60 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                {idx === 0 && (
                  <span className="absolute bottom-1 left-1 bg-indigo-600 text-[8px] text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter">Cover</span>
                )}
              </div>
            ))}
            <button 
              type="button"
              onClick={addRandomImage}
              className="aspect-square border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-indigo-300 hover:text-indigo-400 transition-all bg-gray-50"
            >
              <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-[10px] font-bold">{t('addPhoto')}</span>
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-red-500 font-bold">{error}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">{t('productTitle')}</label>
          <input
            required
            className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.title}
            onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Wireless Headphones"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('price')}</label>
            <input
              type="number"
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500"
              value={formData.price}
              onChange={e => setFormData(p => ({ ...p, price: parseFloat(e.target.value) }))}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('stockQty')}</label>
            <input
              type="number"
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500"
              value={formData.stockQty}
              onChange={e => setFormData(p => ({ ...p, stockQty: parseInt(e.target.value) }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('category')}</label>
            <select
              className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white"
              value={formData.category}
              onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
            >
              {CATEGORIES.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('cityLabel')}</label>
            <select
              className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white"
              value={formData.city}
              onChange={e => setFormData(p => ({ ...p, city: e.target.value }))}
            >
              {MOROCCAN_CITIES.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-gray-700">{t('description')}</label>
            <button
              type="button"
              disabled={loading}
              onClick={handleImproveAI}
              className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 flex items-center gap-1 transition-all disabled:opacity-50"
            >
              {loading ? t('thinking') : (
                <>
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                  </svg>
                  {t('improveAI')}
                </>
              )}
            </button>
          </div>
          <textarea
            required
            rows={5}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.description}
            onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
            placeholder="Tell your buyers why they should buy this..."
          />
        </div>

        <button
          type="submit"
          className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-gray-800 shadow-xl transition-all mb-12"
        >
          {id ? t('saveChanges') : t('postListing')}
        </button>
      </form>
    </div>
  );
};

export default ProductForm;

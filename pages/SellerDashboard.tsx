
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const SellerDashboard: React.FC = () => {
  const { products, currentUser, logout, deleteProduct, t } = useStore();
  const navigate = useNavigate();

  const myProducts = products.filter(p => p.sellerId === currentUser?.uid);
  const totalViews = myProducts.reduce((acc, curr) => acc + curr.views, 0);
  const totalSales = myProducts.reduce((acc, curr) => acc + curr.purchaseCount, 0);

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50">
      <div className="bg-white px-6 pt-12 pb-6 border-b border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">{t('vendorHub')}</h1>
            <p className="text-sm text-gray-500">{t('sellerWelcome')}, {currentUser?.email}</p>
          </div>
          <button onClick={logout} className="p-2 text-gray-400 hover:text-red-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
            <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider mb-1">{t('totalViews')}</p>
            <p className="text-2xl font-bold text-indigo-900">{totalViews}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
            <p className="text-xs text-green-600 font-bold uppercase tracking-wider mb-1">{t('itemsSold')}</p>
            <p className="text-2xl font-bold text-green-900">{totalSales}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 custom-scrollbar">
        <h2 className="text-lg font-bold text-gray-900">{t('inventory')}</h2>
        {myProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-200">
            <p className="text-gray-400">{t('noProducts')}</p>
          </div>
        ) : (
          myProducts.map(product => (
            <div key={product.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-center">
              <img src={product.imageUrls?.[0] || 'https://via.placeholder.com/150'} alt={product.title} className="w-20 h-20 rounded-xl object-cover bg-gray-50" />
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">{product.title}</h3>
                <p className="text-sm text-gray-500">${product.price} • {product.stockQty} {t('inStock')}</p>
                <div className="flex gap-4 mt-2">
                  <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-medium">{product.views} views</span>
                  <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-medium">{product.purchaseCount} sales</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => navigate(`/edit-product/${product.id}`)}
                  className="p-2 text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
                <button 
                  onClick={() => deleteProduct(product.id)}
                  className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
        <div className="h-24"></div>
      </div>

      <button 
        onClick={() => navigate('/add-product')}
        className="fixed bottom-8 right-8 w-16 h-16 bg-gray-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-20"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
};

export default SellerDashboard;

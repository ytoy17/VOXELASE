
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const CartView: React.FC = () => {
  const { cart, products, removeFromCart, clearCart, updateProduct, t } = useStore();
  const navigate = useNavigate();
  const [checkedOut, setCheckedOut] = useState(false);

  const cartItems = cart?.items.map(item => ({
    ...item,
    details: products.find(p => p.id === item.productId)
  })).filter(item => item.details) || [];

  const subtotal = cartItems.reduce((acc, curr) => acc + (curr.priceAtAdd * curr.qty), 0);
  const shipping = 5.99;
  const total = subtotal > 0 ? subtotal + shipping : 0;

  const handleCheckout = () => {
    cartItems.forEach(item => {
      if (item.details) {
        updateProduct(item.productId, {
          stockQty: item.details.stockQty - item.qty,
          purchaseCount: item.details.purchaseCount + item.qty
        });
      }
    });
    setCheckedOut(true);
    setTimeout(() => {
      clearCart();
      navigate('/');
    }, 2000);
  };

  if (checkedOut) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('orderConfirmed')}</h2>
        <p className="text-gray-500 text-center">{t('orderProcessing')}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      <div className="px-6 pt-12 pb-6 bg-white border-b border-gray-100 flex items-center gap-4 sticky top-0 z-10">
        <button onClick={() => navigate('/')} className="p-2 -ml-2 text-gray-500">
          <svg className="w-6 h-6 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="text-2xl font-extrabold text-gray-900">{t('cart')}</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 custom-scrollbar">
        {cartItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-200">
            <p className="text-gray-400">{t('emptyCart')}</p>
          </div>
        ) : (
          cartItems.map(item => (
            <div key={item.productId} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-center">
              <img src={item.details?.imageUrls?.[0] || 'https://via.placeholder.com/150'} alt={item.details?.title} className="w-20 h-20 rounded-xl object-cover" />
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">{item.details?.title}</h3>
                <p className="text-sm text-gray-400">Qty: {item.qty}</p>
                <p className="text-indigo-600 font-bold mt-1">${item.priceAtAdd}</p>
              </div>
              <button 
                onClick={() => removeFromCart(item.productId)}
                className="p-2 text-gray-400 hover:text-red-500"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="bg-white p-8 rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] border-t border-gray-100">
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-gray-500">
              <span>{t('subtotal')}</span>
              <span className="font-bold text-gray-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>{t('shipping')}</span>
              <span className="font-bold text-gray-900">${shipping.toFixed(2)}</span>
            </div>
            <div className="h-px bg-gray-100 my-2"></div>
            <div className="flex justify-between text-xl font-black">
              <span>{t('total')}</span>
              <span className="text-indigo-600">${total.toFixed(2)}</span>
            </div>
          </div>
          <button 
            onClick={handleCheckout}
            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-gray-800 shadow-2xl transition-all"
          >
            {t('checkout')}
          </button>
        </div>
      )}
    </div>
  );
};

export default CartView;

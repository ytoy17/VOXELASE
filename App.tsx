
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { UserRole, Language } from './types';
import Login from './pages/Login';
import SellerDashboard from './pages/SellerDashboard';
import ProductForm from './pages/ProductForm';
import BuyerHome from './pages/BuyerHome';
import ProductDetails from './pages/ProductDetails';
import CartView from './pages/CartView';

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useStore();
  const options = [
    { code: Language.ENGLISH, label: 'EN', flag: '🇬🇧' },
    { code: Language.FRENCH, label: 'FR', flag: '🇫🇷' },
    { code: Language.ARABIC, label: 'AR', flag: '🇲🇦' },
  ];

  return (
    <div className="flex justify-center items-center gap-2 py-2 px-4 bg-white/80 backdrop-blur-md sticky top-0 z-[60] border-b border-gray-100 shadow-sm">
      {options.map((opt) => (
        <button
          key={opt.code}
          onClick={() => setLanguage(opt.code)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all border ${
            language === opt.code
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-105'
              : 'bg-gray-50 text-gray-400 border-gray-200 hover:bg-gray-100'
          }`}
        >
          <span>{opt.flag}</span>
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  );
};

const AppContent: React.FC = () => {
  const { currentUser } = useStore();

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto shadow-xl border-x border-gray-100 overflow-hidden relative flex flex-col">
      <LanguageSwitcher />
      {!currentUser ? (
        <Login />
      ) : (
        <Routes>
          {currentUser.role === UserRole.SELLER ? (
            <>
              <Route path="/" element={<SellerDashboard />} />
              <Route path="/add-product" element={<ProductForm />} />
              <Route path="/edit-product/:id" element={<ProductForm />} />
              <Route path="*" element={<Navigate to="/" />} />
            </>
          ) : (
            <>
              <Route path="/" element={<BuyerHome />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/cart" element={<CartView />} />
              <Route path="*" element={<Navigate to="/" />} />
            </>
          )}
        </Routes>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <StoreProvider>
      <HashRouter>
        <AppContent />
      </HashRouter>
    </StoreProvider>
  );
};

export default App;

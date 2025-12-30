
import React, { useState } from 'react';
import { useStore, MOROCCAN_CITIES } from '../context/StoreContext';
import { UserRole } from '../types';

const Login: React.FC = () => {
  const { login, t, detectCity } = useStore();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [selectedCity, setSelectedCity] = useState(MOROCCAN_CITIES[0]);
  const [locationCoords, setLocationCoords] = useState<{lat?: number, lng?: number}>({});
  const [role, setRole] = useState<UserRole>(UserRole.BUYER);
  const [captchaSolved, setCaptchaSolved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  const handleDetectLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const city = detectCity(latitude, longitude);
        setSelectedCity(city);
        setLocationCoords({ lat: latitude, lng: longitude });
        setLocating(false);
      },
      (err) => {
        alert(t('locationRequired'));
        setLocating(false);
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    if (isSignUp && (!fullName || !dob || !captchaSolved)) {
      alert("Please fill all fields and solve the captcha.");
      return;
    }
    
    setLoading(true);
    setTimeout(() => {
      login({ 
        email, 
        role, 
        fullName: isSignUp ? fullName : undefined, 
        dateOfBirth: isSignUp ? dob : undefined,
        city: selectedCity,
        lat: locationCoords.lat,
        lng: locationCoords.lng
      });
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-6 overflow-y-auto">
      <div className="w-full max-w-sm bg-white rounded-[40px] shadow-2xl overflow-hidden border border-gray-100 flex flex-col mt-12 mb-12">
        <div className="p-8 pb-4">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-indigo-600 rounded-3xl rotate-12 flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg className="w-8 h-8 text-white -rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
          </div>
          
          <h1 className="text-3xl font-black text-gray-900 text-center tracking-tight mb-2">
            {isSignUp ? t('createAccount') : t('welcome')}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{t('fullName')}</label>
                  <input
                    type="text"
                    required
                    className="w-full px-5 py-3.5 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-gray-700"
                    placeholder="Ahmed El Amrani"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{t('dob')}</label>
                  <input
                    type="date"
                    required
                    className="w-full px-5 py-3.5 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-gray-700"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{t('city')}</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="flex-1 px-5 py-3.5 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-500 appearance-none font-medium text-gray-700"
                    >
                      {MOROCCAN_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      disabled={locating}
                      className="px-4 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-100 transition-all"
                    >
                      {locating ? '...' : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{t('emailAddress')}</label>
              <input
                type="email"
                required
                className="w-full px-5 py-3.5 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-gray-700"
                placeholder="email@market.ma"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{t('iamA')}</label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setRole(UserRole.BUYER)}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                    role === UserRole.BUYER ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'
                  }`}
                >
                  {t('shopper')}
                </button>
                <button
                  type="button"
                  onClick={() => setRole(UserRole.SELLER)}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                    role === UserRole.SELLER ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'
                  }`}
                >
                  {t('vendor')}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div 
                onClick={() => setCaptchaSolved(!captchaSolved)}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  captchaSolved ? 'border-green-500 bg-green-50' : 'border-gray-100 bg-gray-50'
                }`}
              >
                <div className={`w-6 h-6 rounded flex items-center justify-center border-2 ${
                  captchaSolved ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'
                }`}>
                  {captchaSolved && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>}
                </div>
                <span className={`text-sm font-bold ${captchaSolved ? 'text-green-700' : 'text-gray-500'}`}>
                  {t('notRobot')}
                </span>
                <div className="ml-auto">
                  <img src="https://www.gstatic.com/recaptcha/api2/logo_48.png" alt="reCAPTCHA" className="w-6 h-6 opacity-40" />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-lg hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 active:scale-95 disabled:opacity-50 mt-4"
            >
              {isSignUp ? t('signup') : t('login')}
            </button>
          </form>

          <div className="bg-gray-50 p-6 text-center border-t border-gray-100 mt-6 rounded-b-[40px]">
            <p className="text-sm text-gray-500 font-medium">
              {isSignUp ? t('alreadyHaveAccount') : t('dontHaveAccount')}{' '}
              <button onClick={() => setIsSignUp(!isSignUp)} className="text-indigo-600 font-black hover:underline">
                {isSignUp ? t('login') : t('signup')}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

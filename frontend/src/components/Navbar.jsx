import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun, Languages, User as UserIcon, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isDark, setIsDark] = useState(false);
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) setIsDark(true);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle('dark');
    document.body.classList.toggle('dark');
    setIsDark(!isDark);
  };

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'am' : 'en';
    i18n.changeLanguage(nextLang);
  };

  return (
    <nav className="fixed w-full z-50 glass top-0 transition-all duration-300 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center">
            <Link to="/" className="text-3xl font-extrabold text-primary tracking-tight font-sans">
              Eventify<span className="text-purple-600">.</span>
            </Link>
          </div>
          <div className="hidden md:flex space-x-8 items-center font-medium">
            <Link to="/" className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors">{t('nav.home')}</Link>
            <Link to="/organizers" className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors">Organizers</Link>
            
            {user && (
              <Link to="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors">{t('nav.dashboard')}</Link>
            )}

            {user?.role === 'admin' && (
              <Link to="/admin" className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors">Admin</Link>
            )}
            
            <div className="flex items-center space-x-3 border-l border-gray-200 dark:border-gray-700 pl-8 ml-4">
              <button onClick={toggleLanguage} className="flex items-center space-x-1.5 p-2 rounded-xl bg-gray-100/50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 transition cursor-pointer border border-transparent hover:border-primary/30">
                <Languages className="h-4 w-4" />
                <span className="text-sm font-bold uppercase">{i18n.language}</span>
              </button>

              <button onClick={toggleDarkMode} className="p-2.5 rounded-xl bg-gray-100/50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 transition cursor-pointer border border-transparent hover:border-primary/30">
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            </div>

            {user ? (
               <div className="flex items-center space-x-4 ml-4">
                  <Link to="/profile" className="flex items-center space-x-2 text-gray-600 dark:text-gray-300 hover:text-primary transition-colors">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                       {user.name[0]}
                    </div>
                  </Link>
                  <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                    <LogOut className="h-5 w-5" />
                  </button>
               </div>
            ) : (
              <Link to="/login" className="px-6 py-2.5 rounded-full bg-primary text-white hover:bg-primary-focus transition-all shadow-lg hover:shadow-primary/50 cursor-pointer hover:-translate-y-0.5 ml-2">
                {t('nav.signin')}
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

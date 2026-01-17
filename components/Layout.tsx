
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
// Added UserCircle to the imports
import { Menu, X, LogOut, LogIn, Hospital, ChevronRight, UserCircle } from 'lucide-react';
import { NAVIGATION_ITEMS } from '../constants';
import { useStore } from '../store';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, logout, isLoggedIn } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 transition-all duration-300 flex flex-col fixed h-full z-40 border-r border-slate-800 shadow-xl`}
      >
        <div className="p-4 flex items-center justify-between">
          <div className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${isSidebarOpen ? 'w-full' : 'w-0'}`}>
            <div className="bg-teal-500 p-2 rounded-lg text-white">
              <Hospital size={24} />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg whitespace-nowrap">Prime Hospital</h1>
              <p className="text-teal-400 text-[10px] uppercase font-bold tracking-widest whitespace-nowrap">Indoor Store</p>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-3 mt-4 space-y-1 overflow-y-auto">
          {NAVIGATION_ITEMS.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all group relative ${
                  isActive 
                  ? 'bg-teal-600 text-white shadow-lg shadow-teal-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                <span className={`transition-opacity duration-300 whitespace-nowrap font-medium ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}>
                  {item.label}
                </span>
                {isActive && isSidebarOpen && (
                  <div className="ml-auto">
                    <ChevronRight size={14} className="text-teal-200" />
                  </div>
                )}
                {!isSidebarOpen && (
                   <div className="absolute left-16 bg-slate-800 text-white px-2 py-1 rounded text-xs invisible group-hover:visible z-50 whitespace-nowrap shadow-xl border border-slate-700">
                    {item.label}
                   </div>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          {isLoggedIn ? (
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all overflow-hidden"
            >
              <LogOut size={20} className="flex-shrink-0" />
              {isSidebarOpen && <span className="font-medium">Logout</span>}
            </button>
          ) : (
            <button 
              onClick={() => navigate('/signin')}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-teal-400 hover:bg-teal-500/10 transition-all overflow-hidden"
            >
              <LogIn size={20} className="flex-shrink-0" />
              {isSidebarOpen && <span className="font-medium">Login</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <header className="sticky top-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 z-30 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {NAVIGATION_ITEMS.find(i => location.pathname === i.path)?.label || 'Page'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-900">{user?.name || 'Guest User'}</p>
              <p className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">{user?.role || 'Visitor'}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-400 overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <UserCircle size={24} />
              )}
            </div>
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
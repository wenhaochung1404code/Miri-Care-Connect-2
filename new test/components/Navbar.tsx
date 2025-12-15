import React from 'react';
import { User } from '../types';
import { LogOut, Heart, User as UserIcon } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onNavigate: (page: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onNavigate }) => {
  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-gray-200/60 sticky top-0 z-40 transition-all duration-300">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer group" 
          onClick={() => onNavigate('home')}
        >
          <div className="bg-gradient-to-tr from-primary-600 to-primary-500 p-1.5 rounded-lg shadow-sm group-hover:shadow-primary-500/30 transition-all">
            <Heart className="w-5 h-5 text-white fill-current" />
          </div>
          <span className="font-bold text-xl text-gray-900 tracking-tight">Miri<span className="text-primary-600">Care</span></span>
        </div>

        {user ? (
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate('profile')}
              className="hidden sm:flex items-center gap-2 bg-gray-50/80 hover:bg-gray-100 px-3 py-1.5 rounded-full border border-gray-100 transition-colors"
            >
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-xs">
                {user.points}
              </div>
              <span className="text-sm font-medium text-gray-700 max-w-[100px] truncate">{user.name}</span>
            </button>
            <button 
              onClick={onLogout}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => onNavigate('auth')} 
            className="text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 px-4 py-2 rounded-lg transition-colors"
          >
            Login / Join
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
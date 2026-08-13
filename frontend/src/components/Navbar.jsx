// components/Navbar.jsx
import React from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-slate-900 text-white flex items-center justify-between px-6 py-3 shadow-md">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-6 h-6 text-emerald-400" />
        <span className="font-bold tracking-wide">Military Asset Management</span>
      </div>
      {user && (
        <div className="flex items-center gap-4 text-sm">
          <div className="text-right">
            <div className="font-semibold">{user.username}</div>
            <div className="text-slate-400 text-xs">{user.role.replace('_', ' ')}</div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;

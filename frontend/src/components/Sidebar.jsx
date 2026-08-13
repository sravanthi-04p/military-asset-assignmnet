// components/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, ArrowLeftRight, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const linkClasses = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium ${
    isActive ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`;

export const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  // RBAC-driven navigation: Logistics Officers only see Purchases/Transfers,
  // Base Commanders and Admins see everything.
  const canSeeAssignments = user.role === 'ADMIN' || user.role === 'BASE_COMMANDER';

  return (
    <aside className="bg-slate-900 text-white w-56 min-h-[calc(100vh-56px)] p-3 space-y-1">
      <NavLink to="/dashboard" className={linkClasses}>
        <LayoutDashboard className="w-4 h-4" /> Dashboard
      </NavLink>
      <NavLink to="/purchases" className={linkClasses}>
        <ShoppingCart className="w-4 h-4" /> Purchases
      </NavLink>
      <NavLink to="/transfers" className={linkClasses}>
        <ArrowLeftRight className="w-4 h-4" /> Transfers
      </NavLink>
      {canSeeAssignments && (
        <NavLink to="/assignments" className={linkClasses}>
          <ClipboardList className="w-4 h-4" /> Assignments
        </NavLink>
      )}
    </aside>
  );
};

export default Sidebar;

// components/StatCard.jsx
import React from 'react';

const BORDER_COLORS = {
  blue: 'border-blue-600',
  emerald: 'border-emerald-600',
  amber: 'border-amber-600',
  rose: 'border-rose-600'
};

export const StatCard = ({ label, value, color = 'blue', onClick, subtitle }) => {
  const clickable = typeof onClick === 'function';
  return (
    <div
      onClick={onClick}
      className={`bg-white p-6 rounded-lg shadow-md border-l-4 ${BORDER_COLORS[color] || BORDER_COLORS.blue} ${
        clickable ? 'cursor-pointer hover:bg-slate-50 transition' : ''
      }`}
    >
      <h3 className="text-slate-500 text-sm font-semibold">{label}</h3>
      <p className="text-2xl font-bold mt-1">{value}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );
};

export default StatCard;

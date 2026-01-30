
import React from 'react';
import { UserRole, NavItem } from '../types';
import { NAV_ITEMS } from '../constants';

interface SidebarProps {
  currentRole: UserRole;
  activeId: string;
  onNavigate: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentRole, activeId, onNavigate }) => {
  const filteredNav = NAV_ITEMS.filter((item) => item.roles.includes(currentRole));

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-full sticky top-0">
      <div className="flex-1 py-6 px-4 space-y-1">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2">
          Main Navigation
        </div>
        {filteredNav.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeId === item.id
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className={activeId === item.id ? 'text-blue-600' : 'text-slate-400'}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      
      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center space-x-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500">
            {currentRole === UserRole.ADMIN ? 'AD' : 'AS'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">
              {currentRole === UserRole.ADMIN ? 'System Administrator' : 'Care Assistant'}
            </p>
            <p className="text-xs text-slate-500 truncate">Role: {currentRole}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

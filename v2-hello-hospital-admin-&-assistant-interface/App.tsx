
import React, { useState, useEffect } from 'react';
import { UserRole } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ResourceView from './components/ResourceView';
import { useResources } from './hooks/useResources';
import { NAV_ITEMS, RESOURCE_SCHEMAS } from './constants';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.ADMIN);
  const [activeTab, setActiveTab] = useState<string>('clinics');
  
  // Centralize resource state in the App component
  const resources = useResources();

  // Ensure active tab is valid for the current role
  useEffect(() => {
    const validNavItems = NAV_ITEMS.filter(item => item.roles.includes(role));
    const isTabValid = validNavItems.some(item => item.id === activeTab);
    
    if (!isTabValid) {
      setActiveTab(validNavItems[0].id);
    }
  }, [role, activeTab]);

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
  };

  const handleNavigate = (id: string) => {
    setActiveTab(id);
  };

  const currentSchema = RESOURCE_SCHEMAS[activeTab];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar 
        currentRole={role} 
        activeId={activeTab} 
        onNavigate={handleNavigate} 
      />

      <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
        <Header 
          currentRole={role} 
          onRoleChange={handleRoleChange} 
        />
        
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            {currentSchema ? (
              <ResourceView 
                schema={currentSchema} 
                onNavigate={handleNavigate}
                resources={resources}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 flex-col space-y-4">
                <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>Select a navigation item to view details.</p>
              </div>
            )}
          </div>
        </main>
        
        <footer className="h-10 bg-white border-t border-slate-200 px-8 flex items-center justify-between text-xs text-slate-400">
          <div>System Environment: <span className="text-slate-600 font-medium">Production Shell</span></div>
          <div className="flex items-center space-x-4">
            <span className="flex items-center">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
              API Connected
            </span>
            <span>v1.0.5-Healthcare-Alpha</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;

'use client';
import React from 'react';
import { 
  Activity, 
  Zap, 
  MessageSquare, 
  Mail, 
  Calendar, 
  ShieldCheck, 
  Settings, 
  Bot 
} from 'lucide-react';
import { useAiraStore } from '@aira/core';

export const Sidebar = () => {
  const { activeTab, setActiveTab } = useAiraStore();
  
  const navItems = [
    { id: 'dashboard', icon: Activity, label: 'Dash' },
    { id: 'autopilot', icon: Zap, label: 'Rules' },
    { id: 'whatsapp', icon: MessageSquare, label: 'WhatsApp' },
    { id: 'email', icon: Mail, label: 'Mail' },
    { id: 'calendar', icon: Calendar, label: 'Schedule' },
  ];

  return (
    <aside className="w-20 border-r border-white/5 bg-black h-screen flex flex-col items-center py-10 fixed left-0 top-0 z-50">
      <div className="mb-14 group cursor-pointer relative">
        <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center aira-pulse">
          <Bot className="text-white" size={32} />
        </div>
      </div>
      
      <nav className="flex-1 flex flex-col gap-6">
        {navItems.map((item) => (
          <button 
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-14 h-14 flex items-center justify-center rounded-2xl transition-all relative group ${
              activeTab === item.id 
                ? 'bg-purple-600/10 text-purple-400 border border-purple-500/20 shadow-[inset_0_0_15px_rgba(168,85,247,0.1)]' 
                : 'text-neutral-700 hover:text-neutral-300 hover:bg-white/5'
            }`}
          >
            <item.icon size={24} />
            {activeTab === item.id && <div className="absolute left-[-2px] top-1/2 -translate-y-1/2 w-1 h-8 bg-purple-500 rounded-full" />}
          </button>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-6">
        <button onClick={() => setActiveTab('security')} className={`w-14 h-14 flex items-center justify-center rounded-2xl ${activeTab === 'security' ? 'text-purple-400' : 'text-neutral-700'}`}>
          <ShieldCheck size={24} />
        </button>
        <button onClick={() => setActiveTab('settings')} className={`w-14 h-14 flex items-center justify-center rounded-2xl ${activeTab === 'settings' ? 'text-purple-400' : 'text-neutral-700'}`}>
          <Settings size={24} />
        </button>
      </div>
    </aside>
  );
};
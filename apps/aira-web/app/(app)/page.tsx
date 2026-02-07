'use client';
import React, { useState, useRef } from 'react';
import { useAiraStore, Rule } from '@aira/core';
import { 
  Search, 
  Plus, 
  MessageSquare, 
  Mail, 
  Calendar, 
  HardDrive,
  LayoutGrid,
  Home,
  ChevronRight,
  Inbox,
  Zap,
  Loader2,
  ToggleRight,
  ToggleLeft,
  Activity
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GoogleGenAI, Type } from "@google/genai";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- AI Service ---
const parseRuleWithAI = async (prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Analyze this automation request: "${prompt}". 
    Create a functional JSON rule with: name (catchy), trigger (condition), action (result), and category (one of: whatsapp, email, calendar, general, slack, notion).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          trigger: { type: Type.STRING },
          action: { type: Type.STRING },
          category: { type: Type.STRING, enum: ['whatsapp', 'email', 'calendar', 'general', 'slack', 'notion'] }
        },
        required: ["name", "trigger", "action", "category"]
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export default function App() {
  const { mainNav, setMainNav } = useAiraStore();

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center pt-20 pb-40 px-6 selection:bg-neutral-800">
      <div className="w-full max-w-xl">
        {mainNav === 'home' ? <HomeView /> : <WorkspaceView />}
      </div>

      {/* Floating Bottom Nav */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-[#121212]/90 backdrop-blur-xl border border-white/5 p-1.5 rounded-[24px] flex gap-1 shadow-2xl z-50">
        <button 
          onClick={() => setMainNav('home')}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-[20px] transition-all font-bold text-sm",
            mainNav === 'home' ? "bg-[#C4C0B3] text-black shadow-lg" : "text-neutral-500 hover:text-white"
          )}
        >
          <Home size={18} />
          <span>Home</span>
        </button>
        <button 
          onClick={() => setMainNav('workspace')}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-[20px] transition-all font-bold text-sm",
            mainNav === 'workspace' ? "bg-[#C4C0B3] text-black shadow-lg" : "text-neutral-500 hover:text-white"
          )}
        >
          <LayoutGrid size={18} />
          <span>Workspace</span>
        </button>
      </div>
    </div>
  );
}

function HomeView() {
  const [activeTab, setActiveTab] = useState<'tasks' | 'suggestions'>('tasks');
  const { rules } = useAiraStore();

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-start mb-8">
        <div>
          <div className="text-neutral-500 text-sm font-medium mb-1">Good evening</div>
          <h1 className="text-4xl font-black tracking-tight">there</h1>
        </div>
        <div className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center text-xs font-bold text-neutral-400">T</div>
      </div>

      <div className="relative mb-12">
        <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-neutral-500">
          <Search size={18} />
        </div>
        <input 
          placeholder="Search tasks, rules..."
          className="w-full bg-[#121212] border-none rounded-2xl py-4 pl-14 pr-6 text-sm outline-none focus:ring-1 focus:ring-white/10 transition-all placeholder:text-neutral-600"
        />
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold">Pending Tasks</h2>
        <span className="text-neutral-600 text-[10px] font-bold uppercase tracking-widest">0 workflows</span>
      </div>

      <div className="flex gap-2 mb-12">
        <button 
          onClick={() => setActiveTab('tasks')}
          className={cn("px-5 py-2 rounded-full text-xs font-bold transition-all", activeTab === 'tasks' ? "bg-[#C4C0B3] text-black" : "text-neutral-500 hover:text-white")}
        >
          Tasks
        </button>
        <button 
          onClick={() => setActiveTab('suggestions')}
          className={cn("px-5 py-2 rounded-full text-xs font-bold transition-all", activeTab === 'suggestions' ? "bg-[#C4C0B3] text-black" : "text-neutral-500 hover:text-white")}
        >
          Suggestions
        </button>
      </div>

      {/* Task List Placeholder */}
      <div className="flex flex-col items-center justify-center py-12 mb-12 border-b border-white/5 opacity-40">
        <div className="w-16 h-16 bg-[#121212] rounded-2xl flex items-center justify-center mb-4 border border-white/5">
          <Inbox size={28} />
        </div>
        <div className="text-sm font-bold mb-1">All caught up!</div>
        <div className="text-xs text-neutral-500">No workflows pending review</div>
      </div>

      {/* Active Rules Section for Dashboard */}
      {rules.length > 0 && (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-700 delay-150">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold flex items-center gap-3">
              <Activity size={20} className="text-[#C4C0B3]" /> Active OS Pulse
            </h2>
            <span className="text-neutral-600 text-[10px] font-black uppercase tracking-widest">{rules.length} Rules Active</span>
          </div>
          <div className="space-y-4">
            {rules.slice(0, 3).map(rule => (
              <div key={rule.id} className="p-5 bg-[#121212] rounded-[24px] border border-white/5 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center text-neutral-500">
                    <Zap size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-sm">{rule.name}</div>
                    <div className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">{rule.category} listener</div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-neutral-800 group-hover:text-white transition-colors" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function WorkspaceView() {
  const { workspaceTab, setWorkspaceTab, rules, addRule } = useAiraStore();
  const [isProvisioning, setIsProvisioning] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCreateClick = () => {
    setIsProvisioning(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-neutral-500 text-sm mb-8">Manage your workspace</div>

      <div className="bg-[#121212] p-1 rounded-[20px] flex gap-1 mb-12">
        <button 
          onClick={() => setWorkspaceTab('rules')}
          className={cn("flex-1 py-3 rounded-[16px] text-xs font-bold transition-all", workspaceTab === 'rules' ? "bg-[#C4C0B3] text-black shadow-sm" : "text-neutral-500")}
        >
          Rules
        </button>
        <button 
          onClick={() => setWorkspaceTab('connectors')}
          className={cn("flex-1 py-3 rounded-[16px] text-xs font-bold transition-all", workspaceTab === 'connectors' ? "bg-[#C4C0B3] text-black shadow-sm" : "text-neutral-500")}
        >
          Connectors
        </button>
      </div>

      {workspaceTab === 'rules' ? (
        <div className="space-y-6">
          {isProvisioning && (
            <ProvisionBar 
              onClose={() => setIsProvisioning(false)} 
              inputRef={inputRef}
            />
          )}

          {rules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 bg-[#121212] rounded-2xl flex items-center justify-center mb-6 border border-white/5 text-neutral-600">
                <LayoutGrid size={28} />
              </div>
              <h3 className="text-lg font-bold mb-2">No rules yet</h3>
              <p className="text-sm text-neutral-500 mb-8">Create your first automation rule to get started</p>
              {!isProvisioning && (
                <button 
                  onClick={handleCreateClick}
                  className="bg-[#C4C0B3] text-black px-8 py-3.5 rounded-[20px] font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:scale-[1.02] transition-transform shadow-xl"
                >
                  <Plus size={18} />
                  Create Rule
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-black text-neutral-600 uppercase tracking-widest">Active Automation Logic</span>
                {!isProvisioning && (
                   <button 
                    onClick={handleCreateClick}
                    className="p-2 bg-white/5 rounded-lg text-neutral-400 hover:text-white transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                )}
              </div>
              {rules.map(rule => (
                <RuleCard key={rule.id} rule={rule} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 relative">
          <div className="absolute left-6 top-8 bottom-8 w-px bg-white/5" />
          <div className="text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] mb-6">Integrations</div>
          
          <ConnectorItem icon={<MessageSquare size={18} />} name="WhatsApp" />
          <ConnectorItem icon={<Mail size={18} />} name="Email" />
          <ConnectorItem icon={<Calendar size={18} />} name="Google Calendar" />
          <ConnectorItem icon={<HardDrive size={18} />} name="Google Drive" />
        </div>
      )}
    </div>
  );
}

function ProvisionBar({ onClose, inputRef }: { onClose: () => void, inputRef: React.RefObject<HTMLInputElement> }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { addRule } = useAiraStore();

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    try {
      const result = await parseRuleWithAI(input);
      addRule({
        id: Math.random().toString(36).substr(2, 9),
        name: result.name,
        trigger: result.trigger,
        action: result.action,
        isActive: true,
        category: result.category,
        lastRun: 'Never'
      });
      setInput('');
      onClose();
    } catch (err) {
      console.error("Failed to provision rule:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-in slide-in-from-top-2 duration-300">
      <form onSubmit={handleProvision} className="relative group">
        <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-neutral-600 group-focus-within:text-white transition-colors">
          {loading ? <Loader2 size={20} className="animate-spin" /> : <Zap size={20} />}
        </div>
        <input 
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          placeholder="Provision Aira... (e.g. 'Summarize family group at 9am')"
          className="w-full bg-white/[0.04] border border-white/5 rounded-2xl py-5 pl-14 pr-24 text-sm outline-none focus:ring-1 focus:ring-white/10 transition-all placeholder:text-neutral-700 font-medium"
          disabled={loading}
        />
        <button 
          type="submit"
          disabled={loading || !input.trim()}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#C4C0B3] text-black px-4 py-2 rounded-xl font-bold text-[11px] uppercase transition-all hover:brightness-110 disabled:opacity-50"
        >
          {loading ? 'Analyzing' : 'Provision'}
        </button>
      </form>
      <div className="mt-2 text-[10px] text-neutral-600 font-bold px-2 flex justify-between">
        <span>Press ESC to cancel</span>
        <span>AI v3.0 Native</span>
      </div>
    </div>
  );
}

function RuleCard({ rule }: { rule: Rule }) {
  const { toggleRule } = useAiraStore();
  
  return (
    <div className={cn(
      "p-5 bg-[#121212] rounded-[24px] border border-white/5 transition-all group relative overflow-hidden",
      !rule.isActive && "opacity-50 grayscale-[0.5]"
    )}>
      <div className="flex items-center gap-5 relative z-10">
        <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center text-neutral-400 group-hover:text-white transition-colors">
          <Zap size={20} />
        </div>
        <div className="flex-1">
          <div className="font-bold text-sm text-white group-hover:text-neutral-200 transition-colors">{rule.name}</div>
          <div className="text-[11px] text-neutral-500 font-medium mt-0.5 line-clamp-1">{rule.trigger}</div>
        </div>
        <button 
          onClick={() => toggleRule(rule.id)}
          className="p-2 transition-transform active:scale-95"
        >
          {rule.isActive ? <ToggleRight className="text-[#C4C0B3]" size={32} /> : <ToggleLeft className="text-neutral-700" size={32} />}
        </button>
      </div>
    </div>
  );
}

function ConnectorItem({ icon, name }: { icon: React.ReactNode, name: string }) {
  return (
    <div className="flex items-center gap-6 p-5 bg-[#121212] rounded-[24px] border border-white/5 hover:bg-[#181818] transition-all cursor-pointer group relative z-10">
      <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center text-neutral-400 group-hover:text-white transition-colors">
        {icon}
      </div>
      <div className="flex-1">
        <div className="font-bold text-sm">{name}</div>
        <div className="text-[11px] text-neutral-500 font-medium">Tap to connect</div>
      </div>
      <ChevronRight size={16} className="text-neutral-700 group-hover:text-neutral-400 transition-colors" />
    </div>
  );
}
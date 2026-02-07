import { create } from 'zustand';
import { Rule } from '../schemas/rule-schema';

interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
}

interface AiraStore {
  mainNav: 'home' | 'workspace';
  setMainNav: (nav: 'home' | 'workspace') => void;
  workspaceTab: 'rules' | 'connectors';
  setWorkspaceTab: (tab: 'rules' | 'connectors') => void;
  
  rules: Rule[];
  logs: LogEntry[];
  addRule: (rule: Rule) => void;
  toggleRule: (id: string) => void;
}

export const useAiraStore = create<AiraStore>((set) => ({
  mainNav: 'home',
  setMainNav: (nav) => set({ mainNav: nav }),
  workspaceTab: 'rules',
  setWorkspaceTab: (tab) => set({ workspaceTab: tab }),
  
  // Empty rules initially as per screenshot
  rules: [],
  logs: [
    { id: '1', timestamp: '12:45 PM', message: 'Aira initialized.', type: 'info' }
  ],
  addRule: (rule) => set((state) => ({ rules: [rule, ...state.rules] })),
  toggleRule: (id) => set((state) => ({
    rules: state.rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r)
  }))
}));
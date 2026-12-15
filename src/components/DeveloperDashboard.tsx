import React, { useState } from 'react';
import { 
  Terminal, 
  Database, 
  KeyRound, 
  Users, 
  ShieldCheck, 
  Briefcase, 
  ShoppingBag, 
  Code, 
  RefreshCw, 
  Download, 
  Upload, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  Play, 
  Lock, 
  Eye, 
  EyeOff, 
  FileJson, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { User, Order, Product, AppRole, OrderStatus } from '../types';

interface DeveloperDashboardProps {
  accounts: User[];
  orders: Order[];
  products: Product[];
  onSwitchToView: (role: AppRole) => void;
  onImpersonateAccount: (user: User) => void;
  onUpdateAccount: (id: string, updates: Partial<User>) => void;
  onDeleteAccount: (id: string) => void;
  onResetFactoryData: () => Promise<void>;
  onSeedDemoOrders: () => Promise<void>;
}

export const DeveloperDashboard: React.FC<DeveloperDashboardProps> = ({
  accounts,
  orders,
  products,
  onSwitchToView,
  onImpersonateAccount,
  onUpdateAccount,
  onDeleteAccount,
  onResetFactoryData,
  onSeedDemoOrders
}) => {
  const [activeTab, setActiveTab] = useState<'accounts' | 'inspector' | 'supabase' | 'tools'>('accounts');
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [selectedStorageKey, setSelectedStorageKey] = useState<string>('nitin_fresh_products_v1');
  const [isCopied, setIsCopied] = useState(false);

  const togglePassword = (id: string) => {
    setRevealedPasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getStorageContent = (key: string): string => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.stringify(JSON.parse(data), null, 2) : 'No data stored for this key.';
    } catch (e: any) {
      return `Error reading storage: ${e.message}`;
    }
  };

  const handleCopyStorage = () => {
    const content = getStorageContent(selectedStorageKey);
    navigator.clipboard.writeText(content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleExportBackup = () => {
    const backupData: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('nitin_fresh')) {
        try {
          backupData[key] = JSON.parse(localStorage.getItem(key) || 'null');
        } catch {
          backupData[key] = localStorage.getItem(key);
        }
      }
    }
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nitin-fresh-database-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20 font-sans selection:bg-purple-900 selection:text-purple-200">
      {/* Developer Top Nav */}
      <div className="bg-slate-900/90 border-b border-purple-500/20 backdrop-blur-md sticky top-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 sm:py-0 sm:h-18 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-md shadow-purple-600/30">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-mono font-black text-base sm:text-lg tracking-tight text-white flex items-center gap-2">
                    <span>Developer Console</span>
                    <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2.5 py-0.5 rounded-full font-mono">
                      LOGGED IN: VEER
                    </span>
                  </h1>
                </div>
                <p className="text-[11px] text-slate-400">
                  Developer SuperAdmin View • Architecture, Accounts, Database Inspection & System Tools
                </p>
              </div>
            </div>

            {/* 4-View Quick Switcher Ribbon */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-slate-400 font-mono hidden lg:inline">
                Jump to View:
              </span>
              <button
                onClick={() => onSwitchToView('customer')}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-600/40 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                title="Customer Storefront"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                <span>1. Customer</span>
              </button>
              <button
                onClick={() => onSwitchToView('admin')}
                className="px-2.5 py-1.5 rounded-xl bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 border border-indigo-600/40 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                title="Store Admin"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>2. Admin</span>
              </button>
              <button
                onClick={() => onSwitchToView('business')}
                className="px-2.5 py-1.5 rounded-xl bg-blue-900/60 hover:bg-blue-800 text-blue-200 border border-blue-600/40 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                title="Business Portal"
              >
                <Briefcase className="w-3.5 h-3.5 text-blue-400" />
                <span>3. Business</span>
              </button>
              <button
                onClick={() => onSwitchToView('developer')}
                className="px-2.5 py-1.5 rounded-xl bg-purple-600 text-white border border-purple-400 text-xs font-bold flex items-center gap-1 shadow-md shadow-purple-600/30 cursor-default"
                title="Active Developer Console"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>4. Dev (Active)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Top 4 System Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xs">
            <span className="text-[10px] text-purple-400 font-mono font-bold block uppercase tracking-wider">
              Total Accounts (All Roles)
            </span>
            <p className="text-2xl font-black text-white mt-1 font-mono">
              {accounts.length}
            </p>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              1 Dev • 1 Biz • {accounts.filter(a => a.role === 'admin').length} Admin • {accounts.filter(a => a.role === 'customer').length} Customer
            </span>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xs">
            <span className="text-[10px] text-emerald-400 font-mono font-bold block uppercase tracking-wider">
              Produce Catalog Size
            </span>
            <p className="text-2xl font-black text-white mt-1 font-mono">
              {products.length} Items
            </p>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              In-browser indexed state
            </span>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xs">
            <span className="text-[10px] text-blue-400 font-mono font-bold block uppercase tracking-wider">
              Database Orders Log
            </span>
            <p className="text-2xl font-black text-white mt-1 font-mono">
              {orders.length} Records
            </p>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              Multi-month mock orders loaded
            </span>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xs">
            <span className="text-[10px] text-amber-400 font-mono font-bold block uppercase tracking-wider">
              Supabase Status
            </span>
            <p className="text-lg font-black text-amber-300 mt-1 font-mono">
              Service Layer Ready
            </p>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              Client adapter configured
            </span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'accounts'
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Master Accounts & Impersonation ({accounts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('inspector')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'inspector'
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileJson className="w-4 h-4" />
            <span>LocalStorage Database Inspector</span>
          </button>

          <button
            onClick={() => setActiveTab('tools')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'tools'
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Developer Test Scripts & Utilities</span>
          </button>
        </div>

        {/* TAB 1: MASTER ACCOUNTS & IMPERSONATION */}
        {activeTab === 'accounts' && (
          <div className="space-y-4">
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <span>Omni-Account Access Matrix</span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                    ALL 4 VIEWS ACCESSIBLE
                  </span>
                </h3>
                <p className="text-slate-400 mt-0.5">
                  The developer has full omni-access to inspect, impersonate, and update credentials for every account in the system.
                </p>
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-mono">
                    <tr>
                      <th className="p-3.5">Account & User ID</th>
                      <th className="p-3.5">System Role</th>
                      <th className="p-3.5">Password</th>
                      <th className="p-3.5">Permissions</th>
                      <th className="p-3.5 text-right">Dev Impersonation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {accounts.map((user) => {
                      const isRevealed = revealedPasswords[user.id];
                      const roleBadgeStyles: Record<string, string> = {
                        customer: 'bg-emerald-950 text-emerald-300 border-emerald-800',
                        admin: 'bg-indigo-950 text-indigo-300 border-indigo-800',
                        business: 'bg-blue-950 text-blue-300 border-blue-800',
                        developer: 'bg-purple-950 text-purple-300 border-purple-800'
                      };

                      return (
                        <tr key={user.id} className="hover:bg-slate-800/40 transition">
                          <td className="p-3.5 font-sans">
                            <p className="font-bold text-white text-sm">{user.name}</p>
                            <p className="text-[11px] text-purple-300 font-mono">{user.email}</p>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">ID: {user.id}</p>
                          </td>

                          <td className="p-3.5">
                            <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${roleBadgeStyles[user.role]}`}>
                              {user.role}
                            </span>
                          </td>

                          <td className="p-3.5">
                            <span className="bg-slate-950 px-2.5 py-1 rounded border border-slate-800 text-slate-400 font-mono text-[11px] inline-flex items-center gap-1">
                              <Lock className="w-3 h-3 text-slate-500" />
                              <span>•••••••• (Protected)</span>
                            </span>
                          </td>

                          <td className="p-3.5 text-slate-400 text-[10px]">
                            {user.permissions ? user.permissions.slice(0, 2).join(', ') : 'standard'}
                            {user.permissions && user.permissions.length > 2 && ' ...'}
                          </td>

                          <td className="p-3.5 text-right font-sans">
                            <button
                              onClick={() => onImpersonateAccount(user)}
                              className="px-3 py-1.5 rounded-xl bg-purple-600/90 hover:bg-purple-600 text-white text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <span>Impersonate / Log In</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LOCALSTORAGE DATABASE INSPECTOR */}
        {activeTab === 'inspector' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span className="text-slate-400 font-mono">Store Key:</span>
                {[
                  { key: 'nitin_fresh_products_v1', label: 'Products' },
                  { key: 'nitin_fresh_orders_v2', label: 'Orders' },
                  { key: 'nitin_fresh_accounts_v2', label: 'Accounts' },
                  { key: 'nitin_fresh_notifications_v1', label: 'Notifications' },
                  { key: 'nitin_fresh_wishlist_v1', label: 'Wishlist' }
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setSelectedStorageKey(item.key)}
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold transition cursor-pointer ${
                      selectedStorageKey === item.key
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyStorage}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-mono font-bold transition cursor-pointer"
                >
                  {isCopied ? '✓ Copied' : 'Copy JSON'}
                </button>
                <button
                  onClick={handleExportBackup}
                  className="px-3 py-1.5 bg-purple-700 hover:bg-purple-600 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export DB (.json)</span>
                </button>
              </div>
            </div>

            {/* JSON Code Viewer */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto max-h-[500px] text-emerald-400">
              <pre className="whitespace-pre">
                {getStorageContent(selectedStorageKey)}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 3: DEVELOPER TEST UTILITIES */}
        {activeTab === 'tools' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
              <h4 className="font-extrabold text-white text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Simulation: Seed 5 Test Orders</span>
              </h4>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Instantly generates 5 test orders in various stages (Placed, Packing, Out for Delivery, Delivered) to stress-test real-time tracking, rider assignments, and customer notifications.
              </p>
              <button
                onClick={onSeedDemoOrders}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold cursor-pointer"
              >
                Execute: Seed 5 Orders
              </button>
            </div>

            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
              <h4 className="font-extrabold text-rose-400 text-sm flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-rose-400" />
                <span>Reset System Data</span>
              </h4>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Restores the produce catalog, accounts matrix, sample order history, and addresses back to factory defaults.
              </p>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to restore factory default catalog and orders?')) {
                    onResetFactoryData();
                  }
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer"
              >
                Reset All to Factory Defaults
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

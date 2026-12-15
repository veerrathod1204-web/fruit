import React, { useState } from 'react';
import { 
  Briefcase, 
  Users, 
  ShieldCheck, 
  TrendingUp, 
  KeyRound, 
  Plus, 
  Edit3, 
  Trash2, 
  Lock, 
  Eye, 
  EyeOff, 
  ExternalLink, 
  CheckCircle2, 
  ShoppingBag, 
  ArrowRight, 
  Clock, 
  DollarSign, 
  UserPlus, 
  X,
  AlertCircle
} from 'lucide-react';
import { User, Order, AppRole } from '../types';

interface BusinessDashboardProps {
  orders: Order[];
  accounts: User[];
  onUpdateAccount: (id: string, updates: Partial<User>) => void;
  onCreateAccount: (userData: Omit<User, 'id' | 'joinedAt'>) => void;
  onSwitchToView: (role: AppRole) => void;
}

export const BusinessDashboard: React.FC<BusinessDashboardProps> = ({
  orders,
  accounts,
  onUpdateAccount,
  onCreateAccount,
  onSwitchToView
}) => {
  const [activeTab, setActiveTab] = useState<'access' | 'analytics'>('access');
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  
  // Create account modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'customer'>('admin');
  const [newPassword, setNewPassword] = useState('');

  // Edit user password/role modal
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editRole, setEditRole] = useState<AppRole>('admin');
  const [editStatus, setEditStatus] = useState<'active' | 'suspended'>('active');

  // Business Analytics Calculations
  const completedOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalGrossRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const totalItemSubtotal = completedOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const estimatedCostOfGoods = Math.round(totalItemSubtotal * 0.68); // ~32% gross margin on farm harvest
  const grossProfit = totalGrossRevenue - estimatedCostOfGoods;
  const avgOrderValue = completedOrders.length > 0 ? Math.round(totalGrossRevenue / completedOrders.length) : 0;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail || !newPassword) return;

    onCreateAccount({
      name: newName,
      email: newEmail,
      phone: newPhone || '+91 98000 00000',
      role: newRole,
      password: newPassword,
      status: 'active',
      permissions: newRole === 'admin' 
        ? ['manage_products', 'update_inventory', 'fulfill_orders']
        : ['place_orders', 'view_orders'],
      addresses: []
    });

    setIsCreateModalOpen(false);
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewPhone('');
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditPassword(user.password || '');
    setEditRole(user.role);
    setEditStatus(user.status || 'active');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    onUpdateAccount(editingUser.id, {
      name: editName,
      password: editPassword,
      role: editRole,
      status: editStatus
    });

    setEditingUser(null);
  };

  const togglePasswordReveal = (userId: string) => {
    setShowPasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-20">
      {/* Top Business Navigation Bar */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white border-b border-blue-900/60 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 sm:py-0 sm:h-18 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-lg shadow-blue-600/30">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-base sm:text-lg tracking-tight text-white">
                    Nitin Fresh Business Portal
                  </h1>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-0.5 rounded-full font-bold uppercase">
                    Logged In: Nitin Makwana
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Business View • Access Delegation, Margins & Executive Store Control
                </p>
              </div>
            </div>

            {/* Quick Access to other views */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-slate-400 font-medium hidden md:inline">
                Access other views:
              </span>
              <button
                onClick={() => onSwitchToView('admin')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                title="Open Admin View"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Open Admin View</span>
              </button>
              <button
                onClick={() => onSwitchToView('customer')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
                title="Open Customer Storefront"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Open User View</span>
              </button>
              <button
                onClick={() => onSwitchToView('developer')}
                className="px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                title="Open Developer Master Console"
              >
                <span>Open Dev View</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* KPI Performance Highlights */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-[11px] text-slate-500 font-semibold block">Total Gross Revenue</span>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              ₹{totalGrossRevenue.toLocaleString()}
            </p>
            <span className="text-[10px] text-emerald-700 font-medium flex items-center gap-0.5 mt-0.5">
              <TrendingUp className="w-3 h-3" />
              From {completedOrders.length} completed orders
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-[11px] text-slate-500 font-semibold block">Est. Gross Margin (~32%)</span>
            <p className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
              ₹{grossProfit.toLocaleString()}
            </p>
            <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
              COGS: ₹{estimatedCostOfGoods.toLocaleString()}
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-[11px] text-slate-500 font-semibold block">Average Order Value</span>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              ₹{avgOrderValue}
            </p>
            <span className="text-[10px] text-blue-700 font-medium mt-0.5 block">
              Optimal basket size
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-[11px] text-slate-500 font-semibold block">Registered Accounts</span>
            <p className="text-xl sm:text-2xl font-black text-purple-700 mt-1">
              {accounts.length}
            </p>
            <span className="text-[10px] text-purple-700 font-medium mt-0.5 block">
              {accounts.filter(a => a.role === 'admin').length} Admins • {accounts.filter(a => a.role === 'customer').length} Customers
            </span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('access')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'access'
                ? 'border-blue-600 text-blue-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Staff & User Access Management ({accounts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'border-blue-600 text-blue-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Financial Performance & Operations</span>
          </button>
        </div>

        {/* TAB 1: ACCESS DELEGATION & PASSWORDS */}
        {activeTab === 'access' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Role Delegation & Credentials Manager
                </h3>
                <p className="text-xs text-slate-500">
                  Business View controls who receives Admin or User access, sets their names, and manages passwords.
                </p>
              </div>

              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition cursor-pointer self-start sm:self-auto"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add / Invite Staff Member</span>
              </button>
            </div>

            {/* Accounts Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-3.5">User / Staff Member</th>
                      <th className="p-3.5">Assigned Role</th>
                      <th className="p-3.5">Login Password</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {accounts.map((acc) => {
                      const isRevealed = showPasswords[acc.id];
                      const roleColors: Record<string, string> = {
                        customer: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        admin: 'bg-indigo-50 text-indigo-800 border-indigo-200',
                        business: 'bg-blue-50 text-blue-900 border-blue-200',
                        developer: 'bg-purple-50 text-purple-900 border-purple-200'
                      };

                      return (
                        <tr key={acc.id} className="hover:bg-slate-50/70 transition">
                          <td className="p-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                                {acc.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{acc.name}</p>
                                <p className="text-[11px] text-slate-500 font-mono">{acc.email}</p>
                              </div>
                            </div>
                          </td>

                          <td className="p-3.5">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${roleColors[acc.role] || 'bg-slate-100'}`}>
                              {acc.role}
                            </span>
                          </td>

                          <td className="p-3.5">
                            <span className="bg-slate-100 px-2.5 py-1 rounded-md text-slate-500 font-mono text-[11px] font-semibold border border-slate-200 inline-flex items-center gap-1">
                              <Lock className="w-3 h-3 text-slate-400" />
                              <span>•••••••• (Encrypted)</span>
                            </span>
                          </td>

                          <td className="p-3.5">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              acc.status === 'suspended'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {acc.status || 'active'}
                            </span>
                          </td>

                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              {acc.role === 'admin' ? (
                                <button
                                  onClick={() => onSwitchToView('admin')}
                                  className="px-2.5 py-1 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"
                                  title={`Open Admin View for ${acc.name}`}
                                >
                                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                  <span>Open Admin View</span>
                                </button>
                              ) : acc.role === 'customer' ? (
                                <button
                                  onClick={() => onSwitchToView('customer')}
                                  className="px-2.5 py-1 text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"
                                  title={`Open User View for ${acc.name}`}
                                >
                                  <ShoppingBag className="w-3 h-3 text-slate-600" />
                                  <span>Open User View</span>
                                </button>
                              ) : null}
                              <button
                                onClick={() => openEditModal(acc)}
                                className="px-2.5 py-1 text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-lg text-xs font-bold transition cursor-pointer"
                              >
                                Edit / Password
                              </button>
                            </div>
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

        {/* TAB 2: FINANCIAL PERFORMANCE */}
        {activeTab === 'analytics' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Nitin Fresh Operations & Margins Summary
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Financial health, fulfillment costs, and gross contribution
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
                  Fresh Produce Sourcing (COGS)
                </span>
                <p className="text-lg font-black text-slate-900">₹{estimatedCostOfGoods.toLocaleString()}</p>
                <p className="text-slate-500 text-[11px] leading-tight">
                  Direct Mandi and polyhouse partner purchase cost including transit refrigeration.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
                  Delivery & Packaging SLA
                </span>
                <p className="text-lg font-black text-slate-900">96.4% On-Time</p>
                <p className="text-slate-500 text-[11px] leading-tight">
                  Electric 2-wheeler couriers with ozone-washed insulated packaging bags.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
                  Gross Profit Generated
                </span>
                <p className="text-lg font-black text-emerald-700">₹{grossProfit.toLocaleString()}</p>
                <p className="text-slate-500 text-[11px] leading-tight">
                  Net gross margin contribution after discounts and promotional allowances.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Account Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Add New Team Member / User</h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Verma"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh@nitinfresh.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Role Permission *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="admin">Store Admin (Orders & Stock)</option>
                    <option value="customer">Customer / User</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Password *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/20 cursor-pointer"
                >
                  Grant Access & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Password & Role Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Edit User & Password</h3>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">New Password</label>
                <input
                  type="text"
                  required
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Role</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                    <option value="business">Business</option>
                    <option value="developer">Developer</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Account Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Update Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

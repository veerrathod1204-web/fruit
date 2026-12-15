import React, { useState } from 'react';
import { 
  X, 
  Lock, 
  KeyRound, 
  User as UserIcon, 
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react';
import { AppRole, User } from '../types';
import { AuthService } from '../services/authService';

interface RoleLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetRole?: AppRole;
  onSuccess: (role: AppRole, user: User) => void;
}

export const RoleLoginModal: React.FC<RoleLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  if (!isOpen) return null;

  // No autofill - inputs start completely blank
  const [nameOrEmail, setNameOrEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nameOrEmail.trim()) {
      setError('Please enter your authorized name or email.');
      return;
    }

    if (!password.trim()) {
      setError('Please enter your secret password.');
      return;
    }

    setIsSubmitting(true);

    const result = AuthService.loginWithCredentials(nameOrEmail, password);

    if (!result.success || !result.user || !result.role) {
      setError(result.error || 'Invalid credentials. Access denied.');
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);
    onSuccess(result.role, result.user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 max-h-[94vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md">
              <Lock className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Secure Portal Login
              </h3>
              <p className="text-xs text-slate-500">
                Authorized Personnel Access
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Credentials Form without any autofill or password hints */}
        <form onSubmit={handleSubmit} autoComplete="off" className="mt-4 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 text-rose-700 rounded-xl flex items-start gap-2 border border-rose-200 text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Name or Email Input */}
          <div>
            <label className="font-bold text-slate-800 block mb-1">
              Authorized Name or Email
            </label>
            <div className="relative flex items-center">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                autoComplete="off"
                required
                value={nameOrEmail}
                onChange={(e) => {
                  setNameOrEmail(e.target.value);
                  setError('');
                }}
                placeholder="Enter name (e.g. Nitin Makwana or Veer)"
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* Password Input (No hint, strictly hidden) */}
          <div>
            <label className="font-bold text-slate-800 block mb-1">
              Password
            </label>
            <div className="relative flex items-center">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Enter your confidential password..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                tabIndex={-1}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 space-y-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow-md transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Verifying...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                const customer = AuthService.logoutToCustomer();
                onSuccess('customer', customer);
                onClose();
              }}
              className="w-full py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl font-semibold text-xs transition cursor-pointer text-center"
            >
              Continue in Customer Storefront
            </button>
          </div>
        </form>

        <div className="mt-4 pt-3 border-t border-slate-100 text-center">
          <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1 font-medium">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>Nitin Fresh Role-Based Access Control</span>
          </span>
        </div>
      </div>
    </div>
  );
};

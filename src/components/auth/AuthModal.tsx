import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { signIn, signUp, isLoading } = useAuth();
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [error, setError] = useState('');

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (tab === 'signin') {
        await signIn(username, password);
      } else {
        await signUp({ email, password, username, firstName, lastName });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication operation failed');
    }
  };

  const handleQuickDemoAdmin = async () => {
    setError('');
    try {
      await signIn('admin', 'password');
      onClose();
    } catch (err: any) {
      try {
        await signUp({
          email: 'admin@micromart.com',
          username: 'admin',
          password: 'password',
          firstName: 'Admin',
          lastName: 'User',
        });
        onClose();
      } catch (signupErr: any) {
        setError(err.message || 'Quick login failed');
      }
    }
  };

  const handleQuickDemoCustomer = async () => {
    setError('');
    try {
      await signIn('customer1', 'password');
      onClose();
    } catch (err: any) {
      try {
        await signUp({
          email: 'customer1@micromart.test',
          username: 'customer1',
          password: 'password',
          firstName: 'Customer',
          lastName: 'One',
        });
        onClose();
      } catch (signupErr: any) {
        setError(err.message || 'Quick login failed');
      }
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="SIGN IN / ACCOUNT" maxWidth="max-w-md">
      <div className="space-y-5">
        {/* Tab switchers */}
        <div className="grid grid-cols-2 gap-2 border-2 border-black p-1 bg-white shadow-[2px_2px_0px_0px_#000]">
          <button
            type="button"
            onClick={() => { setTab('signin'); setError(''); }}
            className={`py-1.5 font-mono font-bold text-xs uppercase transition-all ${
              tab === 'signin' ? 'bg-[#FFE600] text-black shadow-[1px_1px_0px_0px_#000]' : 'text-neutral-500'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setTab('signup'); setError(''); }}
            className={`py-1.5 font-mono font-bold text-xs uppercase transition-all ${
              tab === 'signup' ? 'bg-[#FFE600] text-black shadow-[1px_1px_0px_0px_#000]' : 'text-neutral-500'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="bg-[#FB7185] border-2 border-black p-2.5 font-mono text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]">
            ✕ {error}
          </div>
        )}

        {/* Quick Demo Pre-fill Pills */}
        <div className="bg-neutral-100 border-2 border-black p-3 space-y-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-600 block">
            Instant Credentials (One-Click)
          </span>
          <div className="flex flex-col xs:flex-row gap-2">
            <button
              type="button"
              onClick={handleQuickDemoAdmin}
              className="neo-btn bg-[#FB7185] text-black text-[11px] font-mono py-1.5 px-2.5 flex-1"
            >
              Sign in as Admin
            </button>
            <button
              type="button"
              onClick={handleQuickDemoCustomer}
              className="neo-btn bg-white text-black text-[11px] font-mono py-1.5 px-2.5 flex-1"
            >
              Sign in as Customer
            </button>
          </div>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="neo-input text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="neo-input text-xs font-mono"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase mb-1">Username</label>
            <input
              type="text"
              required
              placeholder="e.g. admin or username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="neo-input text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase mb-1">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="neo-input text-xs font-mono"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isLoading}
            className="w-full text-sm font-mono mt-2"
          >
            <span>{tab === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </Modal>
  );
};

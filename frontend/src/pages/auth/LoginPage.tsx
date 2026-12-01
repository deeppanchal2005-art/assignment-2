import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Factory, Mail, Lock, User as UserIcon, Phone } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { UserRole } from '../../types';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';

export const LoginPage: React.FC = () => {
  const { login, register, switchRoleQuick } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [submitting, setSubmitting] = useState(false);

  const redirectForRole = (r: UserRole) => {
    if (r === 'ADMIN') navigate('/admin');
    else if (r === 'DEALER') navigate('/dealer');
    else navigate('/customer');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({ name, email, password, role, phone: phone || undefined });
        toast.success('Account created', 'Welcome to BoxLoyalty!');
      } else {
        await login(email, password, role);
        toast.success('Signed in', 'Welcome back!');
      }
      redirectForRole(role);
    } catch (err: any) {
      toast.error('Authentication failed', err?.message || 'Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAccess = (targetRole: UserRole) => {
    switchRoleQuick(targetRole);
    toast.info(`Switched to ${targetRole} Demo`);
    redirectForRole(targetRole);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md">
            <Factory className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">BoxLoyalty Rewards</h1>
          <p className="text-sm text-slate-500">
            {isRegister ? 'Create your account' : 'Sign in to your factory rewards portal'}
          </p>
        </div>

        <Card className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <Input
                label="Full Name"
                placeholder="Alex Rivera"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<UserIcon className="w-4 h-4" />}
                required
              />
            )}
            <Input
              label="Email Address"
              type="email"
              placeholder="alex.rivera@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4" />}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />
            {isRegister && (
              <Input
                label="Phone (Optional)"
                placeholder="+1 (555) 234-5678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                leftIcon={<Phone className="w-4 h-4" />}
              />
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Portal Role</label>
              <div className="grid grid-cols-3 gap-2">
                {(['CUSTOMER', 'DEALER', 'ADMIN'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      role === r
                        ? 'bg-blue-50 border-blue-500 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full" isLoading={submitting}>
              {isRegister ? 'Create Account' : 'Sign In'}
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <p className="text-xs font-medium text-slate-500 text-center">Instant Demo Access</p>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" onClick={() => handleDemoAccess('CUSTOMER')}>
                Customer
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDemoAccess('DEALER')}>
                Dealer
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDemoAccess('ADMIN')}>
                Admin
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-blue-600 font-semibold hover:underline"
            >
              {isRegister ? 'Sign in' : 'Register'}
            </button>
          </p>
        </Card>
      </div>
    </div>
  );
};

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  FileText, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  User as UserIcon,
  Building2,
  Filter,
  ArrowRight,
  Upload,
  X,
  Check,
  AlertCircle,
  LogIn,
  UserPlus,
  LogOut,
  Users,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { Branch, Issue, ApprovalStatus, UserRole, User } from '@/src/types';

// Mock Data
const MOCK_BRANCHES: Branch[] = Array.from({ length: 3000 }, (_, i) => ({
  id: `br-${i + 1}`,
  name: `Branch ${i + 1}`,
  code: `BR${String(i + 1).padStart(4, '0')}`,
  location: ['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna'][i % 5],
}));

const INITIAL_ISSUES: Issue[] = [
  {
    id: 'iss-1',
    branchId: 'br-1',
    branchName: 'Branch 1',
    title: 'Network Connectivity Issue',
    description: 'The main server connection is intermittent since morning.',
    status: 'pending',
    createdAt: '2026-04-05T10:00:00Z',
  },
  {
    id: 'iss-2',
    branchId: 'br-5',
    branchName: 'Branch 5',
    title: 'Hardware Failure',
    description: 'UPS battery needs replacement.',
    status: 'admin_approved',
    createdAt: '2026-04-05T11:30:00Z',
    adminApprovedBy: 'Admin John',
  }
];

const INITIAL_USERS: User[] = [
  { id: 'u-1', name: 'Super Admin Sarah', email: 'sarah@example.com', phone: '01711111111', password: 'Password123!', role: 'super_admin', isApproved: true, createdAt: '2026-01-01' },
  { id: 'u-2', name: 'Admin John', email: 'john@example.com', phone: '01722222222', password: 'Password123!', role: 'admin', isApproved: true, createdAt: '2026-01-02' },
  { id: 'u-3', name: 'Branch User 1', email: 'branch1@example.com', phone: '01733333333', password: 'Password123!', role: 'branch', branchId: 'br-1', isApproved: true, createdAt: '2026-01-03' },
  { id: 'u-4', name: 'Pending Admin', email: 'pending@example.com', phone: '01744444444', password: 'Password123!', role: 'admin', isApproved: false, createdAt: '2026-04-06' },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [activeTab, setActiveTab] = useState<'branches' | 'issues' | 'user_approvals' | 'user_management'>('branches');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot_password' | 'otp_verify' | 'reset_password'>('login');
  const [authError, setAuthError] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [resetEmail, setResetEmail] = useState('');

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, issuesRes] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/issues')
        ]);
        const usersData = await usersRes.json();
        const issuesData = await issuesRes.json();
        setUsers(usersData);
        setIssues(issuesData);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      }
    };
    fetchData();
  }, []);

  // Auth Logic
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data);
        setAuthError('');
      } else {
        setAuthError(data.error || 'Login failed.');
      }
    } catch (err) {
      setAuthError('Network error.');
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as UserRole;
    const branchId = formData.get('branchId') as string;

    // Password Strength Check
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!strongPasswordRegex.test(password)) {
      setAuthError('Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.');
      return;
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, role, branchId })
      });
      const data = await res.json();
      if (res.ok) {
        setUsers([...users, data]);
        setAuthMode('login');
        setAuthError('Registration successful! Please wait for Super Admin approval.');
      } else {
        setAuthError(data.error || 'Registration failed.');
      }
    } catch (err) {
      setAuthError('Network error.');
    }
  };

  const handleForgotPassword = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const user = users.find(u => u.email === email);
    
    if (!user) {
      setAuthError('Email not found.');
      return;
    }

    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    setResetEmail(email);
    setAuthMode('otp_verify');
    setAuthError(`OTP sent to ${user.phone} and ${user.email} (Demo OTP: ${newOtp})`);
  };

  const handleVerifyOtp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (otp === generatedOtp) {
      setAuthMode('reset_password');
      setAuthError('');
    } else {
      setAuthError('Invalid OTP.');
    }
  };

  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPassword = formData.get('password') as string;

    const user = users.find(u => u.email === resetEmail);
    if (!user) return;

    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, newPassword })
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => u.email === resetEmail ? { ...u, password: newPassword } : u));
        setAuthMode('login');
        setAuthError('Password reset successful! Please login.');
      }
    } catch (err) {
      setAuthError('Network error.');
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      const res = await fetch('/api/approve-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, isApproved: true } : u));
      }
    } catch (err) {
      console.error('Failed to approve user:', err);
    }
  };

  const handleResetUserPasswordByAdmin = async (userId: string) => {
    const newPass = 'Reset' + Math.floor(1000 + Math.random() * 9000) + '!';
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newPassword: newPass })
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, password: newPass } : u));
        alert(`Password reset to: ${newPass}`);
      }
    } catch (err) {
      console.error('Failed to reset password:', err);
    }
  };

  const handleApproveIssue = async (issueId: string) => {
    if (!currentUser) return;
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    let nextStatus: ApprovalStatus = issue.status;
    if (currentUser.role === 'admin' && issue.status === 'pending') nextStatus = 'admin_approved';
    if (currentUser.role === 'super_admin' && issue.status === 'admin_approved') nextStatus = 'successful';

    if (nextStatus === issue.status) return;

    try {
      const res = await fetch('/api/approve-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueId, status: nextStatus, approvedBy: currentUser.name })
      });
      if (res.ok) {
        setIssues(prev => prev.map(iss => {
          if (iss.id === issueId) {
            if (nextStatus === 'admin_approved') return { ...iss, status: nextStatus, adminApprovedBy: currentUser.name };
            if (nextStatus === 'successful') return { ...iss, status: nextStatus, superAdminApprovedBy: currentUser.name };
          }
          return iss;
        }));
      }
    } catch (err) {
      console.error('Failed to approve issue:', err);
    }
  };

  const handleIssueSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedBranch) return;
    const formData = new FormData(e.currentTarget);
    const newIssueData = {
      branchId: selectedBranch.id,
      branchName: selectedBranch.name,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
    };

    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newIssueData)
      });
      const data = await res.json();
      if (res.ok) {
        setIssues([data, ...issues]);
        setIsModalOpen(false);
        setActiveTab('issues');
      }
    } catch (err) {
      console.error('Failed to submit issue:', err);
    }
  };

  const filteredBranches = useMemo(() => {
    return MOCK_BRANCHES.filter(b => 
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      b.code.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 20);
  }, [searchQuery]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden border border-gray-100"
        >
          <div className="p-10">
            <div className="flex justify-center mb-8">
              <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
                <Building2 size={32} />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-center mb-2">
              {authMode === 'login' ? 'Welcome Back' : 
               authMode === 'register' ? 'Join BranchSync' : 
               authMode === 'forgot_password' ? 'Forgot Password' : 
               authMode === 'otp_verify' ? 'Verify OTP' : 'Reset Password'}
            </h2>
            <p className="text-gray-400 text-center mb-8">
              {authMode === 'login' ? 'Login to manage branch operations' : 
               authMode === 'register' ? 'Register your account for approval' :
               authMode === 'forgot_password' ? 'Enter your email to receive OTP' :
               authMode === 'otp_verify' ? 'Enter the 6-digit code sent to you' : 'Create a new strong password'}
            </p>

            {authError && (
              <div className={cn(
                "p-4 rounded-2xl mb-6 text-sm flex items-center gap-3",
                authError.includes('successful') || authError.includes('sent') ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
              )}>
                <AlertCircle size={18} /> {authError}
              </div>
            )}

            <form className="space-y-4" onSubmit={
              authMode === 'login' ? handleLogin : 
              authMode === 'register' ? handleRegister : 
              authMode === 'forgot_password' ? handleForgotPassword :
              authMode === 'otp_verify' ? handleVerifyOtp : handleResetPassword
            }>
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Full Name</label>
                    <input name="name" required placeholder="John Doe" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Phone Number</label>
                    <input name="phone" required placeholder="017XXXXXXXX" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all" />
                  </div>
                </>
              )}
              
              {(authMode === 'login' || authMode === 'register' || authMode === 'forgot_password') && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Email Address</label>
                  <input name="email" type="email" required placeholder="name@example.com" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all" />
                </div>
              )}

              {(authMode === 'login' || authMode === 'register' || authMode === 'reset_password') && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Password</label>
                  <input name="password" type="password" required placeholder="••••••••" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all" />
                </div>
              )}

              {authMode === 'otp_verify' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Enter OTP</label>
                  <input 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required 
                    maxLength={6}
                    placeholder="123456" 
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-center text-2xl tracking-[1em]" 
                  />
                </div>
              )}

              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Role</label>
                    <select name="role" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all">
                      <option value="branch">Branch User</option>
                      <option value="admin">General Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Select Branch (for Branch Users)</label>
                    <select name="branchId" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all">
                      {MOCK_BRANCHES.slice(0, 50).map(b => (
                        <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <button type="submit" className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-200 hover:bg-orange-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                {authMode === 'login' ? <LogIn size={20} /> : 
                 authMode === 'register' ? <UserPlus size={20} /> :
                 authMode === 'otp_verify' ? <Check size={20} /> : <ChevronRight size={20} />}
                {authMode === 'login' ? 'Login' : 
                 authMode === 'register' ? 'Register' :
                 authMode === 'forgot_password' ? 'Send OTP' :
                 authMode === 'otp_verify' ? 'Verify' : 'Reset Password'}
              </button>
            </form>

            <div className="mt-8 text-center space-y-2">
              {authMode === 'login' && (
                <button 
                  onClick={() => setAuthMode('forgot_password')}
                  className="text-gray-400 font-bold text-sm hover:text-orange-500 block w-full"
                >
                  Forgot Password?
                </button>
              )}
              <button 
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                }}
                className="text-orange-500 font-bold text-sm hover:underline"
              >
                {authMode === 'login' ? "Don't have an account? Register" : "Already have an account? Login"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-orange-100 selection:text-orange-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
            <Building2 size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight">Branch<span className="text-orange-500">Sync</span></span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-bold">{currentUser.name}</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-orange-500">{currentUser.role.replace('_', ' ')}</span>
          </div>
          <button 
            onClick={() => setCurrentUser(null)}
            className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <header className="mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl font-bold tracking-tight leading-[0.9] mb-4"
          >
            {activeTab === 'user_management' ? 'User' : currentUser.role === 'branch' ? 'Report' : 'Review'} <br />
            <span className="text-orange-500 italic">{activeTab === 'user_management' ? 'Management' : 'Branch'}</span> Operations.
          </motion.h1>
          <p className="text-gray-500 max-w-md text-lg">
            {activeTab === 'user_management' ? 'Manage system users, reset passwords, and monitor access.' :
             currentUser.role === 'branch' 
              ? 'Submit issues and track their approval status in real-time.' 
              : 'Approve branch requests and maintain operational excellence.'}
          </p>
        </header>

        {/* Dashboard Controls */}
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search..."
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {currentUser.role === 'branch' && (
              <button 
                onClick={() => setActiveTab('branches')}
                className={cn(
                  "px-6 py-4 rounded-2xl font-semibold flex items-center gap-2 transition-all",
                  activeTab === 'branches' ? "bg-orange-500 text-white shadow-lg shadow-orange-200" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                )}
              >
                <Building2 size={20} /> Branches
              </button>
            )}
            <button 
              onClick={() => setActiveTab('issues')}
              className={cn(
                "px-6 py-4 rounded-2xl font-semibold flex items-center gap-2 transition-all",
                activeTab === 'issues' ? "bg-orange-500 text-white shadow-lg shadow-orange-200" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              )}
            >
              <FileText size={20} /> Issues
            </button>
            {currentUser.role === 'super_admin' && (
              <>
                <button 
                  onClick={() => setActiveTab('user_approvals')}
                  className={cn(
                    "px-6 py-4 rounded-2xl font-semibold flex items-center gap-2 transition-all",
                    activeTab === 'user_approvals' ? "bg-orange-500 text-white shadow-lg shadow-orange-200" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                  )}
                >
                  <Users size={20} /> User Approvals
                  {users.filter(u => !u.isApproved).length > 0 && (
                    <span className="bg-white text-orange-500 text-[10px] px-1.5 py-0.5 rounded-full">
                      {users.filter(u => !u.isApproved).length}
                    </span>
                  )}
                </button>
                <button 
                  onClick={() => setActiveTab('user_management')}
                  className={cn(
                    "px-6 py-4 rounded-2xl font-semibold flex items-center gap-2 transition-all",
                    activeTab === 'user_management' ? "bg-orange-500 text-white shadow-lg shadow-orange-200" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                  )}
                >
                  <ShieldCheck size={20} /> User Management
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content Views */}
        <AnimatePresence mode="wait">
          {activeTab === 'branches' && currentUser.role === 'branch' && (
            <motion.div key="branches" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-8">
              {/* Branch Stats Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-2">Total Issues</span>
                  <div className="text-4xl font-bold text-gray-900">{issues.filter(i => i.branchId === currentUser.branchId).length}</div>
                </div>
                <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm border-l-4 border-l-orange-500">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-orange-500 block mb-2">Pending Approval</span>
                  <div className="text-4xl font-bold text-gray-900">{issues.filter(i => i.branchId === currentUser.branchId && i.status === 'pending').length}</div>
                </div>
                <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm border-l-4 border-l-green-500">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-green-500 block mb-2">Successful</span>
                  <div className="text-4xl font-bold text-gray-900">{issues.filter(i => i.branchId === currentUser.branchId && i.status === 'successful').length}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredBranches.map((branch) => (
                  <div key={branch.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-orange-100/50 transition-all cursor-pointer group" onClick={() => { setSelectedBranch(branch); setIsModalOpen(true); }}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                        <Building2 size={24} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{branch.code}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-1">{branch.name}</h3>
                    <p className="text-gray-400 text-sm">{branch.location}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'issues' && (
            <motion.div key="issues" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              {issues
                .filter(i => currentUser.role === 'branch' ? i.branchId === currentUser.branchId : true)
                .map((issue) => (
                  <div key={issue.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex-1">
                    {/* Iconic Title Bar for Issue */}
                    <div className="bg-orange-500/5 border-b border-orange-100 -mx-6 -mt-6 px-6 py-3 mb-4 flex items-center justify-between rounded-t-3xl">
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="text-orange-500" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-orange-600">Issue #{issue.id.split('-')[1]}</span>
                      </div>
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider",
                        issue.status === 'successful' ? "bg-green-100 text-green-700" : 
                        issue.status === 'admin_approved' ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"
                      )}>
                        {issue.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
                        issue.status === 'successful' ? "bg-green-50 text-green-500" : 
                        issue.status === 'admin_approved' ? "bg-blue-50 text-blue-500" : "bg-orange-50 text-orange-500"
                      )}>
                        {issue.status === 'successful' ? <CheckCircle2 size={24} /> : 
                         issue.status === 'admin_approved' ? <ShieldCheck size={24} /> : <Clock size={24} />}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{issue.title}</h3>
                        <p className="text-gray-500 text-sm mb-4 leading-relaxed">{issue.description}</p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Branch</span>
                            <span className="text-xs font-bold flex items-center gap-1"><Building2 size={12} /> {issue.branchName}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Admin Approval</span>
                            <span className={cn("text-xs font-bold flex items-center gap-1", issue.adminApprovedBy ? "text-blue-600" : "text-gray-300")}>
                              {issue.adminApprovedBy ? <><Check size={12} /> {issue.adminApprovedBy}</> : <><Clock size={12} /> Pending</>}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Super Admin</span>
                            <span className={cn("text-xs font-bold flex items-center gap-1", issue.superAdminApprovedBy ? "text-green-600" : "text-gray-300")}>
                              {issue.superAdminApprovedBy ? <><ShieldCheck size={12} /> {issue.superAdminApprovedBy}</> : <><Clock size={12} /> Pending</>}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {currentUser.role === 'admin' && issue.status === 'pending' && (
                      <button onClick={() => handleApproveIssue(issue.id)} className="bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-600 shadow-lg shadow-blue-100 flex items-center gap-2">
                        <Check size={16} /> Approve to Super Admin
                      </button>
                    )}
                    {currentUser.role === 'super_admin' && issue.status === 'admin_approved' && (
                      <button onClick={() => handleApproveIssue(issue.id)} className="bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-600 shadow-lg shadow-green-100 flex items-center gap-2">
                        <ShieldCheck size={16} /> Final Approval
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'user_approvals' && currentUser.role === 'super_admin' && (
            <motion.div key="users" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              {users.filter(u => !u.isApproved).map((user) => (
                <div key={user.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-500">
                      <UserIcon size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold">{user.name}</h3>
                      <p className="text-sm text-gray-400">{user.email} • <span className="uppercase font-bold text-orange-500">{user.role}</span></p>
                    </div>
                  </div>
                  <button onClick={() => handleApproveUser(user.id)} className="bg-orange-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-orange-600 transition-all">
                    Approve Access
                  </button>
                </div>
              ))}
              {users.filter(u => !u.isApproved).length === 0 && (
                <div className="text-center py-20 text-gray-400 font-bold uppercase tracking-widest">No pending approvals</div>
              )}
            </motion.div>
          )}

          {activeTab === 'user_management' && currentUser.role === 'super_admin' && (
            <motion.div key="user_mgmt" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              {users.map((user) => (
                <div key={user.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-500">
                      <UserIcon size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold">{user.name}</h3>
                      <p className="text-sm text-gray-400">{user.email} • {user.phone}</p>
                      <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 bg-gray-100 rounded-full">{user.role}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 flex flex-col">
                      <span className="text-[9px] font-bold uppercase text-gray-400">Current Password</span>
                      <span className="text-xs font-mono font-bold">{user.password}</span>
                    </div>
                    <button 
                      onClick={() => handleResetUserPasswordByAdmin(user.id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-600 transition-all"
                    >
                      Reset Password
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal for Issue Submission */}
      <AnimatePresence>
        {isModalOpen && selectedBranch && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative bg-white w-full max-w-xl rounded-[40px] shadow-2xl p-8">
              <div className="flex justify-between items-start mb-8">
                <h2 className="text-3xl font-bold">Report Issue</h2>
                <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500"><X size={20} /></button>
              </div>
              <form className="space-y-6" onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const newIssue: Issue = {
                  id: `iss-${Date.now()}`,
                  branchId: selectedBranch.id,
                  branchName: selectedBranch.name,
                  title: formData.get('title') as string,
                  description: formData.get('description') as string,
                  status: 'pending',
                  createdAt: new Date().toISOString(),
                };
                setIssues([newIssue, ...issues]);
                setIsModalOpen(false);
                setActiveTab('issues');
              }}>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Issue Title</label>
                  <input name="title" required className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Description</label>
                  <textarea name="description" required rows={4} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 resize-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Upload PDF</label>
                  <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 flex flex-col items-center justify-center text-gray-400 hover:border-orange-500 hover:bg-orange-50 cursor-pointer">
                    <Upload size={32} className="mb-2" />
                    <p className="text-sm font-medium">Click to upload PDF</p>
                  </div>
                </div>
                <button type="submit" className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-200">Submit Report</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-gray-100 px-6 py-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
        <div className="flex gap-6">
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> System Online</span>
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> {MOCK_BRANCHES.length} Branches</span>
        </div>
        <div>&copy; 2026 BranchSync Operations</div>
      </footer>
    </div>
  );
}

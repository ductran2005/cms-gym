/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import { useState, useEffect, type FormEvent } from 'react';
import { 
  initialMembers, 
  initialTrainers, 
  initialClasses, 
  initialCheckIns, 
  initialPayments, 
  initialMembershipPlans 
} from '@/lib/initialData';
import {
  deleteClass,
  deleteMember,
  deleteTrainer,
  fetchCmsSnapshot,
  insertCheckIn,
  insertPayment,
  upsertClass,
  upsertMember,
  upsertPlan,
  upsertTrainer,
} from '@/lib/cmsRepository';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { GymMember, Trainer, GymClass, CheckInRecord, PaymentTransaction, GymMembershipPlan } from '@/types';

// Tab Components
import Dashboard from '@/components/Dashboard';
import Members from '@/components/Members';
import Trainers from '@/components/Trainers';
import Memberships from '@/components/Memberships';
import Classes from '@/components/Classes';
import CheckIn from '@/components/CheckIn';
import Payments from '@/components/Payments';
import Analytics from '@/components/Analytics';
import Settings from '@/components/Settings';

// Icons
import { 
  LayoutDashboard, 
  Users, 
  UserSquare2, 
  Key, 
  CalendarDays, 
  Fingerprint, 
  CreditCard, 
  BarChart3, 
  SlidersHorizontal,
  Bell,
  Search,
  Menu,
  X,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  LogOut,
  Dumbbell,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CMS_ADMIN_EMAIL = 'admin@gmail.com';
const CMS_ADMIN_PASSWORD = 'admin123';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState(CMS_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [syncError, setSyncError] = useState('');

  // Core synchronized state engines with hydrated checks for Next.js SSR mismatch
  const [isMounted, setIsMounted] = useState(false);
  const [members, setMembers] = useState<GymMember[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [plans, setPlans] = useState<GymMembershipPlan[]>([]);

  // Global search query
  const [globalSearch, setGlobalSearch] = useState('');

  // Hydrate states on mount
  useEffect(() => {
    localStorage.removeItem('no_limits_cms_session');

    const cachedMembers = localStorage.getItem('no_limits_members');
    setMembers(cachedMembers ? JSON.parse(cachedMembers) : initialMembers);

    const cachedTrainers = localStorage.getItem('no_limits_trainers');
    setTrainers(cachedTrainers ? JSON.parse(cachedTrainers) : initialTrainers);

    const cachedClasses = localStorage.getItem('no_limits_classes');
    setClasses(cachedClasses ? JSON.parse(cachedClasses) : initialClasses);

    const cachedCheckIns = localStorage.getItem('no_limits_checkins');
    setCheckIns(cachedCheckIns ? JSON.parse(cachedCheckIns) : initialCheckIns);

    const cachedPayments = localStorage.getItem('no_limits_payments');
    setPayments(cachedPayments ? JSON.parse(cachedPayments) : initialPayments);

    const cachedPlans = localStorage.getItem('no_limits_plans');
    setPlans(cachedPlans ? JSON.parse(cachedPlans) : initialMembershipPlans);

    setIsMounted(true);

    if (isSupabaseConfigured) {
      fetchCmsSnapshot()
        .then((snapshot) => {
          setMembers(snapshot.members);
          setTrainers(snapshot.trainers);
          setClasses(snapshot.classes);
          setCheckIns(snapshot.checkIns);
          setPayments(snapshot.payments);
          setPlans(snapshot.plans);
          setSyncError('');
        })
        .catch((error) => {
          console.error('Supabase load failed:', error);
          setSyncError('Không tải được dữ liệu Supabase, đang dùng dữ liệu local.');
        });
    }
  }, []);

  const syncToSupabase = (task: () => Promise<unknown>) => {
    if (!isSupabaseConfigured) return;

    task()
      .then(() => setSyncError(''))
      .catch((error) => {
        console.error('Supabase sync failed:', error);
        setSyncError('Không đồng bộ được Supabase. Vui lòng kiểm tra URL/key hoặc RLS policy.');
      });
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError('');

    const normalizedEmail = loginEmail.trim().toLowerCase();
    if (!normalizedEmail || !loginPassword) {
      setLoginError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    if (isSupabaseConfigured && supabase) {
      const { data: adminRole, error: roleError } = await supabase
        .from('cms_admins')
        .select('role, is_active, password')
        .eq('email', normalizedEmail)
        .maybeSingle();

      if (roleError || !adminRole) {
        setLoginError('Tài khoản không tồn tại trong bảng cms_admins.');
        return;
      }

      if (!adminRole.is_active) {
        setLoginError('Tài khoản CMS này đang bị khóa.');
        return;
      }

      if (adminRole.password !== loginPassword) {
        setLoginError('Mật khẩu không đúng với password trong bảng cms_admins.');
        return;
      }

      setIsAuthenticated(true);
      setLoginPassword('');
      return;
    }

    if (normalizedEmail !== CMS_ADMIN_EMAIL || loginPassword !== CMS_ADMIN_PASSWORD) {
      setLoginError('Thông tin đăng nhập chưa chính xác.');
      return;
    }

    setIsAuthenticated(true);
    setLoginPassword('');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsMobileMenuOpen(false);
    setActiveTab('Dashboard');
  };

  // Synchronize storage
  useEffect(() => {
    if (isMounted) localStorage.setItem('no_limits_members', JSON.stringify(members));
  }, [members, isMounted]);

  useEffect(() => {
    if (isMounted) localStorage.setItem('no_limits_trainers', JSON.stringify(trainers));
  }, [trainers, isMounted]);

  useEffect(() => {
    if (isMounted) localStorage.setItem('no_limits_classes', JSON.stringify(classes));
  }, [classes, isMounted]);

  useEffect(() => {
    if (isMounted) localStorage.setItem('no_limits_checkins', JSON.stringify(checkIns));
  }, [checkIns, isMounted]);

  useEffect(() => {
    if (isMounted) localStorage.setItem('no_limits_payments', JSON.stringify(payments));
  }, [payments, isMounted]);

  useEffect(() => {
    if (isMounted) localStorage.setItem('no_limits_plans', JSON.stringify(plans));
  }, [plans, isMounted]);

  // Handler functions
  const handleAddMember = (newMem: GymMember) => {
    setMembers([newMem, ...members]);
    syncToSupabase(() => upsertMember(newMem));
  };

  const handleUpdateMember = (updatedMem: GymMember) => {
    setMembers(members.map(m => m.id === updatedMem.id ? updatedMem : m));
    syncToSupabase(() => upsertMember(updatedMem));
  };

  const handleDeleteMember = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
    syncToSupabase(() => deleteMember(id));
  };

  const handleAddTrainer = (newPT: Trainer) => {
    setTrainers([...trainers, newPT]);
    syncToSupabase(() => upsertTrainer(newPT));
  };

  const handleUpdateTrainer = (updatedPT: Trainer) => {
    setTrainers(trainers.map(t => t.id === updatedPT.id ? updatedPT : t));
    syncToSupabase(() => upsertTrainer(updatedPT));
  };

  const handleDeleteTrainer = (id: string) => {
    setTrainers(trainers.filter(t => t.id !== id));
    syncToSupabase(() => deleteTrainer(id));
  };

  const handleAddClass = (newCls: GymClass) => {
    setClasses([...classes, newCls]);
    syncToSupabase(() => upsertClass(newCls));
  };

  const handleUpdateClass = (updatedCls: GymClass) => {
    setClasses(classes.map(c => c.id === updatedCls.id ? updatedCls : c));
    syncToSupabase(() => upsertClass(updatedCls));
  };

  const handleDeleteClass = (id: string) => {
    setClasses(classes.filter(c => c.id !== id));
    syncToSupabase(() => deleteClass(id));
  };

  const handleAddPlan = (newPlan: GymMembershipPlan) => {
    setPlans([...plans, newPlan]);
    syncToSupabase(() => upsertPlan(newPlan));
  };

  const handleUpdatePlan = (updatedPlan: GymMembershipPlan) => {
    setPlans(plans.map(p => p.id === updatedPlan.id ? updatedPlan : p));
    syncToSupabase(() => upsertPlan(updatedPlan));
  };

  const handleCheckInSuccess = (record: CheckInRecord) => {
    setCheckIns([...checkIns, record]);
    syncToSupabase(() => insertCheckIn(record));
  };

  const handleAddPayment = (newPay: PaymentTransaction) => {
    setPayments([...payments, newPay]);
    syncToSupabase(() => insertPayment(newPay));
    
    // Auto renew membership status if transaction is classified as Membership Renewal
    if (newPay.type === 'Membership Renewal') {
      const match = members.find(m => m.id === newPay.memberId);
      if (match) {
        const nextExpire = new Date(match.expiredDate);
        const startPoint = nextExpire > new Date() ? nextExpire : new Date();
        startPoint.setMonth(startPoint.getMonth() + 1);
        
        handleUpdateMember({
          ...match,
          status: 'active',
          expiredDate: startPoint.toISOString().split('T')[0]
        });
      }
    }
  };

  const handleRecordRenewal = (memberId: string, label: string, amount: number) => {
    const memberObj = members.find(m => m.id === memberId);
    if (!memberObj) return;

    const newPayment: PaymentTransaction = {
      id: `TRX-${Math.floor(100 + Math.random() * 900)}`,
      memberId: memberId,
      memberName: memberObj.name,
      packageName: label,
      amount: amount,
      date: new Date().toISOString().split('T')[0],
      type: 'Membership Renewal',
      paymentMethod: 'Bank Transfer'
    };
    setPayments([...payments, newPayment]);
    syncToSupabase(() => insertPayment(newPayment));
  };

  // Reset helper
  const handleResetData = () => {
    localStorage.removeItem('no_limits_members');
    localStorage.removeItem('no_limits_trainers');
    localStorage.removeItem('no_limits_classes');
    localStorage.removeItem('no_limits_checkins');
    localStorage.removeItem('no_limits_payments');
    localStorage.removeItem('no_limits_plans');
    
    setMembers(initialMembers);
    setTrainers(initialTrainers);
    setClasses(initialClasses);
    setCheckIns(initialCheckIns);
    setPayments(initialPayments);
    setPlans(initialMembershipPlans);
  };

  // Quick helper to activate status for reset testing
  const handleQuickToggleStatus = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    if (member) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 15);
      handleUpdateMember({
        ...member,
        status: 'active',
        expiredDate: tomorrow.toISOString().split('T')[0]
      });
    }
  };

  // Trigger quick check in from external dash click
  const handleQuickCheckInFromDash = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return;

    // Record check-in
    const now = new Date();
    const timeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const newRecord: CheckInRecord = {
      id: `CHKIN-${Math.floor(1000 + Math.random() * 9000)}`,
      memberId: member.id,
      memberName: member.name,
      memberPackage: member.packageType,
      timestamp: now.toISOString(),
      timeString: timeStr,
      method: 'Admin Manual'
    };

    handleCheckInSuccess(newRecord);
    setActiveTab('Check-in');
  };

  // Menu lists
  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Members', icon: Users },
    { label: 'Personal Trainers', icon: UserSquare2 },
    { label: 'Memberships', icon: Key },
    { label: 'Classes', icon: CalendarDays },
    { label: 'Check-in', icon: Fingerprint },
    { label: 'Payments', icon: CreditCard },
    { label: 'Analytics', icon: BarChart3 },
    { label: 'Settings', icon: SlidersHorizontal },
  ];

  if (!isMounted) {
    // Avoid layout hydration flashing by rendering simple loaders or skeleton
    return (
      <div className="min-h-screen bg-brand-bg text-brand-text flex items-center justify-center font-sans">
        <div className="text-center space-y-4">
          <div className="font-bebas text-5xl tracking-widest text-brand-text">
            NO <span className="text-brand-red font-black">LIMITS</span>
          </div>
          <div className="text-xs text-brand-muted uppercase tracking-[0.2em] font-mono animate-pulse">
            Khởi động hệ thống...
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginScreen
        email={loginEmail}
        password={loginPassword}
        error={loginError}
        showPassword={showPassword}
        onEmailChange={setLoginEmail}
        onPasswordChange={setLoginPassword}
        onTogglePassword={() => setShowPassword((current) => !current)}
        onUseDemoAccount={() => {
          setLoginEmail(CMS_ADMIN_EMAIL);
          setLoginPassword(CMS_ADMIN_PASSWORD);
          setShowPassword(true);
          setLoginError('');
        }}
        onSubmit={handleLogin}
      />
    );
  }

  return (
    <div className="luxury-cms h-screen overflow-hidden bg-brand-bg text-brand-text grid grid-cols-1 lg:grid-cols-[280px_1fr]">
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col bg-brand-bg border-r border-white/5 px-6 py-7 justify-between h-screen sticky top-0">
        <div>
          {/* Logo brand */}
          <div className="font-bebas text-[34px] xl:text-[36px] tracking-[0.16em] text-brand-text mb-9 flex items-center gap-1.5 focus:outline-none leading-none">
            NO <span className="text-brand-red font-black">LIMITS</span>
          </div>

          {/* Navigation menu list */}
          <nav className="flex flex-col gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.label;

              return (
                <button
                  key={item.label}
                  onClick={() => setActiveTab(item.label)}
                  className={`w-full text-left font-semibold text-xs tracking-wider uppercase py-3.5 px-4 block flex items-center gap-3 transition-all rounded-2xl ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-red-dark/40 to-transparent border-l-4 border-brand-red text-brand-text'
                      : 'text-brand-muted hover:text-brand-text hover:bg-white/[0.04]'
                  }`}
                  id={`nav-link-${item.label}`}
                >
                  <Icon size={14} className={isActive ? 'text-brand-red' : ''} />
                  {item.label === 'Personal Trainers' ? 'PT / Coach' : 
                   item.label === 'Members' ? 'Hội viên' :
                   item.label === 'Memberships' ? 'Thẻ hội viên' :
                   item.label === 'Classes' ? 'Lớp học' :
                   item.label === 'Check-in' ? 'Cổng check-in' :
                   item.label === 'Payments' ? 'Hóa đơn / Thu' :
                   item.label === 'Analytics' ? 'Thống kê' :
                   item.label === 'Settings' ? 'Thiết lập' : item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile details tag */}
        <div className="pt-6 border-t border-white/10 flex items-center justify-between gap-3 font-sans text-xs">
          <div className="truncate">
            <span className="text-brand-muted text-[10px] block font-mono">Quản trị viên</span>
            <span className="font-semibold text-brand-text truncate block select-all">{CMS_ADMIN_EMAIL}</span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Bell size={14} className="text-brand-muted hover:text-brand-text cursor-pointer transition-colors" />
            <button
              onClick={handleLogout}
              className="p-2 border border-white/10 text-brand-muted hover:text-brand-red hover:border-brand-red/40 transition-colors"
              title="Đăng xuất"
              aria-label="Đăng xuất"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER BAR */}
      <header className="lg:hidden bg-brand-card/90 border-b border-white/10 px-5 py-4 flex justify-between items-center z-40 backdrop-blur-md sticky top-0">
        <div className="font-bebas text-3xl tracking-widest text-brand-text">
          NO <span className="text-brand-red">LIMITS</span>
        </div>
        
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-brand-text hover:text-brand-red transition-all"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Mobile slide drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed inset-y-0 right-0 w-72 bg-[#050505] border-l border-white/10 p-6 z-50 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-center mb-10">
                  <span className="font-bebas text-3xl tracking-widest text-brand-text">MENU</span>
                  <button onClick={() => setIsMobileMenuOpen(false)}>
                    <X size={20} className="text-brand-muted hover:text-brand-text" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1.5 leading-none">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.label;

                    return (
                      <button
                        key={item.label}
                        onClick={() => {
                          setActiveTab(item.label);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`w-full text-left font-bold text-xs tracking-wider uppercase py-3.5 px-4 block flex items-center gap-3 transition-all rounded-xs ${
                          isActive 
                            ? 'bg-gradient-to-r from-brand-red-dark/40 to-transparent border-l-4 border-brand-red text-brand-text' 
                            : 'text-brand-muted hover:text-brand-text hover:bg-white/[0.02]'
                        }`}
                      >
                        <Icon size={14} className={isActive ? 'text-brand-red' : ''} />
                        {item.label === 'Personal Trainers' ? 'PT / Coach' : 
                         item.label === 'Members' ? 'Hội viên' :
                         item.label === 'Memberships' ? 'Thẻ hội viên' :
                         item.label === 'Classes' ? 'Lớp học' :
                         item.label === 'Check-in' ? 'Cổng check-in' :
                         item.label === 'Payments' ? 'Hóa đơn / Thu' :
                         item.label === 'Analytics' ? 'Thống kê' :
                         item.label === 'Settings' ? 'Thiết lập' : item.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-6 border-t border-white/10 font-sans text-xs space-y-4">
                <div>
                  <span className="text-brand-muted text-[10px] block font-mono">Quản trị viên</span>
                  <span className="font-semibold text-brand-text truncate block">{CMS_ADMIN_EMAIL}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full py-3 px-4 border border-white/10 text-brand-muted hover:text-brand-red hover:border-brand-red/40 font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                >
                  <LogOut size={14} />
                  Đăng xuất
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* CORE CONTENT */}
      <main className="h-screen min-h-0 p-4 md:p-8 overflow-y-auto overflow-x-hidden space-y-6">
        
        {/* TOPBAR */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
          <div>
            <p className="text-brand-red text-[11px] font-black uppercase tracking-[0.25em] font-mono select-none">
              Hệ Thống CMS Phòng Gym
            </p>
            <h2 className="text-2xl md:text-3xl font-light text-brand-text font-sans">
              No Limits Gym Enterprise
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-wider">
              <span className={`border px-2 py-1 ${
                isSupabaseConfigured
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-white/10 bg-white/5 text-brand-muted'
              }`}>
                {isSupabaseConfigured ? 'Đã kết nối Supabase' : 'Chế độ lưu cục bộ'}
              </span>
              {syncError && (
                <span className="border border-brand-red/30 bg-brand-red/10 px-2 py-1 text-brand-red">
                  {syncError}
                </span>
              )}
            </div>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" size={14} />
            <input 
              type="text"
              readOnly
              onClick={() => {
                if (activeTab !== 'Members' && activeTab !== 'Payments') {
                  setActiveTab('Members');
                }
              }}
              className="w-full bg-[#0d0d0d] border border-white/10 hover:border-brand-red/30 pl-9 pr-4 py-2 text-xs text-brand-text placeholder-brand-muted/70 focus:outline-none transition-all cursor-pointer"
              placeholder="Gõ tìm kiếm ở mục Hội viên / Hóa đơn..."
            />
          </div>
        </div>

        {/* Tab route transition animations */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'Dashboard' && (
              <Dashboard 
                members={members}
                trainers={trainers}
                classes={classes}
                checkIns={checkIns}
                payments={payments}
                onNavigate={(tab) => setActiveTab(tab)}
                onQuickCheckIn={handleQuickCheckInFromDash}
              />
            )}

            {activeTab === 'Members' && (
              <Members 
                members={members}
                plans={plans}
                checkIns={checkIns}
                payments={payments}
                onAddMember={handleAddMember}
                onUpdateMember={handleUpdateMember}
                onDeleteMember={handleDeleteMember}
                onRecordRenewal={handleRecordRenewal}
              />
            )}

            {activeTab === 'Personal Trainers' && (
              <Trainers 
                trainers={trainers}
                members={members}
                onAddTrainer={handleAddTrainer}
                onUpdateTrainer={handleUpdateTrainer}
                onDeleteTrainer={handleDeleteTrainer}
              />
            )}

            {activeTab === 'Memberships' && (
              <Memberships 
                plans={plans}
                members={members}
                onUpdatePlan={handleUpdatePlan}
                onAddPlan={handleAddPlan}
              />
            )}

            {activeTab === 'Classes' && (
              <Classes 
                classes={classes}
                members={members}
                onAddClass={handleAddClass}
                onUpdateClass={handleUpdateClass}
                onDeleteClass={handleDeleteClass}
              />
            )}

            {activeTab === 'Check-in' && (
              <CheckIn 
                members={members}
                checkIns={checkIns}
                onCheckInSuccess={handleCheckInSuccess}
                onQuickToggleStatus={handleQuickToggleStatus}
              />
            )}

            {activeTab === 'Payments' && (
              <Payments 
                payments={payments}
                members={members}
                onAddPayment={handleAddPayment}
              />
            )}

            {activeTab === 'Analytics' && (
              <Analytics 
                members={members}
                trainers={trainers}
                classes={classes}
                payments={payments}
              />
            )}

            {activeTab === 'Settings' && (
              <Settings 
                onResetData={handleResetData}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

type LoginScreenProps = {
  email: string;
  password: string;
  error: string;
  showPassword: boolean;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onTogglePassword: () => void;
  onUseDemoAccount: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

function LoginScreen({
  email,
  password,
  error,
  showPassword,
  onEmailChange,
  onPasswordChange,
  onTogglePassword,
  onUseDemoAccount,
  onSubmit,
}: LoginScreenProps) {
  return (
    <main className="luxury-cms min-h-screen bg-brand-bg text-brand-text font-sans relative overflow-hidden">
      <div className="absolute inset-0 hero-dashed opacity-70" />
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-brand-red to-transparent" />
      <div className="absolute -left-32 top-16 h-72 w-72 rounded-full bg-brand-red/10 blur-3xl" />
      <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-brand-red-dark/10 blur-3xl" />

      <section className="relative z-10 min-h-screen grid lg:grid-cols-[1.1fr_0.9fr]">
        <div className="hidden lg:flex flex-col justify-between border-r border-white/5 px-12 py-10">
          <div className="font-bebas text-[46px] tracking-widest leading-none">
            NO <span className="text-brand-red font-black">LIMITS</span>
          </div>

          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 border border-brand-red/30 bg-brand-red/10 px-3 py-2 text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-brand-red mb-8">
              <ShieldCheck size={14} />
              Hệ Thống CMS Phòng Gym
            </div>
            <h1 className="font-bebas text-7xl xl:text-8xl tracking-wide leading-[0.9]">
              Trung tâm điều hành phòng gym.
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-brand-muted">
              Quản lý hội viên, PT, lớp học, check-in và doanh thu trong một bảng điều khiển tập trung cho No Limits Gym Enterprise.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-4 max-w-xl">
              {[
                { label: 'Check-in live', value: '24/7', icon: Activity },
                { label: 'Hội viên', value: 'CMS', icon: Dumbbell },
                { label: 'Bảo mật', value: 'Admin', icon: ShieldCheck },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-black/40 p-4">
                    <Icon size={16} className="text-brand-red mb-3" />
                    <div className="font-bebas text-3xl tracking-wide">{item.value}</div>
                    <div className="text-[10px] uppercase tracking-wider text-brand-muted">{item.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-brand-muted">
            No Limits Fitness CMS / Cổng Quản Trị
          </div>
        </div>

        <div className="flex items-center justify-center px-5 py-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-md"
          >
            <div className="lg:hidden font-bebas text-5xl tracking-widest leading-none text-center mb-8">
              NO <span className="text-brand-red font-black">LIMITS</span>
            </div>

            <form onSubmit={onSubmit} className="rounded-3xl bg-brand-card/95 border border-white/10 p-6 md:p-8 shadow-2xl shadow-black/40">
              <div className="mb-8">
                <p className="text-brand-red text-[11px] font-black uppercase tracking-[0.25em] font-mono">
                  Quyền Truy Cập Quản Trị
                </p>
                <h2 className="font-bebas text-5xl tracking-wide mt-2">Đăng nhập CMS</h2>
                <p className="text-sm text-brand-muted mt-2">
                  Nhập tài khoản quản trị để truy cập bảng điều khiển.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className="text-brand-muted text-[10px] block uppercase tracking-wider mb-2 font-bold">
                    Email quản trị
                  </span>
                  <span className="relative block">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" size={16} />
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => onEmailChange(event.target.value)}
                      className="w-full rounded-2xl bg-brand-bg border border-white/10 pl-10 pr-4 py-3.5 text-sm text-brand-text placeholder-brand-muted/50 focus:outline-none focus:border-brand-red transition-colors"
                      placeholder="admin@nolimits.vn"
                      autoComplete="email"
                    />
                  </span>
                </label>

                <label className="block">
                  <span className="text-brand-muted text-[10px] block uppercase tracking-wider mb-2 font-bold">
                    Mật khẩu
                  </span>
                  <span className="relative block">
                    <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" size={16} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => onPasswordChange(event.target.value)}
                      className="w-full rounded-2xl bg-brand-bg border border-white/10 pl-10 pr-11 py-3.5 text-sm text-brand-text placeholder-brand-muted/50 focus:outline-none focus:border-brand-red transition-colors"
                      placeholder="Nhập mật khẩu"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={onTogglePassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-text transition-colors"
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </span>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-brand-muted">
                      Mật khẩu demo: <span className="font-mono font-bold text-brand-text">{CMS_ADMIN_PASSWORD}</span>
                    </span>
                    <button
                      type="button"
                      onClick={onUseDemoAccount}
                      className="font-bold uppercase tracking-wider text-brand-red hover:text-brand-text transition-colors"
                    >
                      Dùng tài khoản demo
                    </button>
                  </div>
                </label>
              </div>

              {error && (
                <div className="mt-4 rounded-2xl border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-xs font-semibold text-brand-red">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="mt-6 w-full rounded-2xl bg-brand-red hover:bg-brand-red-dark text-white font-black text-xs uppercase tracking-[0.2em] py-4 transition-all active:scale-[0.99]"
              >
                Vào bảng điều khiển
              </button>

              <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4 text-[11px] leading-5 text-brand-muted">
                <span className="block font-mono uppercase tracking-wider text-brand-text mb-1">Tài khoản demo</span>
                Email: <span className="text-brand-text font-mono">{CMS_ADMIN_EMAIL}</span>
                <br />
                Mật khẩu: <span className="text-brand-text font-mono">{CMS_ADMIN_PASSWORD}</span>
              </div>
            </form>
          </motion.div>
        </div>
      </section>
    </main>
  );
}

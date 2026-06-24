'use client';
import React, { useState, useEffect } from 'react';
import { GymMember, GymMembershipPlan } from '@/types';
import {
  X, Check, CreditCard, Smartphone, Banknote, Clock,
  ChevronRight, ChevronLeft, Shield, Copy, CheckCircle2, Star, Zap, Sparkles,
} from 'lucide-react';

interface PaymentGatewayModalProps {
  member: GymMember;
  plans: GymMembershipPlan[];
  onClose: () => void;
  onSuccess: (memberId: string, planName: string, amount: number) => void;
}

// ── Deterministic QR SVG ──────────────────────────────────────────────────────
function QRCodeSVG({ value, size = 120, color = '#d84332' }: { value: string; size?: number; color?: string }) {
  const N = 25;
  const cell = size / N;
  const hash = (s: string, salt: number) => {
    let h = salt;
    for (let i = 0; i < s.length; i++) h = Math.imul(31, h) + s.charCodeAt(i) | 0;
    return h;
  };
  const isZone = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
  const finderDark = (r: number, c: number): boolean => {
    for (const [or, oc] of [[0, 0], [0, N - 7], [N - 7, 0]] as [number, number][]) {
      const lr = r - or, lc = c - oc;
      if (lr < 0 || lr > 6 || lc < 0 || lc > 6) continue;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    }
    return false;
  };
  const rects: React.ReactNode[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const dark = isZone(r, c) ? finderDark(r, c) : (hash(value, r * 37 + c) & 3) > 0;
      if (dark) rects.push(
        <rect key={`${r}-${c}`} x={c * cell + 0.5} y={r * cell + 0.5}
          width={cell - 1} height={cell - 1} fill={color}
          rx={isZone(r, c) ? 0 : cell * 0.3} />
      );
    }
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} fill="white" rx="6" />
      {rects}
    </svg>
  );
}

// ── Constants ─────────────────────────────────────────────────────────────────
const METHODS = [
  { id: 'bank'    as const, label: 'Ngân hàng', icon: CreditCard,  color: '#d84332' },
  { id: 'momo'    as const, label: 'Momo',       icon: Smartphone,  color: '#ae2070' },
  { id: 'zalopay' as const, label: 'ZaloPay',    icon: Smartphone,  color: '#0068ff' },
  { id: 'cash'    as const, label: 'Tiền mặt',   icon: Banknote,    color: '#10b981' },
];
type Method = typeof METHODS[number]['id'];

const BANK = { name: 'Vietcombank', account: '1234 5678 9012 345', owner: 'NO LIMITS TRAINING' };
const MOMO = { phone: '0901 222 333', name: 'No Limits Gym' };
const ZALO = { phone: '0901 222 333', name: 'No Limits Gym' };

const PLAN_ICONS: Record<string, React.ReactNode> = {
  BLACK:     <Star     size={13} className="text-brand-red" />,
  ELITE:     <Zap      size={13} className="text-orange-400" />,
  ESSENTIAL: <Sparkles size={13} className="text-zinc-400" />,
};

// ── Main component ─────────────────────────────────────────────────────────────
export default function PaymentGatewayModal({ member, plans, onClose, onSuccess }: PaymentGatewayModalProps) {
  const defaultPlans: GymMembershipPlan[] = plans.length > 0 ? plans : [
    { id: 'ess', name: 'ESSENTIAL', price: '990,000đ',   priceNum: 990000,  durationDays: 30, benefits: ['Tập phòng tự do', 'Phòng tắm', 'Tủ đồ'] },
    { id: 'eli', name: 'ELITE',     price: '1,490,000đ', priceNum: 1490000, durationDays: 30, benefits: ['Tất cả ESSENTIAL', 'Lớp nhóm', 'Đánh giá định kỳ', 'Nước uống'] },
    { id: 'blk', name: 'BLACK',     price: '2,990,000đ', priceNum: 2990000, durationDays: 30, benefits: ['Tất cả ELITE', 'PT cá nhân 4 buổi', 'Phòng VIP', 'Spa & Sauna', 'Ưu tiên đặt lịch'] },
  ];

  const [plan,   setPlan]   = useState<GymMembershipPlan>(defaultPlans.find(p => p.name === member.packageType) ?? defaultPlans[0]);
  const [method, setMethod] = useState<Method>('bank');
  const [step,   setStep]   = useState<'select' | 'pay' | 'processing' | 'success'>(member.status === 'pending' ? 'pay' : 'select');
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const [copied, setCopied]    = useState<string | null>(null);

  const fmt        = (n: number) => n.toLocaleString('vi-VN');
  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // Countdown — only active on step 'pay' & non-cash
  useEffect(() => {
    if (step !== 'pay' || method === 'cash') return;
    const t = setInterval(() => setTimeLeft(v => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [step, method]);

  // Reset timer when method / plan changes
  useEffect(() => { setTimeLeft(15 * 60); }, [plan, method]);

  const copy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text.replace(/\s/g, ''));
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleConfirm = () => {
    setStep('processing');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSuccess(member.id, plan.name, plan.priceNum);
        onClose();
      }, 2400);
    }, 1600);
  };

  const txRef  = `${member.id.replace('-', '')}${plan.name.slice(0, 3)}`;
  const qrVal  = `${BANK.account}|${plan.priceNum}|${txRef}`;

  const planBorder = (name: string) =>
    name === 'BLACK' ? 'border-brand-red/50 shadow-[0_0_20px_rgba(216,67,50,0.16)]' :
    name === 'ELITE' ? 'border-orange-500/45 shadow-[0_0_20px_rgba(249,115,22,0.14)]' :
    'border-white/22';

  const planLabel = (name: string) =>
    name === 'BLACK' ? 'bg-brand-red/15 text-brand-red border-brand-red/40' :
    name === 'ELITE' ? 'bg-orange-500/15 text-orange-400 border-orange-500/35' :
    'bg-zinc-800 text-zinc-300 border-zinc-600';

  const CopyBtn = ({ text, k }: { text: string; k: string }) => (
    <button onClick={() => copy(text, k)} className="w-5 h-5 flex items-center justify-center text-brand-muted hover:text-brand-text transition-colors flex-shrink-0">
      {copied === k ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 luxury-modal-overlay">
      <div className="w-full max-w-lg relative rounded-3xl border border-white/10 shadow-2xl shadow-black/70 overflow-hidden"
        style={{ background: 'linear-gradient(160deg,#140e0e 0%,#0f0f0f 100%)' }}>

        {/* ── HEADER ─────────────────────────────────────────────────── */}
        <div className="luxury-profile-header px-7 pt-6 pb-5 relative">
          <button onClick={onClose}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all">
            <X size={15} />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-red/15 border border-brand-red/30 flex items-center justify-center">
              <CreditCard size={20} className="text-brand-red" />
            </div>
            <div>
              <p className="text-[9px] text-brand-muted font-mono uppercase tracking-[0.22em]">CỔNG THANH TOÁN</p>
              <h2 className="font-bebas text-2xl text-brand-text tracking-wide leading-tight">
                {member.status === 'pending' ? 'Kích Hoạt Gói Thành Viên' : 'Gia Hạn Gói Tập'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 text-xs flex-wrap">
            <span className="text-brand-muted font-semibold">{member.name}</span>
            <span className="text-white/20">•</span>
            <span className="text-brand-muted/60 font-mono">{member.id}</span>
            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
              member.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
              member.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
              'bg-brand-red/10 text-brand-red border-brand-red/30'
            }`}>
              {member.status === 'active' ? 'Đang hoạt động' : member.status === 'pending' ? 'Chờ kích hoạt' : 'Hết hạn'}
            </span>
          </div>

          {/* Step indicator — ẩn khi kích hoạt (pending bỏ qua bước chọn gói) */}
          {member.status !== 'pending' && (step === 'select' || step === 'pay') && (
            <div className="flex items-center gap-2 mt-5">
              {/* Step 1 */}
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border transition-all ${step === 'select' ? 'bg-brand-red border-brand-red text-white' : 'bg-brand-red/20 border-brand-red/40 text-brand-red'}`}>
                  {step === 'pay' ? <Check size={11} /> : '1'}
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${step === 'select' ? 'text-brand-text' : 'text-brand-red'}`}>Chọn gói</span>
              </div>
              {/* Connector */}
              <div className="flex-1 h-px bg-gradient-to-r from-brand-red/40 to-white/10 mx-1" />
              {/* Step 2 */}
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border transition-all ${step === 'pay' ? 'bg-brand-red border-brand-red text-white' : 'bg-white/5 border-white/15 text-brand-muted'}`}>
                  2
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${step === 'pay' ? 'text-brand-text' : 'text-brand-muted'}`}>Thanh toán</span>
              </div>
            </div>
          )}
        </div>

        {/* ── BODY ───────────────────────────────────────────────────── */}
        <div className="px-6 pb-6 pt-5" style={{ background: 'linear-gradient(180deg,#131313 0%,#0f0f0f 100%)' }}>

          {/* ── STEP 1: SELECT PLAN ── */}
          {step === 'select' && (
            <div className="space-y-5">
              <p className="text-[10px] text-brand-muted uppercase tracking-[0.2em] font-bold">
                {member.status === 'pending' ? 'Chọn gói bạn muốn kích hoạt' : 'Chọn gói bạn muốn gia hạn'}
              </p>

              <div className="space-y-3">
                {defaultPlans.map(p => {
                  const isActive = plan.id === p.id;
                  return (
                    <button key={p.id} onClick={() => setPlan(p)}
                      className={`w-full p-4 rounded-2xl border text-left transition-all duration-200 flex items-start gap-4 ${isActive ? planBorder(p.name) + ' bg-white/[0.04]' : 'border-white/8 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.03]'}`}>

                      {/* Radio */}
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${isActive ? 'border-brand-red bg-brand-red' : 'border-white/25'}`}>
                        {isActive && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            {PLAN_ICONS[p.name] ?? null}
                            <span className={`text-[9px] font-black tracking-widest border rounded-full px-2.5 py-0.5 ${planLabel(p.name)}`}>
                              {p.name}
                            </span>
                          </div>
                          <span className={`font-bebas text-xl tracking-wide ${isActive ? (p.name === 'BLACK' ? 'text-brand-red' : p.name === 'ELITE' ? 'text-orange-400' : 'text-brand-text') : 'text-brand-text'}`}>
                            {fmt(p.priceNum)} đ
                          </span>
                        </div>
                        {p.benefits.length > 0 && (
                          <ul className="space-y-0.5">
                            {p.benefits.slice(0, 3).map(b => (
                              <li key={b} className="text-[10px] text-brand-muted flex items-center gap-1.5">
                                <span className={`w-1 h-1 rounded-full flex-shrink-0 ${isActive ? 'bg-brand-red' : 'bg-brand-muted/40'}`} />
                                {b}
                              </li>
                            ))}
                            {p.benefits.length > 3 && (
                              <li className="text-[10px] text-brand-muted/50 italic">+{p.benefits.length - 3} quyền lợi khác</li>
                            )}
                          </ul>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Next button */}
              <button onClick={() => setStep('pay')}
                className="w-full py-3 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(216,67,50,0.30)]">
                Tiếp theo — Thanh toán <ChevronRight size={14} />
              </button>

              <button onClick={onClose}
                className="w-full py-2 border border-white/8 text-brand-muted hover:text-brand-text font-bold text-xs uppercase tracking-wider rounded-xl transition-all">
                Hủy bỏ
              </button>
            </div>
          )}

          {/* ── STEP 2: PAYMENT ── */}
          {step === 'pay' && (
            <div className="space-y-4">
              {/* Selected plan summary */}
              <div className="flex items-center justify-between bg-brand-red/8 border border-brand-red/20 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-black tracking-widest border rounded-full px-2.5 py-0.5 ${planLabel(plan.name)}`}>{plan.name}</span>
                  <span className="text-[10px] text-brand-muted">30 ngày</span>
                </div>
                <span className="font-bebas text-xl text-brand-red tracking-wide">{fmt(plan.priceNum)} đ</span>
              </div>

              {/* Method tabs */}
              <div>
                <p className="text-[10px] text-brand-muted uppercase tracking-[0.2em] font-bold mb-3">Phương thức thanh toán</p>
                <div className="grid grid-cols-4 gap-2">
                  {METHODS.map(m => {
                    const Icon = m.icon;
                    const active = method === m.id;
                    return (
                      <button key={m.id} onClick={() => setMethod(m.id)}
                        className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-[10px] font-bold uppercase tracking-wide transition-all ${active ? 'bg-white/[0.05]' : 'border-white/6 bg-white/[0.015] text-brand-muted hover:border-white/15 hover:text-brand-text'}`}
                        style={active ? { borderColor: m.color + '55', color: m.color } : {}}>
                        <Icon size={15} />{m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment detail panel */}
              <div className="rounded-2xl border border-white/8 overflow-hidden">

                {/* Bank */}
                {method === 'bank' && (
                  <div>
                    <div className="bg-black/50 p-4 space-y-3">
                      {[
                        { label: 'Ngân hàng',            value: BANK.name,           k: '' },
                        { label: 'Số tài khoản',         value: BANK.account,        k: 'acc' },
                        { label: 'Chủ tài khoản',        value: BANK.owner,          k: '' },
                        { label: 'Số tiền',              value: `${fmt(plan.priceNum)} đ`, k: 'amt' },
                        { label: 'Nội dung chuyển khoản', value: txRef,              k: 'ref' },
                      ].map(({ label, value, k }) => (
                        <div key={label} className="flex justify-between items-center gap-3">
                          <span className="text-[11px] text-brand-muted flex-shrink-0">{label}</span>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className={`text-[11px] font-mono font-semibold truncate ${label.includes('Nội dung') ? 'text-brand-red' : 'text-brand-text'}`}>{value}</span>
                            {k && <CopyBtn text={value} k={k} />}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-5 bg-black/30 p-4">
                      <div className="flex-shrink-0 p-2.5 bg-white rounded-xl shadow-lg shadow-black/50">
                        <QRCodeSVG value={qrVal} size={108} color="#d84332" />
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Clock size={13} className="text-brand-red" />
                          <span className="text-[11px] text-brand-muted">Hết hạn:</span>
                          <span className={`font-mono font-bold ${timeLeft < 60 ? 'text-brand-red animate-pulse' : 'text-brand-text'}`}>{formatTime(timeLeft)}</span>
                        </div>
                        <p className="text-[11px] text-brand-muted leading-relaxed">Quét QR bằng app ngân hàng bất kỳ</p>
                        <div className="flex items-center gap-1.5 bg-emerald-500/8 border border-emerald-500/18 rounded-xl px-2.5 py-1.5">
                          <Shield size={10} className="text-emerald-400" />
                          <span className="text-[10px] text-emerald-400">SSL 256-bit</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Momo */}
                {method === 'momo' && (
                  <div>
                    <div className="bg-black/50 p-4 space-y-3">
                      {[
                        { label: 'Số Momo',    value: MOMO.phone, k: 'mp' },
                        { label: 'Tài khoản',  value: MOMO.name,  k: '' },
                        { label: 'Số tiền',    value: `${fmt(plan.priceNum)} đ`, k: 'ma' },
                        { label: 'Lời nhắn',   value: txRef,      k: 'mr' },
                      ].map(({ label, value, k }) => (
                        <div key={label} className="flex justify-between items-center gap-3">
                          <span className="text-[11px] text-brand-muted flex-shrink-0">{label}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-mono font-semibold text-brand-text">{value}</span>
                            {k && <CopyBtn text={value} k={k} />}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-5 bg-black/30 p-4">
                      <div className="p-2.5 bg-white rounded-xl shadow-lg">
                        <QRCodeSVG value={`momo:${MOMO.phone}:${plan.priceNum}`} size={108} color="#ae2070" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold" style={{ color: '#ae2070' }}>Mở Momo → Quét QR</p>
                        <p className="text-[11px] text-brand-muted">Tự động điền số tiền</p>
                        <div className="flex items-center gap-2"><Clock size={12} style={{ color: '#ae2070' }} /><span className={`font-mono font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-brand-text'}`}>{formatTime(timeLeft)}</span></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ZaloPay */}
                {method === 'zalopay' && (
                  <div>
                    <div className="bg-black/50 p-4 space-y-3">
                      {[
                        { label: 'Số ZaloPay', value: ZALO.phone, k: 'zp' },
                        { label: 'Tài khoản',  value: ZALO.name,  k: '' },
                        { label: 'Số tiền',    value: `${fmt(plan.priceNum)} đ`, k: 'za' },
                      ].map(({ label, value, k }) => (
                        <div key={label} className="flex justify-between items-center gap-3">
                          <span className="text-[11px] text-brand-muted flex-shrink-0">{label}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-mono font-semibold text-brand-text">{value}</span>
                            {k && <CopyBtn text={value} k={k} />}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-5 bg-black/30 p-4">
                      <div className="p-2.5 bg-white rounded-xl shadow-lg">
                        <QRCodeSVG value={`zalopay:${ZALO.phone}:${plan.priceNum}`} size={108} color="#0068ff" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold" style={{ color: '#0068ff' }}>Mở ZaloPay → Quét QR</p>
                        <p className="text-[11px] text-brand-muted">Tự động điền số tiền</p>
                        <div className="flex items-center gap-2"><Clock size={12} style={{ color: '#0068ff' }} /><span className={`font-mono font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-brand-text'}`}>{formatTime(timeLeft)}</span></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cash */}
                {method === 'cash' && (
                  <div className="p-6 text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto">
                      <Banknote size={26} className="text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="font-bebas text-2xl text-brand-text tracking-wide">Thanh toán tại quầy</h4>
                      <p className="text-[11px] text-brand-muted mt-1">Hội viên nộp tiền mặt trực tiếp tại lễ tân</p>
                    </div>
                    <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-2xl py-3">
                      <p className="text-[10px] text-brand-muted uppercase tracking-wider">Số tiền cần thu</p>
                      <p className="font-bebas text-4xl text-emerald-400 tracking-wide mt-0.5">{fmt(plan.priceNum)} đ</p>
                    </div>
                    <p className="text-[11px] text-brand-muted leading-relaxed">Sau khi thu xong, bấm <strong className="text-brand-text">Xác nhận đã thu</strong> để gia hạn tự động</p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button onClick={() => setStep('select')}
                  className="px-3 py-2.5 border border-white/10 text-brand-muted hover:text-brand-text hover:border-white/20 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1">
                  <ChevronLeft size={13} /> Quay lại
                </button>
                <button onClick={handleConfirm}
                  disabled={timeLeft === 0 && method !== 'cash'}
                  className={`flex-1 py-2.5 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 ${
                    timeLeft === 0 && method !== 'cash'
                      ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      : 'bg-brand-red hover:bg-brand-red-dark text-white shadow-[0_4px_20px_rgba(216,67,50,0.28)]'
                  }`}>
                  {method === 'cash'
                    ? <><Check size={14} /> Xác nhận đã thu tiền</>
                    : <><ChevronRight size={14} /> Xác nhận đã chuyển khoản</>}
                </button>
              </div>
            </div>
          )}

          {/* ── PROCESSING ── */}
          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-14 space-y-5">
              <div className="w-16 h-16 rounded-full border-4 border-white/10 border-t-brand-red animate-spin" />
              <div className="text-center">
                <p className="text-brand-text font-semibold">Đang xác minh giao dịch...</p>
                <p className="text-xs text-brand-muted mt-1 font-mono">Mã GD: {txRef}</p>
              </div>
            </div>
          )}

          {/* ── SUCCESS ── */}
          {step === 'success' && (
            <div className="flex flex-col items-center justify-center py-10 space-y-5">
              <div className="w-24 h-24 rounded-full bg-emerald-500/12 border-2 border-emerald-500/40 flex items-center justify-center">
                <CheckCircle2 size={44} className="text-emerald-400" />
              </div>
              <div className="text-center space-y-1.5">
                <h3 className="font-bebas text-3xl text-brand-text tracking-wide">Thanh toán thành công!</h3>
                <p className="text-sm text-brand-muted">Gói <strong className="text-brand-text">{plan.name}</strong> đã kích hoạt cho <strong className="text-brand-text">{member.name}</strong></p>
                <p className="text-xs text-emerald-400 font-mono">+{fmt(plan.priceNum)} đ đã ghi nhận doanh thu</p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

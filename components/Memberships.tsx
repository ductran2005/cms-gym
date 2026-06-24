/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GymMembershipPlan, GymMember } from '@/types';
import { Edit2, Plus, Check, X, Clock } from 'lucide-react';

const formatDuration = (days: number) => {
  if (days === 365) return '1 năm';
  if (days === 180) return '6 tháng';
  if (days === 90)  return '3 tháng';
  if (days === 60)  return '2 tháng';
  if (days === 30)  return '1 tháng';
  if (days % 30 === 0) return `${days / 30} tháng`;
  return `${days} ngày`;
};

interface MembershipsProps {
  plans: GymMembershipPlan[];
  members: GymMember[];
  onUpdatePlan: (updatedPlan: GymMembershipPlan) => void;
  onAddPlan: (newPlan: GymMembershipPlan) => void;
}

export default function Memberships({
  plans,
  members,
  onUpdatePlan,
  onAddPlan
}: MembershipsProps) {
  const [editingPlan, setEditingPlan] = useState<GymMembershipPlan | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    priceNum: 0,
    durationDays: 30,
    benefits: [] as string[]
  });
  
  const [benefitInput, setBenefitInput] = useState('');
  const [selectedPlanSubscribers, setSelectedPlanSubscribers] = useState<GymMembershipPlan | null>(null);

  const handleOpenEditModal = (plan: GymMembershipPlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      price: plan.price,
      priceNum: plan.priceNum,
      durationDays: plan.durationDays ?? 30,
      benefits: [...plan.benefits]
    });
    setBenefitInput('');
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingPlan(null);
    setFormData({
      name: '',
      price: '0đ',
      priceNum: 0,
      durationDays: 30,
      benefits: []
    });
    setBenefitInput('');
    setIsModalOpen(true);
  };

  const handleAddBenefit = () => {
    if (benefitInput.trim()) {
      setFormData({
        ...formData,
        benefits: [...formData.benefits, benefitInput.trim()]
      });
      setBenefitInput('');
    }
  };

  const handleRemoveBenefit = (index: number) => {
    setFormData({
      ...formData,
      benefits: formData.benefits.filter((_, idx) => idx !== index)
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || formData.priceNum <= 0) {
      alert("Vui lòng điền đủ Tên gói, Giá hiển thị và Số tiền quy chuẩn!");
      return;
    }

    if (editingPlan) {
      const updated: GymMembershipPlan = {
        ...editingPlan,
        name: formData.name.toUpperCase(),
        price: formData.price,
        priceNum: formData.priceNum,
        durationDays: formData.durationDays,
        benefits: formData.benefits
      };
      onUpdatePlan(updated);
    } else {
      const newPlan: GymMembershipPlan = {
        id: `PLAN-${Math.floor(100 + Math.random() * 900)}`,
        name: formData.name.toUpperCase(),
        price: formData.price,
        priceNum: formData.priceNum,
        durationDays: formData.durationDays,
        benefits: formData.benefits
      };
      onAddPlan(newPlan);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-bebas text-5xl tracking-wider text-brand-text">Các Gói Hội Viên</h1>
          <p className="text-sm text-brand-muted">Kế hoạch thẻ hội viên cao cấp và đặc quyền đi kèm phục vụ nhu cầu tập luyện đẳng cấp.</p>
        </div>

        <button 
          onClick={handleOpenAddModal}
          className="bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase px-5 py-3 tracking-wider flex items-center gap-1.5 transition-all duration-300"
          id="plan-add-btn"
        >
          <Plus size={15} /> Tạo thiết kế gói mới
        </button>
      </div>

      {/* Plans list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => {
          // Count subscribers to this package plan
          const planSubscribers = members.filter(m => m.packageType.toUpperCase() === plan.name.toUpperCase());
          const activeSubs = planSubscribers.filter(m => m.status === 'active').length;

          return (
            <div 
              key={plan.id} 
              className={`bg-gradient-to-br from-[#121212] to-[#090909] border relative p-8 flex flex-col justify-between transition-all duration-300 rounded-sm ${
                plan.name === 'BLACK' 
                  ? 'border-brand-red/40 ring-1 ring-brand-red/20 shadow-2xl shadow-brand-red/5' 
                  : 'border-white/5 hover:border-white/15'
              }`}
            >
              {plan.name === 'BLACK' && (
                <div className="absolute top-0 right-6 -translate-y-1/2 bg-brand-red font-bold text-white text-[9px] uppercase tracking-widest px-3 py-1 font-mono rounded-full shadow-lg">
                  Lựa chọn đỉnh cao VIP
                </div>
              )}

              <div>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="font-bebas text-5xl tracking-wide text-brand-text mb-1">{plan.name}</h2>
                    <span className="text-[10px] text-brand-muted uppercase tracking-[0.2em] font-mono">CODE: {plan.id}</span>
                  </div>
                  <button 
                    onClick={() => handleOpenEditModal(plan)}
                    className="p-1.5 text-brand-muted hover:text-brand-red hover:bg-white/5 border border-transparent hover:border-white/10 rounded-xs transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>

                <div className="flex items-end justify-between mb-6 pb-6 border-b border-white/5">
                  <span className="font-mono text-3xl font-black text-brand-red tracking-tight">{plan.price}</span>
                  <span className="flex items-center gap-1.5 text-[11px] font-bold font-mono text-brand-muted bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                    <Clock size={11} className="text-brand-red" />
                    {formatDuration(plan.durationDays ?? 30)}
                  </span>
                </div>

                <ul className="space-y-3.5 mb-8 text-sm">
                  {plan.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-brand-muted text-[13px] leading-relaxed">
                      <span className="text-brand-red mt-1 flex-shrink-0">
                        <Check size={14} strokeWidth={3} />
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom Subscriber Stats & Quick Actions */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
                <div className="font-mono text-xs">
                  <span className="text-brand-muted block text-[10px] uppercase font-bold tracking-wider">Hội viên đăng ký</span>
                  <span className="text-brand-text font-bold">{planSubscribers.length} hội viên</span> 
                  <span className="text-emerald-500 text-[10px] ml-1.5">({activeSubs} Đang hoạt động)</span>
                </div>

                <button 
                  onClick={() => setSelectedPlanSubscribers(plan)}
                  className="px-3.5 py-2 border border-white/10 text-brand-text hover:border-brand-red font-mono text-[10px] uppercase tracking-wider bg-black/40 hover:bg-brand-red/10 transition-all rounded-xs"
                >
                  Chi tiết hội viên
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Plan design / edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="border border-white/10 p-6 md:p-8 max-w-md w-full relative rounded-3xl shadow-2xl shadow-black/60" style={{background:'linear-gradient(160deg,#161212 0%,#111 100%)'}}>
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all"
            >
              <X size={20} />
            </button>

            <h2 className="font-bebas text-4xl tracking-wider text-brand-text mb-2">
              {editingPlan ? 'Điều chỉnh gói hội viên' : 'Thiết kế gói dịch vụ'}
            </h2>
            <div className="luxury-sep mb-6" />

            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-sm">
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Tên thẻ hội viên *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="PLATINUM / Gói Gold" 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value.toUpperCase()})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Giá hiển thị (Chuẩn) *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="1.990.000đ" 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Số tiền quy ước (VND) *</label>
                  <input 
                    type="number" 
                    required 
                    placeholder="1990000" 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                    value={formData.priceNum || ''}
                    onChange={(e) => setFormData({...formData, priceNum: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Thời hạn sử dụng *</label>
                <select
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={formData.durationDays}
                  onChange={(e) => setFormData({...formData, durationDays: parseInt(e.target.value)})}
                >
                  <option value={30}>1 tháng (30 ngày)</option>
                  <option value={60}>2 tháng (60 ngày)</option>
                  <option value={90}>3 tháng (90 ngày)</option>
                  <option value={180}>6 tháng (180 ngày)</option>
                  <option value={365}>1 năm (365 ngày)</option>
                </select>
              </div>

              {/* Dynamic Benefits customizer */}
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Đặc quyền hội viên</label>
                <div className="flex gap-2 mb-2">
                  <input 
                    type="text" 
                    placeholder="VD: Locker cá nhân, gửi xe riêng..." 
                    className="flex-1 bg-brand-bg border border-white/10 p-2 text-xs text-brand-text focus:outline-none focus:border-brand-red"
                    value={benefitInput}
                    onChange={(e) => setBenefitInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddBenefit();
                      }
                    }}
                  />
                  <button 
                    type="button" 
                    onClick={handleAddBenefit}
                    className="px-3 py-2 bg-brand-red text-white text-xs font-bold uppercase hover:bg-brand-red-dark"
                  >
                    Thêm
                  </button>
                </div>

                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {formData.benefits.length === 0 ? (
                    <span className="text-xs text-brand-muted italic">Chưa thiết lập đặc quyền nào.</span>
                  ) : (
                    formData.benefits.map((b, idx) => (
                      <div key={`${b}-${idx}`} className="flex justify-between items-center bg-white/5 py-1 px-2.5 rounded-xs border border-white/5">
                        <span className="text-xs text-brand-text">{b}</span>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveBenefit(idx)}
                          className="text-brand-muted hover:text-brand-red text-xs font-bold"
                        >
                          Xóa
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 border border-white/10 text-brand-text font-bold text-xs uppercase"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase"
                >
                  Lưu thiết kế
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Plan Subscribers Details Modal */}
      {selectedPlanSubscribers && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="border border-white/10 p-6 md:p-8 max-w-md w-full relative rounded-3xl shadow-2xl shadow-black/60" style={{background:'linear-gradient(160deg,#161212 0%,#111 100%)'}}>
            <button
              onClick={() => setSelectedPlanSubscribers(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all"
            >
              <X size={20} />
            </button>

            <h2 className="font-bebas text-4xl tracking-wider text-brand-text mb-1">
              Thành viên thẻ {selectedPlanSubscribers.name}
            </h2>
            <p className="text-xs text-brand-muted mb-4 font-mono">
              Tổng số lượng đăng ký: {members.filter(m => m.packageType.toUpperCase() === selectedPlanSubscribers.name.toUpperCase()).length} hội viên
            </p>
            <div className="luxury-sep mb-4" />

            <div className="space-y-3 font-sans max-h-64 overflow-y-auto pr-2">
              {members.filter(m => m.packageType.toUpperCase() === selectedPlanSubscribers.name.toUpperCase()).length === 0 ? (
                <div className="text-brand-muted italic text-xs py-4 text-center">
                  Chưa có hội viên nào ghi danh phân khúc này.
                </div>
              ) : (
                members.filter(m => m.packageType.toUpperCase() === selectedPlanSubscribers.name.toUpperCase()).map(m => (
                  <div key={m.id} className="bg-brand-bg/60 border border-white/5 p-3 flex justify-between items-center rounded-xs hover:border-brand-red/10">
                    <div>
                      <span className="block font-semibold text-brand-text text-sm">{m.name}</span>
                      <span className="text-[10px] text-brand-muted font-mono">{m.phone}</span>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] uppercase font-bold border rounded-full ${
                      m.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' :
                      m.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                      'bg-white/10 text-brand-muted border-white/10'
                    }`}>
                      {m.status === 'active' ? 'Hoạt động' : m.status === 'pending' ? 'Chờ kích hoạt' : 'Hết hạn'}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setSelectedPlanSubscribers(null)}
                className="px-4 py-2 border border-white/10 hover:border-brand-red/30 hover:bg-white/5 font-bold uppercase text-xs tracking-wider text-brand-text"
              >
                Đóng danh sách
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

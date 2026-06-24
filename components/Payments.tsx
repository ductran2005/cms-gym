/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PaymentTransaction, GymMember } from '@/types';
import { DollarSign, Plus, Search, Receipt, Landmark, X } from 'lucide-react';

interface PaymentsProps {
  payments: PaymentTransaction[];
  members: GymMember[];
  onAddPayment: (newPayment: PaymentTransaction) => void;
}

export default function Payments({
  payments,
  members,
  onAddPayment
}: PaymentsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    memberId: '',
    packageName: '',
    amount: 1490000,
    type: 'Membership Renewal' as any,
    paymentMethod: 'Bank Transfer' as any
  });

  const filteredPayments = payments.filter(pay => {
    const matchesSearch = 
      pay.memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.packageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedType === 'ALL' || pay.type === selectedType;

    return matchesSearch && matchesType;
  });

  const totalCollected = filteredPayments.reduce((acc, current) => acc + current.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.packageName || formData.amount <= 0) {
      alert("Vui lòng nhập đủ thông tin giao dịch, chọn hội viên và số tiền hợp lệ!");
      return;
    }

    const member = members.find(m => m.id === formData.memberId);
    if (!member) return;

    const newTrx: PaymentTransaction = {
      id: `TRX-${Math.floor(100 + Math.random() * 900)}`,
      memberId: member.id,
      memberName: member.name,
      packageName: formData.packageName,
      amount: formData.amount,
      date: new Date().toISOString().split('T')[0],
      type: formData.type,
      paymentMethod: formData.paymentMethod
    };

    onAddPayment(newTrx);
    setIsModalOpen(false);
    
    alert(`Đã ghi nhận thanh toán ${formData.amount.toLocaleString('vi-VN')} đ của hội viên ${member.name} vào doanh số hệ thống thành công!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-bebas text-5xl tracking-wider text-brand-text">Quản Lý Doanh Thu & Hóa Đơn</h1>
          <p className="text-sm text-brand-muted">Giám sát dòng tiền, giao dịch mua bán gói tập hội viên và đăng ký gói huấn luyện PT cá nhân.</p>
        </div>

        <button 
          onClick={() => {
            setIsModalOpen(true);
            setFormData({
              memberId: members[0]?.id || '',
              packageName: 'ELITE Package Renewal',
              amount: 1490000,
              type: 'Membership Renewal',
              paymentMethod: 'Bank Transfer'
            });
          }}
          className="bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase px-5 py-3 tracking-wider flex items-center gap-1.5 transition-all duration-300"
          id="payment-add-btn"
        >
          <Plus size={15} /> Ghi nhận doanh thu mới
        </button>
      </div>

      {/* Stats summaries */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#0b0b0b] border border-white/10 p-5 rounded-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] text-brand-muted uppercase font-bold tracking-widest block font-mono">Doanh thu thống kê</span>
            <span className="font-bebas text-4xl text-brand-text">{totalCollected.toLocaleString('vi-VN')} đ</span>
          </div>
          <span className="p-3 bg-brand-red/10 border border-brand-red/20 text-brand-red">
            <DollarSign size={20} />
          </span>
        </div>

        <div className="bg-[#0b0b0b] border border-white/10 p-5 rounded-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] text-brand-muted uppercase font-bold tracking-widest block font-mono">Phiên giao dịch lọc</span>
            <span className="font-bebas text-4xl text-brand-text">{filteredPayments.length} Giao dịch</span>
          </div>
          <span className="p-3 bg-white/5 border border-white/10 text-brand-muted">
            <Receipt size={20} />
          </span>
        </div>

        <div className="bg-[#0b0b0b] border border-white/10 p-5 rounded-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] text-brand-muted uppercase font-bold tracking-widest block font-mono">Giá giao dịch trung bình</span>
            <span className="font-bebas text-4xl text-brand-text">
              {filteredPayments.length > 0 
                ? Math.round(totalCollected / filteredPayments.length).toLocaleString('vi-VN') 
                : 0} đ
            </span>
          </div>
          <span className="p-3 bg-white/5 border border-white/10 text-[#91816a]">
            <Landmark size={20} />
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-brand-card border border-white/5 p-4 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" size={16} />
          <input 
            type="text"
            className="w-full bg-brand-bg border border-white/10 pl-10 pr-4 py-2.5 text-sm text-brand-text placeholder-brand-muted/70 focus:outline-none focus:border-brand-red transition-all"
            placeholder="Tìm theo tên hội viên, hóa đơn hoặc gói mua..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-3 items-center">
          <span className="text-xs text-brand-muted font-bold font-mono uppercase flex items-center gap-1">
            Chuyển loại:
          </span>
          
          <select 
            className="bg-brand-bg border border-white/10 px-3 py-2 text-xs text-brand-text focus:outline-none focus:border-brand-red rounded-xs"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="ALL">Tất cả giao dịch</option>
            <option value="Membership Renewal">Gia hạn gói tập</option>
            <option value="PT Session">Gói huấn luyện PT</option>
            <option value="Registration">Lệ phí phát thẻ ban đầu</option>
          </select>
        </div>
      </div>

      {/* Transactions list */}
      <div className="bg-brand-card border border-white/10 rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">HÓA ĐƠN ID</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">HỘI VIÊN</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">GÓI MUA / SẢN PHẨM</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">NGÀY THU</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">HÌNH THỨC</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">PHÂN LOẠI</th>
                <th className="font-mono text-right font-extrabold text-[#706960] text-[10px] tracking-widest p-4 pr-6">THÀNH TIỀN (VND)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-brand-muted text-sm font-sans italic">
                    Không có bản ghi giao dịch nào khớp với bộ lọc bạn chọn.
                  </td>
                </tr>
              ) : (
                [...filteredPayments].reverse().map(pay => (
                  <tr key={pay.id} className="hover:bg-white/[0.01] transition-all">
                    <td className="p-4 font-mono text-xs text-brand-red font-bold">{pay.id}</td>
                    <td className="p-4">
                      <div className="text-sm font-semibold text-brand-text">{pay.memberName}</div>
                      <div className="text-xs text-brand-muted font-mono mt-0.5">{pay.memberId}</div>
                    </td>
                    <td className="p-4 text-sm text-brand-text font-medium">{pay.packageName}</td>
                    <td className="p-4 text-sm text-brand-muted font-mono">
                      {pay.date.split('-').reverse().join('/')}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-zinc-900 border border-white/10 text-brand-muted text-xs font-mono rounded-xs">
                        {pay.paymentMethod === 'Bank Transfer' ? 'Chuyển khoản' : pay.paymentMethod === 'Card' ? 'Thẻ POS' : pay.paymentMethod === 'Cash' ? 'Tiền mặt' : pay.paymentMethod}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase border rounded-full ${
                        pay.type === 'Membership Renewal' ? 'bg-brand-red/10 text-brand-red border-brand-red/20' :
                        pay.type === 'PT Session' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                        'bg-zinc-800 text-zinc-300 border-zinc-700'
                      }`}>
                        {pay.type === 'Membership Renewal' ? 'Thẻ hội viên' : 
                         pay.type === 'PT Session' ? 'Khóa PT' : 'Ghi danh ban đầu'}
                      </span>
                    </td>
                    <td className="p-4 text-right pr-6 font-mono font-bold text-brand-text">
                      {pay.amount.toLocaleString('vi-VN')} đ
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record payment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="border border-white/10 p-6 md:p-8 max-w-md w-full relative rounded-3xl shadow-2xl shadow-black/60" style={{background:'linear-gradient(160deg,#161212 0%,#111 100%)'}}>
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all"
            >
              <X size={20} />
            </button>
            
            <h2 className="font-bebas text-4xl tracking-wider text-brand-text mb-2">Ghi nhận doanh thu</h2>
            <p className="text-xs text-brand-muted mb-4">Gia tăng số liệu doanh số mua hàng hoặc gia hạn trực tiếp tại trung tâm.</p>
            <div className="luxury-sep mb-6" />

            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-sm">
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Hội viên trả tiền *</label>
                <select 
                  required
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={formData.memberId}
                  onChange={(e) => setFormData({...formData, memberId: e.target.value})}
                >
                  <option value="">-- Chọn Hội Viên --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.id} - Thẻ {m.packageType})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Nội dung / Sản phẩm giao dịch *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="Gia hạn gói BLACK 30 ngày / Mua nước uống giải khát" 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={formData.packageName}
                  onChange={(e) => setFormData({...formData, packageName: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Phân loại</label>
                  <select 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value as any})}
                  >
                    <option value="Membership Renewal">Gia hạn gói tập</option>
                    <option value="PT Session">Khóa huấn luyện PT</option>
                    <option value="Registration">Lệ phí phát thẻ ban đầu</option>
                  </select>
                </div>
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Hình thức thu</label>
                  <select 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({...formData, paymentMethod: e.target.value as any})}
                  >
                    <option value="Bank Transfer">Chuyển khoản</option>
                    <option value="Card">Thẻ POS</option>
                    <option value="Cash">Tiền mặt</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Thỏa thuận Số tiền (VND) *</label>
                <input 
                  type="number" 
                  required 
                  placeholder="2990000" 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({...formData, amount: parseInt(e.target.value) || 0})}
                />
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
                  Xác nhận giao dịch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

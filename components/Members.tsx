/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckInRecord, GymMember, GymMembershipPlan, PaymentTransaction } from '@/types';
import { Search, Plus, Filter, Edit2, Trash2, RotateCcw, X, CalendarDays, Clock3, UserCheck, Mail, Phone, CreditCard } from 'lucide-react';
import PaymentGatewayModal from './PaymentGatewayModal';

interface MembersProps {
  members: GymMember[];
  plans: GymMembershipPlan[];
  checkIns: CheckInRecord[];
  payments: PaymentTransaction[];
  onAddMember: (newMember: GymMember) => void;
  onUpdateMember: (updatedMember: GymMember) => void;
  onDeleteMember: (id: string) => void;
  onRecordRenewal: (memberId: string, planName: string, amount: number) => void;
}

export default function Members({
  members,
  plans,
  checkIns,
  payments,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onRecordRenewal
}: MembersProps) {
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPackage, setSelectedPackage] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<GymMember | null>(null);
  const [selectedProfileMember, setSelectedProfileMember] = useState<GymMember | null>(null);
  const [paymentGatewayMember, setPaymentGatewayMember] = useState<GymMember | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    packageType: 'ESSENTIAL',
    gender: 'Nam',
    notes: '',
    expiredDate: '',
    status: 'pending' as 'active' | 'expired' | 'pending'
  });

  // Filter members
  const filteredMembers = members.filter(member => {
    const matchesSearch = 
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.phone.includes(searchQuery) ||
      member.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPackage = selectedPackage === 'ALL' || member.packageType === selectedPackage;
    const matchesStatus = selectedStatus === 'ALL' || member.status === selectedStatus;

    return matchesSearch && matchesPackage && matchesStatus;
  });

  const getRecentCheckInsByMember = (memberId: string) => (
    checkIns
      .filter((record) => record.memberId === memberId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 1)
  );

  const getAllCheckInsByMember = (memberId: string) => (
    checkIns
      .filter((record) => record.memberId === memberId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  );

  const getPaymentsByMember = (memberId: string) => (
    payments
      .filter((payment) => payment.memberId === memberId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  );

  const recentCheckIns = [...checkIns]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 12);

  const formatCheckInDate = (timestamp: string) => {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return '--/--/----';

    return date.toLocaleDateString('vi-VN');
  };

  const handleOpenAddModal = () => {
    setEditingMember(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      packageType: 'ESSENTIAL',
      gender: 'Nam',
      notes: '',
      expiredDate: new Date().toISOString().split('T')[0],
      status: 'pending'
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (member: GymMember) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      phone: member.phone,
      email: member.email || '',
      packageType: member.packageType,
      gender: member.gender || 'Nam',
      notes: member.notes || '',
      expiredDate: member.expiredDate,
      status: member.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert("Vui lòng điền đủ Tên và Số điện thoại!");
      return;
    }

    if (editingMember) {
      // Update
      const updated: GymMember = {
        ...editingMember,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        packageType: formData.packageType,
        gender: formData.gender,
        notes: formData.notes,
        expiredDate: formData.expiredDate,
        status: formData.status === 'pending' ? 'pending' : (new Date(formData.expiredDate) > new Date() ? 'active' : 'expired')
      };
      onUpdateMember(updated);
    } else {
      // Add
      const newId = `MEM-${Math.floor(100 + Math.random() * 900)}`;
      const newMemberObj: GymMember = {
        id: newId,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        packageType: formData.packageType,
        gender: formData.gender,
        notes: formData.notes,
        expiredDate: formData.expiredDate,
        status: 'pending',
        joinDate: new Date().toISOString().split('T')[0]
      };

      onAddMember(newMemberObj);
    }

    setIsModalOpen(false);
  };

  const handlePaymentSuccess = (memberId: string, planName: string, amount: number) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    const matchingPlan = plans.find(p => p.name.toUpperCase() === planName.toUpperCase());
    const durationDays = matchingPlan ? (matchingPlan.benefits.length > 0 ? 30 : 30) : 30;
    const baseDate = new Date(member.expiredDate) > new Date() ? new Date(member.expiredDate) : new Date();
    baseDate.setDate(baseDate.getDate() + durationDays);
    onUpdateMember({ ...member, status: 'active', expiredDate: baseDate.toISOString().split('T')[0] });
    onRecordRenewal(memberId, `${planName} Membership Renewal`, amount);
    setPaymentGatewayMember(null);
  };

  const handleOpenExpiredDatePicker = () => {};

  return (
    <div className="space-y-6">
      {/* Tab Header with visual styling */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-bebas text-5xl tracking-wider text-brand-text">Quản Lý Hội Viên</h1>
          <p className="text-sm text-brand-muted">Theo dõi thông tin chi tiết, trạng thái gia hạn, lịch sử rèn luyện của hội viên.</p>
        </div>
        
        <button 
          onClick={handleOpenAddModal}
          className="bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase px-5 py-3 tracking-wider flex items-center gap-2 transform active:scale-95 transition-transform"
        >
          <Plus size={16} /> Thêm hội viên mới
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-brand-card border border-white/5 p-4 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" size={16} />
          <input 
            type="text"
            className="w-full bg-brand-bg border border-white/10 pl-10 pr-4 py-2.5 text-sm text-brand-text placeholder-brand-muted/70 focus:outline-none focus:border-brand-red transition-all"
            placeholder="Tìm theo tên, ID, hoặc số điện thoại..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <span className="text-xs text-brand-muted font-bold font-mono uppercase flex items-center gap-1">
            <Filter size={12} /> Bộ lọc:
          </span>
          
          <select 
            className="bg-brand-bg border border-white/10 px-3 py-2 text-xs text-brand-text focus:outline-none focus:border-brand-red rounded-xs"
            value={selectedPackage}
            onChange={(e) => setSelectedPackage(e.target.value)}
          >
            <option value="ALL">Tất cả gói tập</option>
            <option value="BLACK">BLACK (VIP)</option>
            <option value="ELITE">ELITE (Trung cấp)</option>
            <option value="ESSENTIAL">ESSENTIAL (Phổ thông)</option>
          </select>

          <select 
            className="bg-brand-bg border border-white/10 px-3 py-2 text-xs text-brand-text focus:outline-none focus:border-brand-red rounded-xs"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="expired">Hết hạn</option>
            <option value="pending">Chờ kích hoạt</option>
          </select>
        </div>
      </div>

      {/* Table Data */}
      <div className="bg-brand-card border border-white/10 rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">HỘI VIÊN</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">PHÂN KHÚC</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">SỐ ĐIỆN THOẠI</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">EMAIL</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">NGÀY HẾT HẠN</th>
                <th className="font-mono text-left font-extrabold text-[#706960] text-[10px] tracking-widest p-4">TRẠNG THÁI</th>
                <th className="font-mono text-right font-extrabold text-[#706960] text-[10px] tracking-widest p-4 pr-6">THAO TÁC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-brand-muted text-sm font-sans italic">
                    Không tìm thấy hội viên nào khớp với bộ lọc bạn chọn.
                  </td>
                </tr>
              ) : (
                filteredMembers.map(member => (
                  <tr
                    key={member.id}
                    onClick={() => setSelectedProfileMember(member)}
                    className="hover:bg-white/[0.03] cursor-pointer transition-all duration-150"
                    title="Bấm để xem full profile"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3 text-left">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bebas text-brand-text font-bold text-base border ${
                          member.status === 'expired'
                            ? 'bg-zinc-800 border-zinc-700/50'
                            : member.status === 'pending'
                            ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                            : 'bg-brand-red/10 border-brand-red/20 text-brand-red'
                        }`}>
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-brand-text">{member.name}</div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {getRecentCheckInsByMember(member.id).length === 0 ? (
                              <span className="text-[10px] italic text-brand-muted">Chưa có check-in</span>
                            ) : (
                              getRecentCheckInsByMember(member.id).map((record) => (
                                <span
                                  key={record.id}
                                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[9px] font-mono text-brand-muted"
                                >
                                  <Clock3 size={10} className="text-brand-red" />
                                  <strong className="text-brand-text">{record.timeString}</strong>
                                  {formatCheckInDate(record.timestamp)}
                                </span>
                              ))
                            )}
                          </div>
                          <div className="text-xs text-brand-muted font-mono flex items-center gap-1.5 mt-0.5">
                            <span>{member.id}</span>
                            <span>•</span>
                            <span>{member.gender || 'Bảo mật'}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 text-[10px] font-black tracking-widest border rounded-full ${
                        member.packageType === 'BLACK' ? 'bg-brand-red/10 text-brand-red border-brand-red/30' :
                        member.packageType === 'ELITE' ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' :
                        'bg-zinc-800 text-zinc-300 border-zinc-700'
                      }`}>
                        {member.packageType}
                      </span>
                    </td>
                    <td className="p-4 text-sm font-mono text-brand-muted">{member.phone}</td>
                    <td className="p-4 text-sm text-brand-muted/80 font-sans">{member.email || '-'}</td>
                    <td className="p-4 text-sm font-mono text-brand-muted">
                      {member.expiredDate.split('-').reverse().join('/')}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 text-[10px] uppercase tracking-wider font-extrabold border rounded-full ${
                        member.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          : member.status === 'pending'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-brand-red/10 text-brand-red border-brand-red/30 animated-pulse'
                      }`}>
                        {member.status === 'active' ? 'Đang hoạt động' : member.status === 'pending' ? 'Chờ kích hoạt' : 'Hết hạn'}
                      </span>
                    </td>
                    <td className="p-4 text-right pr-6 space-x-2">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          setPaymentGatewayMember(member);
                        }}
                        className={`px-2.5 py-1.5 border text-[11px] font-bold uppercase transition-all duration-300 inline-flex items-center gap-1 rounded-xl ${
                          member.status === 'pending'
                            ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 hover:bg-amber-500/20'
                            : 'bg-zinc-900 border-white/10 hover:border-brand-red text-brand-text hover:text-brand-red'
                        }`}
                        title={member.status === 'pending' ? 'Kích hoạt gói tập cho hội viên' : 'Gia hạn gói tập cho hội viên'}
                      >
                        <RotateCcw size={10} /> {member.status === 'pending' ? 'Kích hoạt' : 'Gia hạn'}
                      </button>
                      <button 
                        onClick={(event) => {
                          event.stopPropagation();
                          handleOpenEditModal(member);
                        }}
                        className="p-1.5 text-brand-muted hover:text-brand-text hover:bg-white/5 border border-transparent hover:border-white/10 transition-all rounded-xs inline-flex"
                        title="Chỉnh sửa hội viên"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button 
                        onClick={(event) => {
                          event.stopPropagation();
                          if (confirm(`Bạn có chắc chắn muốn xóa hội viên "${member.name}"?`)) {
                            onDeleteMember(member.id);
                          }
                        }}
                        className="p-1.5 text-brand-muted hover:text-brand-red hover:bg-brand-red/10 border border-transparent hover:border-brand-red/30 transition-all rounded-xs inline-flex"
                        title="Xóa hội viên"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <section className="hidden bg-brand-card border border-white/10 p-5 md:p-6 rounded-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <UserCheck size={18} className="text-brand-red" />
              <h2 className="font-bebas text-3xl tracking-wider text-brand-text">Lịch sử check-in liên tục</h2>
            </div>
            <p className="text-xs text-brand-muted mt-1">
              Theo dõi các lượt vào phòng mới nhất của hội viên theo thời gian thực.
            </p>
          </div>
          <span className="border border-white/10 bg-black/30 px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-brand-muted">
            {recentCheckIns.length} lượt gần nhất
          </span>
        </div>

        {recentCheckIns.length === 0 ? (
          <div className="border border-white/5 bg-brand-bg/50 p-6 text-center text-sm text-brand-muted">
            Chưa có lịch sử check-in nào.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {recentCheckIns.map((record) => (
              <div
                key={record.id}
                className="bg-brand-bg/60 border border-white/5 hover:border-brand-red/20 p-4 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-brand-text truncate">{record.memberName}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-mono text-brand-muted">
                      <span>{record.memberId}</span>
                      <span className="text-brand-red">{record.memberPackage}</span>
                    </div>
                  </div>
                  <span className="shrink-0 border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-emerald-400">
                    {record.method}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                  <span className="flex items-center gap-1.5 font-mono text-brand-text">
                    <Clock3 size={13} className="text-brand-red" />
                    {record.timeString}
                  </span>
                  <span className="font-mono text-brand-muted">{formatCheckInDate(record.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="border border-white/10 p-6 md:p-8 max-w-lg w-full relative rounded-3xl shadow-2xl shadow-black/60" style={{background:'linear-gradient(160deg,#161212 0%,#111 100%)'}}>
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all"
            >
              <X size={14} />
            </button>

            <h2 className="font-bebas text-4xl tracking-wider text-brand-text mb-2">
              {editingMember ? 'Sửa thông tin hội viên' : 'Thêm hội viên mới'}
            </h2>
            <div className="luxury-sep mb-6" />

            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Họ & Tên *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Nguyễn Văn A" 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Số điện thoại *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="09xx xxx xxx" 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Email</label>
                  <input 
                    type="email" 
                    placeholder="example@mail.com" 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Giới tính</label>
                  <select 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Gói thành viên</label>
                  <select 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                    value={formData.packageType}
                    onChange={(e) => setFormData({...formData, packageType: e.target.value})}
                  >
                    <option value="ESSENTIAL">ESSENTIAL (899k / Tháng)</option>
                    <option value="ELITE">ELITE (1.49M / Tháng)</option>
                    <option value="BLACK">BLACK VIP (2.99M / Tháng)</option>
                  </select>
                </div>
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Hạn sử dụng</label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                      value={formData.expiredDate}
                      onChange={(e) => setFormData({...formData, expiredDate: e.target.value})}
                    />
                    <button
                      type="button"
                      onClick={handleOpenExpiredDatePicker}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-brand-muted hover:text-brand-red transition-colors"
                      aria-label="Mở lịch chọn ngày hết hạn"
                    >
                      <CalendarDays size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Ghi chú huấn luyện / sức khỏe</label>
                <textarea 
                  rows={3}
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  placeholder="Tiền sử bệnh lý, chỉ số mong muốn hoặc lưu ý đặc biệt..."
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 border border-white/10 hover:border-white/20 text-brand-text font-bold text-xs uppercase tracking-wider transition-all"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-all"
                >
                  {editingMember ? 'Lưu thay đổi' : 'Hoàn thành thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedProfileMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="max-w-4xl w-full max-h-[92vh] overflow-y-auto relative rounded-3xl border border-white/10 shadow-2xl shadow-black/60 overflow-hidden" style={{background:'#111'}}>

            {/* ── Luxury Header ── */}
            <div className="luxury-profile-header p-7 md:p-9 relative">
              {/* Close button */}
              <button
                onClick={() => setSelectedProfileMember(null)}
                className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all"
              >
                <X size={15} />
              </button>

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-20 h-20 rounded-2xl flex items-center justify-center font-bebas text-4xl shadow-lg" style={{
                      background: 'linear-gradient(135deg, rgba(216,67,50,0.25) 0%, rgba(143,36,28,0.15) 100%)',
                      border: '1.5px solid rgba(216,67,50,0.45)',
                      boxShadow: '0 0 24px rgba(216,67,50,0.2), inset 0 1px 0 rgba(255,255,255,0.08)',
                      color: '#d84332'
                    }}>
                      {selectedProfileMember.name.charAt(0)}
                    </div>
                    <span className={`absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full border-2 border-[#111] ${selectedProfileMember.status === 'active' ? 'bg-emerald-500' : selectedProfileMember.status === 'pending' ? 'bg-amber-400' : 'bg-brand-red'}`} />
                  </div>

                  <div>
                    <p className="text-brand-red text-[9px] font-mono font-black uppercase tracking-[0.35em] mb-1.5">Hồ sơ hội viên</p>
                    <h2 className="font-bebas text-5xl md:text-6xl tracking-wider text-white leading-none">
                      {selectedProfileMember.name}
                    </h2>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {[selectedProfileMember.id, selectedProfileMember.gender || 'Chưa cập nhật', `Tham gia ${selectedProfileMember.joinDate.split('-').reverse().join('/')}`].map(tag => (
                        <span key={tag} className="text-[10px] font-mono text-brand-muted bg-white/5 border border-white/8 px-2.5 py-0.5 rounded-full">{tag}</span>
                      ))}
                      <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full flex items-center gap-1 border ${
                        selectedProfileMember.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                          : selectedProfileMember.status === 'pending'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                          : 'bg-brand-red/10 text-brand-red border-brand-red/25'
                      }`}>
                        <CalendarDays size={9} />
                        {selectedProfileMember.status === 'pending'
                          ? 'Chưa kích hoạt'
                          : `HSD: ${selectedProfileMember.expiredDate.split('-').reverse().join('/')}`
                        }
                      </span>
                    </div>
                  </div>
                </div>

                {/* Package + Status badges */}
                <div className="flex flex-row md:flex-col items-center md:items-end gap-2">
                  <span className={`luxury-badge ${
                    selectedProfileMember.packageType === 'BLACK' ? 'luxury-badge-black' :
                    selectedProfileMember.packageType === 'ELITE' ? 'luxury-badge-elite' :
                    'luxury-badge-essential'
                  }`}>
                    ★ {selectedProfileMember.packageType}
                  </span>
                  <span className={`luxury-badge ${selectedProfileMember.status === 'active' ? 'luxury-badge-active' : selectedProfileMember.status === 'pending' ? 'luxury-badge-pending' : 'luxury-badge-expired'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${selectedProfileMember.status === 'active' ? 'bg-emerald-400' : selectedProfileMember.status === 'pending' ? 'bg-amber-400' : 'bg-red-400'}`} />
                    {selectedProfileMember.status === 'active' ? 'Đang hoạt động' : selectedProfileMember.status === 'pending' ? 'Chờ kích hoạt' : 'Hết hạn'}
                  </span>
                </div>
              </div>
            </div>

            {/* ── Body ── */}
            <div className="p-6 md:p-8 space-y-5" style={{background:'linear-gradient(180deg,#131313 0%,#0f0f0f 100%)'}}>

              {/* Info grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { icon: Phone, label: 'Số điện thoại', value: selectedProfileMember.phone, mono: true },
                  { icon: Mail, label: 'Email', value: selectedProfileMember.email || '—', mono: false },
                  { icon: CreditCard, label: 'Gói thành viên', value: selectedProfileMember.packageType, mono: true },
                  { icon: CalendarDays, label: 'Ngày tham gia', value: selectedProfileMember.joinDate.split('-').reverse().join('/'), mono: true },
                  { icon: Clock3, label: 'Ngày hết hạn', value: selectedProfileMember.expiredDate.split('-').reverse().join('/'), mono: true },
                  { icon: UserCheck, label: 'Tổng check-in', value: `${getAllCheckInsByMember(selectedProfileMember.id).length} lượt`, mono: true },
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="luxury-info-card">
                      <span className="text-[10px] uppercase tracking-wider text-brand-muted font-bold flex items-center gap-1.5">
                        <Icon size={11} className="text-brand-red" /> {item.label}
                      </span>
                      <strong className={`block mt-2.5 text-brand-text text-sm ${item.mono ? 'font-mono' : ''} break-all`}>
                        {item.value}
                      </strong>
                    </div>
                  );
                })}
              </div>

              {/* Notes + Check-in + Payments */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <section className="luxury-info-card">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="luxury-sep" />
                    <h3 className="font-bebas text-2xl tracking-wider text-brand-text">Ghi Chú Hồ Sơ</h3>
                  </div>
                  <p className="text-sm leading-6 text-brand-muted whitespace-pre-wrap">
                    {selectedProfileMember.notes || 'Chưa có ghi chú huấn luyện / sức khỏe.'}
                  </p>
                </section>

                <section className="luxury-info-card">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="luxury-sep" />
                    <h3 className="font-bebas text-2xl tracking-wider text-brand-text">Lịch Sử Check-in</h3>
                  </div>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {getAllCheckInsByMember(selectedProfileMember.id).length === 0 ? (
                      <p className="text-sm text-brand-muted italic">Chưa có lịch sử check-in.</p>
                    ) : (
                      getAllCheckInsByMember(selectedProfileMember.id).map((record) => (
                        <div key={record.id} className="flex items-center justify-between gap-3 bg-black/30 border border-white/5 rounded-xl px-3.5 py-2.5 hover:border-white/10 transition-colors">
                          <div>
                            <strong className="block text-sm text-brand-text font-mono">{record.timeString}</strong>
                            <span className="text-[10px] font-mono text-brand-muted">{formatCheckInDate(record.timestamp)}</span>
                          </div>
                          <span className="luxury-badge luxury-badge-method">{record.method}</span>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="luxury-info-card lg:col-span-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="luxury-sep" />
                    <h3 className="font-bebas text-2xl tracking-wider text-brand-text">Lịch Sử Thanh Toán</h3>
                  </div>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {getPaymentsByMember(selectedProfileMember.id).length === 0 ? (
                      <p className="text-sm text-brand-muted italic">Chưa có giao dịch thanh toán.</p>
                    ) : (
                      getPaymentsByMember(selectedProfileMember.id).map((payment) => (
                        <div key={payment.id} className="flex flex-col md:flex-row md:items-center justify-between gap-2 bg-black/30 border border-white/5 rounded-xl px-3.5 py-2.5 hover:border-white/10 transition-colors">
                          <div className="min-w-0">
                            <strong className="block text-sm text-brand-text truncate">{payment.packageName}</strong>
                            <span className="text-[10px] font-mono text-brand-muted">{payment.id} · {payment.date.split('-').reverse().join('/')}</span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="luxury-badge" style={{background:'rgba(255,255,255,0.05)',color:'#9f978e',border:'1px solid rgba(255,255,255,0.08)'}}>{payment.paymentMethod}</span>
                            <strong className="text-sm font-mono text-brand-text">{payment.amount.toLocaleString('vi-VN')} đ</strong>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Gateway Modal */}
      {paymentGatewayMember && (
        <PaymentGatewayModal
          member={paymentGatewayMember}
          plans={plans.length > 0 ? plans : [
            { id: 'ess', name: 'ESSENTIAL', price: '990,000đ', priceNum: 990000, durationDays: 30, benefits: [] },
            { id: 'eli', name: 'ELITE',     price: '1,490,000đ', priceNum: 1490000, durationDays: 30, benefits: [] },
            { id: 'blk', name: 'BLACK',     price: '2,990,000đ', priceNum: 2990000, durationDays: 30, benefits: [] },
          ]}
          onClose={() => setPaymentGatewayMember(null)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}

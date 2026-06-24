/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GymMember, Trainer, GymClass, CheckInRecord, PaymentTransaction } from '@/types';
import { 
  Users, 
  Clock, 
  UserCheck, 
  AlertTriangle,
  ArrowRight, 
  Smartphone,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  DollarSign,
  Calendar,
  Layers
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  members: GymMember[];
  trainers: Trainer[];
  classes: GymClass[];
  checkIns: CheckInRecord[];
  payments: PaymentTransaction[];
  onNavigate: (tab: string) => void;
  onQuickCheckIn: (memberId: string) => void;
}

export default function Dashboard({
  members,
  trainers,
  classes,
  checkIns,
  payments,
  onNavigate,
  onQuickCheckIn
}: DashboardProps) {
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [selectedClass, setSelectedClass] = useState<GymClass | null>(null);

  // Dynamic calculations based on state
  const totalMembers = members.length;
  const activeMembers = members.filter(m => m.status === 'active').length;
  const expiredMembersCount = members.filter(m => m.status === 'expired').length;
  
  // Calculate total payments this month (summing up payments in 2026-06 or late payments)
  const totalRevenue = payments.reduce((acc, p) => acc + p.amount, 0);
  const formattedRevenue = (totalRevenue / 1000000).toFixed(1) + "M";

  const todayCheckInsCount = checkIns.length;

  // Let's create a beautiful custom 6-month interactive revenue chart
  // Grouping payments by month or showing values which fluctuate
  const monthlyData = [
    { label: "T1", value: 45000000, display: "45M" },
    { label: "T2", value: 68000000, display: "68M" },
    { label: "T3", value: 52000000, display: "52M" },
    { label: "T4", value: 95000000, display: "95M" },
    { label: "T5", value: 110000000, display: "110M" },
    { label: "T6 (Nay)", value: totalRevenue, display: `${(totalRevenue / 1000000).toFixed(1)}M` }
  ];

  const maxChartValue = Math.max(...monthlyData.map(d => d.value));

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden border border-white/10 p-6 md:p-12 min-h-[420px] grid grid-cols-1 lg:grid-cols-12 gap-8 hero-dashed bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(5,5,5,0.98) 0%, rgba(5,5,5,0.8) 50%, rgba(5,5,5,0.4) 100%), radial-gradient(circle at 80% 20%, rgba(216,67,50,0.3) 0%, transparent 50%), url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=80")`
        }}>
        <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
          <div className="text-brand-red font-black tracking-[0.25em] text-xs uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse"></span>
            Hệ Thống Quản Lý Phòng Gym
          </div>
          
          <h1 className="font-bebas text-7xl md:text-9xl tracking-wider leading-none text-brand-text">
            NO <span className="text-brand-red">LIMITS</span>
          </h1>
          
          <h2 className="text-xl md:text-2xl text-brand-text max-w-xl leading-relaxed font-light">
            Hệ thống quản lý phòng gym cao cấp dành cho hội viên, PT, lớp học, điểm danh vân tay và giám sát doanh thu thời gian thực.
          </h2>

          <div className="pt-4 flex flex-wrap gap-3">
            <button 
              onClick={() => onNavigate('Check-in')}
              className="px-6 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
              id="dash-quick-checkin-btn"
            >
              Quét thẻ / Check-in nhanh
            </button>
            <button 
              onClick={() => onNavigate('Members')}
              className="px-6 py-3 border border-white/20 hover:border-brand-red hover:bg-white/5 text-brand-text font-bold text-xs uppercase tracking-wider transition-all duration-300"
              id="dash-view-members-btn"
            >
              Danh sách hội viên
            </button>
          </div>
        </div>

        {/* Big Side Stats */}
        <div className="lg:col-span-5 flex flex-col justify-end gap-3 z-10">
          {[
            { label: 'Hội Viên Đang Hoạt Động', value: activeMembers, suffix: `${(activeMembers/totalMembers*100).toFixed(0)}% tổng số`, suffixColor: 'text-emerald-400' },
            { label: 'Doanh Thu Tháng Này', value: formattedRevenue, suffix: 'Tháng này', suffixColor: 'text-brand-red' },
            { label: 'Tỷ Lệ Gia Hạn', value: '94%', suffix: 'Tăng trưởng', suffixColor: 'text-emerald-400' },
          ].map(stat => (
            <div key={stat.label} className="group relative overflow-hidden rounded-2xl border border-white/10 hover:border-brand-red/30 transition-all duration-300 p-5" style={{background:'rgba(0,0,0,0.55)',backdropFilter:'blur(12px)'}}>
              <span className="text-brand-muted text-[10px] tracking-widest uppercase font-semibold block mb-1">{stat.label}</span>
              <div className="flex items-baseline justify-between">
                <strong className="font-bebas text-5xl text-brand-text tracking-wide">{stat.value}</strong>
                <span className={`text-xs font-bold font-mono ${stat.suffixColor}`}>{stat.suffix}</span>
              </div>
              <div className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-brand-red to-brand-red-dark w-0 group-hover:w-full transition-all duration-500 rounded-full" />
            </div>
          ))}
        </div>
      </section>

      {/* Grid of 4 Small Card Stats */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: 'Tổng Hội Viên', value: totalMembers, icon: Users,
            sub: <span className="text-brand-red">+18% tháng này</span>,
            accent: false
          },
          {
            label: 'Check-in Hôm Nay', value: todayCheckInsCount, icon: UserCheck,
            sub: <span>Giờ cao điểm: <span className="text-brand-red font-bold">18:00</span></span>,
            accent: false
          },
          {
            label: 'HLV Đang Hoạt Động', value: trainers.length, icon: Smartphone,
            sub: <span className="text-brand-red">{trainers.reduce((acc, t) => acc + t.activeClientsCount, 0)} hội viên đăng ký PT</span>,
            accent: false
          },
          {
            label: 'Thẻ Sắp Hết Hạn', value: expiredMembersCount, icon: AlertTriangle,
            sub: <span>Cần thúc đẩy gia hạn gói tập</span>,
            accent: true
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="luxury-stat-card relative overflow-hidden rounded-2xl p-6 border border-white/6" style={{background:'linear-gradient(145deg,#181818 0%,#101010 100%)'}}>
              <div className="absolute top-0 right-0 w-28 h-28 rounded-full blur-2xl -mr-8 -mt-8" style={{background:'rgba(216,67,50,0.07)'}} />
              <div className="absolute bottom-0 left-0 right-0 h-px" style={{background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.04),transparent)'}} />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <h3 className="text-brand-muted text-[10px] tracking-[0.2em] uppercase font-bold">{card.label}</h3>
                <span className="p-2 rounded-xl bg-white/5 text-brand-muted hover:text-brand-red transition-colors border border-white/5">
                  <Icon size={15} />
                </span>
              </div>
              <div className={`font-bebas text-6xl leading-none mt-1 relative z-10 ${card.accent ? 'text-brand-red' : 'text-brand-text'}`}>
                {card.value}
              </div>
              <p className="text-xs font-semibold mt-3 relative z-10 text-brand-muted flex items-center gap-1">
                {card.sub}
              </p>
            </div>
          );
        })}
      </section>

      {/* Middle Grid: Revenue Analytics & Today Classes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SVG bar chart */}
        <div className="bg-brand-card border border-white/5 p-6 rounded-sm lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bebas text-3xl tracking-wider text-brand-text">Doanh Thu 6 Tháng Gần Nhất</h2>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="flex items-center gap-1.5 text-brand-muted">
                  <span className="w-2.5 h-2.5 bg-brand-red rounded-xs"></span> Doanh thu (VND)
                </span>
                <span className="bg-white/5 px-2.5 py-1 text-brand-muted border border-white/5 rounded-xs flex items-center gap-1">
                  <TrendingUp size={12} className="text-brand-red" />
                  +24% so với năm ngoái
                </span>
              </div>
            </div>

            {/* Pure SVG Animated Bar Chart */}
            <div className="h-64 flex items-end justify-between gap-4 pt-4 border-b border-white/5 pb-2 relative">
              {/* Grid Y lines */}
              <div className="absolute inset-x-0 top-0 border-t border-white/5 h-0" />
              <div className="absolute inset-x-0 top-1/3 border-t border-white/5 h-0" />
              <div className="absolute inset-x-0 top-2/3 border-t border-white/5 h-0" />

              {monthlyData.map((data, idx) => {
                const heightPercentage = Math.max(12, (data.value / maxChartValue) * 100);
                const isSelected = hoveredBarIndex === idx;

                return (
                  <div 
                    key={data.label} 
                    className="flex-1 flex flex-col items-center group relative cursor-pointer"
                    onMouseEnter={() => setHoveredBarIndex(idx)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    {/* Tooltip */}
                    {isSelected && (
                      <div className="absolute -top-12 bg-brand-red text-white text-xs font-mono py-1.5 px-3 rounded-xs shadow-xl z-20 whitespace-nowrap animate-bounce">
                        {data.value.toLocaleString('vi-VN')} đ
                      </div>
                    )}

                    {/* Bar graphic */}
                    <div className="w-full relative rounded-t-xs overflow-hidden transition-all duration-500 ease-out"
                      style={{ height: `${heightPercentage}%` }}>
                      <div className={`absolute inset-0 transition-all duration-300 ${
                        idx === monthlyData.length - 1 
                          ? 'bg-gradient-to-t from-brand-red-dark via-brand-red to-orange-500' 
                          : 'bg-gradient-to-t from-zinc-900 to-brand-red hover:to-orange-500'
                      }`} />
                      {/* Interactive shine */}
                      <div className="absolute inset-x-0 top-0 h-1 bg-white/20" />
                    </div>

                    {/* Label */}
                    <span className="text-[11px] font-semibold tracking-wider font-mono text-brand-muted mt-3 group-hover:text-brand-text transition-colors">
                      {data.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex justify-between items-center text-xs text-brand-muted">
            <p>Hệ thống tự động cập nhật doanh thu sau mỗi giao dịch hội viên.</p>
            <button 
              onClick={() => onNavigate('Payments')} 
              className="text-brand-red font-bold uppercase tracking-wider flex items-center gap-1 hover:underline"
            >
              Xem chi tiết <ArrowRight size={12} />
            </button>
          </div>
        </div>

        {/* Classes List */}
        <div className="bg-brand-card border border-white/5 p-6 rounded-sm lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bebas text-3xl tracking-wider text-brand-text">Lớp Học Hôm Nay</h2>
              <button 
                onClick={() => onNavigate('Classes')} 
                className="text-[11px] text-brand-muted uppercase tracking-wider hover:text-brand-red transition-all"
              >
                Xem tất cả 
              </button>
            </div>

            <div className="space-y-3">
              {classes.map((cls) => (
                <div 
                  key={cls.id} 
                  className="bg-brand-bg/60 border border-white/10 hover:border-brand-red/30 p-4 flex justify-between items-center transition-all duration-300"
                >
                  <div className="space-y-1">
                    <strong className="block text-brand-text group-hover:text-brand-red font-medium text-sm md:text-base">
                      {cls.title}
                    </strong>
                    <div className="flex items-center gap-2 text-xs text-brand-muted">
                      <span className="text-brand-red font-mono font-medium">{cls.timeRange}</span>
                      <span>•</span>
                      <span>{cls.coach}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-brand-muted font-mono">{cls.enrolledIds.length}/{cls.capacity}</span>
                    <button 
                      onClick={() => setSelectedClass(cls)}
                      className="px-3 py-1.5 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-[10px] uppercase tracking-wider transition-colors active:scale-95"
                    >
                      Chi tiết
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 mt-4 text-xs flex justify-between items-center text-brand-muted">
            <span>Giờ cao điểm: Boxing (18:00)</span>
            <button 
              onClick={() => onNavigate('Classes')}
              className="text-brand-text underline hover:text-brand-red transition-all"
            >
              Đặt lịch rèn luyện
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Grid: Recent Members table */}
      <section className="bg-brand-card border border-white/5 p-6 rounded-sm">
        <div className="flex justify-between items-center mb-6">
          <div className="space-y-1">
            <h2 className="font-bebas text-3xl tracking-wider text-brand-text">Đăng Ký Gần Đây</h2>
            <p className="text-xs text-brand-muted">Hội viên mới gia nhập câu lạc bộ</p>
          </div>
          <button 
            onClick={() => onNavigate('Members')}
            className="px-4 py-2 border border-white/10 font-bold uppercase tracking-wider text-xs hover:border-brand-red hover:text-brand-red transition-all"
          >
            Quản lý hội viên
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead>
              <tr className="border-b border-white/10">
                <th className="font-mono text-left font-bold text-brand-muted text-[10px] tracking-widest pb-4">Hội viên</th>
                <th className="font-mono text-left font-bold text-brand-muted text-[10px] tracking-widest pb-4">Gói tập</th>
                <th className="font-mono text-left font-bold text-brand-muted text-[10px] tracking-widest pb-4">Số điện thoại</th>
                <th className="font-mono text-left font-bold text-brand-muted text-[10px] tracking-widest pb-4">Ngày hết hạn</th>
                <th className="font-mono text-left font-bold text-brand-muted text-[10px] tracking-widest pb-4">Trạng thái</th>
                <th className="font-mono text-center font-bold text-brand-muted text-[10px] tracking-widest pb-4">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {members.slice(0, 3).map((member) => (
                <tr key={member.id} className="hover:bg-white/[0.01] transition-all">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-red/10 border border-brand-red/20 flex items-center justify-center font-bebas text-brand-text font-bold text-sm">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-brand-text">{member.name}</div>
                        <div className="text-xs text-brand-muted font-mono">{member.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className={`px-2.5 py-0.5 text-[10px] font-black tracking-widest border rounded-full ${
                      member.packageType === 'BLACK' ? 'bg-brand-red/10 text-brand-red border-brand-red/30' :
                      member.packageType === 'ELITE' ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' :
                      'bg-zinc-800 text-zinc-300 border-zinc-700'
                    }`}>
                      {member.packageType}
                    </span>
                  </td>
                  <td className="py-4 text-sm font-mono text-brand-muted">{member.phone}</td>
                  <td className="py-4 text-sm font-mono text-brand-muted">
                    {member.expiredDate.split('-').reverse().join('/')}
                  </td>
                  <td className="py-4">
                    <span className={`px-3 py-1 text-[10px] uppercase tracking-wider font-extrabold border rounded-full ${
                      member.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : member.status === 'pending'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-white/10 text-brand-muted border-white/10'
                    }`}>
                      {member.status === 'active' ? 'Đang hoạt động' : member.status === 'pending' ? 'Chờ kích hoạt' : 'Hết hạn'}
                    </span>
                  </td>
                  <td className="py-4 text-center">
                    <button
                      onClick={() => onQuickCheckIn(member.id)}
                      disabled={member.status !== 'active'}
                      className={`px-3 py-1.5 font-bold uppercase text-[10px] tracking-wider transition-all rounded-xs ${
                        member.status !== 'active'
                        ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                        : 'bg-brand-red hover:bg-brand-red-dark text-white active:scale-95'
                      }`}
                    >
                      Bấm Check-in
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Class Details Modal */}
      {selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="border border-white/10 p-6 md:p-8 max-w-md w-full relative rounded-3xl shadow-2xl shadow-black/60" style={{background:'linear-gradient(160deg,#161212 0%,#111 100%)'}}>
            <h2 className="font-bebas text-4xl tracking-wider text-brand-text mb-2">Chi Tiết Lớp Học</h2>
            <div className="luxury-sep mb-4" />
            
            <div className="space-y-4 font-sans text-sm">
              <div>
                <span className="text-brand-muted text-xs block uppercase tracking-wider">Tên lớp học</span>
                <strong className="text-lg text-brand-text font-bold">{selectedClass.title}</strong>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-brand-muted text-xs block uppercase tracking-wider">Huấn luyện viên</span>
                  <span className="text-brand-text font-medium">{selectedClass.coach}</span>
                </div>
                <div>
                  <span className="text-brand-muted text-xs block uppercase tracking-wider">Thời gian</span>
                  <span className="text-brand-red font-mono font-medium">{selectedClass.timeRange}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-brand-muted text-xs block uppercase tracking-wider">Địa điểm máy phòng</span>
                  <span className="text-brand-text font-medium">{selectedClass.room || "Studio chính"}</span>
                </div>
                <div>
                  <span className="text-brand-muted text-xs block uppercase tracking-wider">Trạng thái chỗ ngồi</span>
                  <span className="text-brand-text font-medium font-mono">{selectedClass.enrolledIds.length} / {selectedClass.capacity}</span>
                </div>
              </div>

              <div>
                <span className="text-brand-muted text-xs block uppercase tracking-wider mb-2">Danh sách đặt chỗ ({selectedClass.enrolledIds.length})</span>
                {selectedClass.enrolledIds.length === 0 ? (
                  <span className="text-brand-muted italic text-xs">Chưa có hội viên nào đặt lịch lớp này.</span>
                ) : (
                  <div className="max-h-28 overflow-y-auto space-y-1.5 pr-2">
                    {selectedClass.enrolledIds.map(enrollId => {
                      const memberObj = members.find(m => m.id === enrollId);
                      return (
                        <div key={enrollId} className="bg-white/5 px-2.5 py-1.5 flex justify-between items-center">
                          <span className="font-medium text-brand-text text-xs">{memberObj ? memberObj.name : enrollId}</span>
                          <span className="text-[10px] font-mono text-brand-muted">{enrollId}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button 
                onClick={() => setSelectedClass(null)}
                className="px-4 py-2 rounded-xl border border-white/10 hover:border-brand-red/30 hover:bg-white/5 font-bold uppercase text-xs tracking-wider text-brand-text transition-all"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GymMember, Trainer, GymClass, PaymentTransaction } from '@/types';
import { TrendingUp, Users, Award, Shield, Percent, PieChart, Activity, Zap } from 'lucide-react';

interface AnalyticsProps {
  members: GymMember[];
  trainers: Trainer[];
  classes: GymClass[];
  payments: PaymentTransaction[];
}

export default function Analytics({
  members,
  trainers,
  classes,
  payments
}: AnalyticsProps) {
  const totalMembers = members.length;
  const activeMembers = members.filter(m => m.status === 'active').length;
  const expiredMembers = members.filter(m => m.status === 'expired').length;
  const pendingMembers = members.filter(m => m.status === 'pending').length;

  // Package distribution calculations
  const blackCount = members.filter(m => m.packageType === 'BLACK').length;
  const eliteCount = members.filter(m => m.packageType === 'ELITE').length;
  const essentialCount = members.filter(m => m.packageType === 'ESSENTIAL').length;
  const otherCount = totalMembers - (blackCount + eliteCount + essentialCount);

  // Class enrollment total
  const totalSlotsReserved = classes.reduce((acc, c) => acc + c.enrolledIds.length, 0);
  const totalClassCapacity = classes.reduce((acc, c) => acc + c.capacity, 0);

  // Revenue totals
  const totalSales = payments.reduce((acc, p) => acc + p.amount, 0);
  const membershipSales = payments.filter(p => p.type === 'Membership Renewal' || p.type === 'Registration').reduce((acc, p) => acc + p.amount, 0);
  const ptSales = payments.filter(p => p.type === 'PT Session').reduce((acc, p) => acc + p.amount, 0);
  const otherSales = totalSales - (membershipSales + ptSales);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bebas text-5xl tracking-wider text-brand-text">Phân Tích & Báo Cáo</h1>
        <p className="text-sm text-brand-muted">Biểu đồ giám sát vận hành, thị phần phân bổ gói dịch vụ và hiệu suất lao động của huấn luyện viên.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Package distribution diagram card */}
        <div className="lg:col-span-6 bg-brand-card border border-white/5 p-6 rounded-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bebas text-3xl tracking-wider text-brand-text flex items-center gap-2">
              <Shield size={18} className="text-brand-red animate-pulse" /> Phân Phối Thẻ Hội Viên
            </h2>
            <span className="text-xs text-brand-muted font-mono">{totalMembers} Tổng thành viên</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6">
            
            {/* Custom SVG semi-donut chart */}
            <div className="md:col-span-5 flex justify-center">
              <svg className="w-40 h-40 transform -rotate-90">
                {/* Background base */}
                <circle cx="80" cy="80" r="60" fill="transparent" stroke="#1c1c1c" strokeWidth="16" />
                
                {/* Black tier (Red) */}
                <circle 
                  cx="80" cy="80" r="60" 
                  fill="transparent" 
                  stroke="#d84332" 
                  strokeWidth="16" 
                  strokeDasharray={`${(blackCount / Math.max(1, totalMembers)) * 377} 377`}
                  strokeDashoffset="0"
                />

                {/* Elite segment (Orange) */}
                <circle 
                  cx="80" cy="80" r="60" 
                  fill="transparent" 
                  stroke="#f97316" 
                  strokeWidth="16" 
                  strokeDasharray={`${(eliteCount / Math.max(1, totalMembers)) * 377} 377`}
                  strokeDashoffset={`-${(blackCount / Math.max(1, totalMembers)) * 377}`}
                />

                {/* Essential segment (Gray) */}
                <circle 
                  cx="80" cy="80" r="60" 
                  fill="transparent" 
                  stroke="#71717a" 
                  strokeWidth="16" 
                  strokeDasharray={`${(essentialCount / Math.max(1, totalMembers)) * 377} 377`}
                  strokeDashoffset={`-${((blackCount + eliteCount) / Math.max(1, totalMembers)) * 377}`}
                />
              </svg>
            </div>

            {/* Legends list */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-brand-red inline-block rounded-xs" />
                  <span className="font-semibold text-brand-text">Gói BLACK</span>
                </div>
                <span className="font-mono text-brand-muted font-bold">
                  {blackCount} người ({((blackCount / Math.max(1, totalMembers)) * 100).toFixed(0)}%)
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-orange-500 inline-block rounded-xs" />
                  <span className="font-semibold text-brand-text">Gói ELITE</span>
                </div>
                <span className="font-mono text-brand-muted font-bold">
                  {eliteCount} người ({((eliteCount / Math.max(1, totalMembers)) * 100).toFixed(0)}%)
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-zinc-500 inline-block rounded-xs" />
                  <span className="font-semibold text-brand-text">Gói ESSENTIAL</span>
                </div>
                <span className="font-mono text-brand-muted font-bold">
                  {essentialCount} người ({((essentialCount / Math.max(1, totalMembers)) * 100).toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Classes Enrollment statistics */}
        <div className="lg:col-span-6 bg-brand-card border border-white/5 p-6 rounded-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bebas text-3xl tracking-wider text-brand-text flex items-center gap-2">
              <Activity size={18} className="text-brand-red" /> Tỷ Lệ Đặt Chỗ Nhóm Lớp
            </h2>
            <span className="text-xs text-brand-muted font-mono">{totalSlotsReserved}/{totalClassCapacity} Ghế đăng ký</span>
          </div>

          <div className="flex flex-col justify-between h-44">
            <div className="space-y-4 font-sans">
              
              {classes.map(cls => {
                const percent = Math.round((cls.enrolledIds.length / cls.capacity) * 100);
                return (
                  <div key={cls.id} className="space-y-1 text-xs">
                    <div className="flex justify-between text-brand-muted">
                      <span className="font-bold text-brand-text">{cls.title} ({cls.coach})</span>
                      <span className="font-mono">{cls.enrolledIds.length} / {cls.capacity} đặt chỗ ({percent}%)</span>
                    </div>
                    {/* Visual Bar mapping */}
                    <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${percent >= 100 ? 'bg-red-500' : 'bg-brand-red'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Revenue Breakdown */}
        <div className="lg:col-span-7 bg-brand-card border border-white/5 p-6 rounded-sm">
          <h2 className="font-bebas text-3xl tracking-wider text-brand-text mb-6">Cơ cấu doanh thu dịch vụ</h2>

          <div className="space-y-4">
            <div className="bg-brand-bg/60 border border-white/5 p-4 flex items-center justify-between font-sans">
              <div>
                <span className="text-xs text-brand-muted block uppercase tracking-wider">Hội viên đăng ký & gia hạn</span>
                <strong className="text-lg text-brand-text font-bold">{membershipSales.toLocaleString('vi-VN')} đ</strong>
              </div>
              <span className="text-xs text-emerald-500 font-mono font-bold bg-emerald-500/10 px-2.5 py-1">
                {((membershipSales / Math.max(1, totalSales)) * 100).toFixed(0)}% dòng tiền
              </span>
            </div>

            <div className="bg-brand-bg/60 border border-white/5 p-4 flex items-center justify-between font-sans">
              <div>
                <span className="text-xs text-brand-muted block uppercase tracking-wider">Kèm cặp huấn luyện PT</span>
                <strong className="text-lg text-brand-text font-bold">{ptSales.toLocaleString('vi-VN')} đ</strong>
              </div>
              <span className="text-xs text-emerald-500 font-mono font-bold bg-emerald-500/10 px-2.5 py-1">
                {((ptSales / Math.max(1, totalSales)) * 100).toFixed(0)}% dòng tiền
              </span>
            </div>
            
            <div className="bg-brand-bg/60 border border-white/5 p-4 flex items-center justify-between font-sans">
              <div>
                <span className="text-xs text-brand-muted block uppercase tracking-wider">Các nguồn thu khác</span>
                <strong className="text-lg text-brand-text font-bold">{otherSales.toLocaleString('vi-VN')} đ</strong>
              </div>
              <span className="text-xs text-brand-muted font-mono font-bold bg-white/5 px-2.5 py-1">
                {((otherSales / Math.max(1, totalSales)) * 100).toFixed(0)}% dòng tiền
              </span>
            </div>
          </div>
        </div>

        {/* Club operational summary performance indicator */}
        <div className="lg:col-span-5 bg-brand-card border border-white/5 p-6 rounded-sm flex flex-col justify-between">
          <div>
            <h2 className="font-bebas text-3xl tracking-wider text-brand-text mb-4">Chỉ số Khởi Sắc</h2>
            <p className="text-xs text-brand-muted mb-4 font-sans leading-relaxed">
              Dữ liệu phân tích vận hành nội tuần ghi nhận tăng trưởng vượt bậc so với quý trước nhờ liệu trình rèn luyện VIP được cải tiến.
            </p>
          </div>

          <div className="space-y-3 font-sans pb-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5 text-xs">
              <span className="text-brand-muted">Công suất HLV bình quân:</span>
              <span className="text-brand-text font-bold font-mono">14.3 hội viên / PT</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5 text-xs">
              <span className="text-brand-muted">Lượt check-in tích lũy:</span>
              <span className="text-brand-text font-bold font-mono">{activeMembers * 3} lượt / tuần</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5 text-xs">
              <span className="text-brand-muted">Hội viên chờ kích hoạt:</span>
              <span className="text-amber-400 font-bold font-mono">{pendingMembers} hội viên</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-brand-muted">Chỉ số phục vụ hài lòng:</span>
              <span className="text-emerald-500 font-bold font-mono">98.4% Đạt chuẩn</span>
            </div>
          </div>

          <div className="bg-brand-red/10 border border-brand-red/20 p-3 flex items-start gap-2 text-xs text-brand-text font-serif leading-relaxed">
            <Zap size={16} className="text-brand-red flex-shrink-0 mt-0.5" />
            <span className="text-brand-muted font-sans text-[11px]">
              Gói <strong>BLACK Premium</strong> đang là nhóm sản phẩm đem lại lợi nhuận biên ròng vượt bậc cho câu lạc bộ trong nửa đầu năm tài chính!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

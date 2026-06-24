/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GymMember, CheckInRecord } from '@/types';
import { ShieldCheck, ShieldAlert, Cpu, Check, Clock, UserCheck, RefreshCw } from 'lucide-react';

interface CheckInProps {
  members: GymMember[];
  checkIns: CheckInRecord[];
  onCheckInSuccess: (record: CheckInRecord) => void;
  onQuickToggleStatus: (memberId: string) => void;
}

export default function CheckIn({
  members,
  checkIns,
  onCheckInSuccess,
  onQuickToggleStatus
}: CheckInProps) {
  const [inputCode, setInputCode] = useState('');
  const [selectedSimMemberId, setSelectedSimMemberId] = useState('');
  const [lastCheckInResult, setLastCheckInResult] = useState<{
    status: 'success' | 'expired' | 'notfound' | null;
    message: string;
    member?: GymMember;
  }>({ status: null, message: '' });

  const handleManualCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    processCheckInCode(inputCode.trim().toUpperCase());
  };

  const handleSimulatedCheckIn = (memberId: string) => {
    if (!memberId) return;
    processCheckInCode(memberId);
  };

  const processCheckInCode = (code: string) => {
    if (!code) return;

    // Find member by ID or by exact phone number
    const member = members.find(m => m.id.toUpperCase() === code || m.phone === code);

    if (!member) {
      setLastCheckInResult({
        status: 'notfound',
        message: `Mã thành viên hoặc Số điện thoại "${code}" không tồn tại trên hệ thống!`
      });
      setInputCode('');
      return;
    }

    if (member.status === 'pending') {
      setLastCheckInResult({
        status: 'expired',
        message: `Hội viên ${member.name} chưa kích hoạt gói tập. Vui lòng hoàn tất thanh toán trước khi vào tập!`,
        member: member
      });
      setInputCode('');
      return;
    }

    if (member.status === 'expired') {
      setLastCheckInResult({
        status: 'expired',
        message: `CẢNH BÁO: Gói tập của ${member.name} đã quá hạn (${member.expiredDate.split('-').reverse().join('/')}). Vui lòng gia hạn trước khi vào tập!`,
        member: member
      });
      setInputCode('');
      return;
    }

    // Record check-in
    const now = new Date();
    const timeString = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const newRecord: CheckInRecord = {
      id: `CHKIN-${Math.floor(1000 + Math.random() * 9000)}`,
      memberId: member.id,
      memberName: member.name,
      memberPackage: member.packageType,
      timestamp: now.toISOString(),
      timeString: timeString,
      method: 'RFID'
    };

    onCheckInSuccess(newRecord);
    setLastCheckInResult({
      status: 'success',
      message: `CHECK-IN THÀNH CÔNG! Chào mừng hội viên ${member.name} quay lại No Limits Club.`,
      member: member
    });
    setInputCode('');
    setSelectedSimMemberId('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bebas text-5xl tracking-wider text-brand-text">Cổng Điểm Danh Trực Tuyến</h1>
        <p className="text-sm text-brand-muted">Hệ thống điểm danh tự động nhận diện thẻ RFID vật lý, quét vân tay hoặc nhập thủ công.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Check-in Interface Terminal style */}
        <div className="lg:col-span-7 bg-[#0b0b0b] border border-white/10 p-6 md:p-8 flex flex-col justify-between relative overflow-hidden">
          
          {/* Subtle neon glowing header accent */}
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-brand-red to-transparent" />

          <div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-[10px] text-brand-muted uppercase tracking-[0.25em] font-mono flex items-center gap-2">
                <Cpu size={12} className="text-brand-red animate-pulse" /> Bảng Điều Khiển Trực Tiếp — Đang Chạy
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-ping" />
            </div>

            {/* Simulated Terminal Read Area */}
            <div className="bg-black border border-white/5 p-6 rounded-xs mb-8 flex flex-col items-center justify-center min-h-[220px] text-center">
              
              {lastCheckInResult.status === null ? (
                <div className="space-y-3">
                  <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center mx-auto text-brand-muted bg-white/[0.01]">
                    <Clock size={28} />
                  </div>
                  <h4 className="text-sm font-semibold text-brand-text">Đang chờ quét thẻ hội viên...</h4>
                  <p className="text-xs text-brand-muted max-w-sm">
                    Hãy quét thẻ rèn luyện RFID hoặc sử dụng bảng điều khiển bên phải để thử nghiệm check-in.
                  </p>
                </div>
              ) : lastCheckInResult.status === 'success' ? (
                <div className="space-y-4 w-full animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-500">
                    <ShieldCheck size={36} />
                  </div>
                  <div className="space-y-1">
                    <span className="px-3 py-0.5 bg-brand-red/10 border border-brand-red/20 text-brand-red text-[10px] font-black tracking-widest uppercase font-mono rounded-full">
                      HỘI VIÊN {lastCheckInResult.member?.packageType}
                    </span>
                    <h3 className="font-bebas text-4xl text-brand-text tracking-wide mt-1">
                      {lastCheckInResult.member?.name}
                    </h3>
                    <p className="text-xs text-emerald-500 font-mono flex items-center justify-center gap-1">
                      <Check size={12} strokeWidth={3} /> {lastCheckInResult.message}
                    </p>
                  </div>
                  <div className="bg-[#0c0c0c] border border-white/5 py-2 px-4 max-w-xs mx-auto text-xs font-mono text-brand-muted">
                    ID: {lastCheckInResult.member?.id} (Check-in lúc {new Date().toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})})
                  </div>
                </div>
              ) : lastCheckInResult.status === 'expired' ? (
                <div className="space-y-4 w-full animate-shake">
                  <div className="w-16 h-16 rounded-full bg-brand-red/10 border border-brand-red/30 flex items-center justify-center mx-auto text-brand-red">
                    <ShieldAlert size={36} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bebas text-4xl text-brand-red tracking-wide">
                      GÓI TẬP QUÁ HẠN
                    </h3>
                    <strong className="block text-sm text-brand-text">{lastCheckInResult.member?.name} ({lastCheckInResult.member?.id})</strong>
                    <p className="text-xs text-brand-muted max-w-xs mx-auto leading-relaxed mt-2 p-2 bg-brand-red/10 border border-brand-red/20 text-brand-red">
                      {lastCheckInResult.message}
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      if (lastCheckInResult.member) {
                        onQuickToggleStatus(lastCheckInResult.member.id);
                        processCheckInCode(lastCheckInResult.member.id);
                      }
                    }}
                    className="px-4 py-2 bg-zinc-900 hover:bg-white/5 border border-white/10 hover:border-brand-red text-brand-text text-[10px] font-mono font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
                  >
                    <RefreshCw size={11} /> Reset trạng thái nháp nhanh
                  </button>
                </div>
              ) : (
                <div className="space-y-4 w-full">
                  <div className="w-16 h-16 rounded-full bg-brand-red/10 border border-brand-red/30 flex items-center justify-center mx-auto text-brand-red">
                    <ShieldAlert size={36} />
                  </div>
                  <div>
                    <h3 className="font-bebas text-3xl text-brand-text">KHÔNG TÌM THẤY</h3>
                    <p className="text-xs text-brand-red max-w-xs mx-auto leading-relaxed mt-1">
                      {lastCheckInResult.message}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Input fields */}
            <form onSubmit={handleManualCheckIn} className="space-y-4 font-sans">
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-2 font-bold">
                  Nhập mã số hội viên hoặc số điện thoại
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input 
                      type="text" 
                      className="w-full bg-brand-bg border border-white/10 px-4 py-3 text-sm text-brand-text focus:outline-none focus:border-brand-red font-mono uppercase placeholder-brand-muted/50"
                      placeholder="Ví dụ: MEM-601 hoặc 0901222333"
                      value={inputCode}
                      onChange={(e) => setInputCode(e.target.value)}
                    />
                  </div>
                  <button 
                    type="submit"
                    className="px-6 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-colors"
                  >
                    Check-in
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="pt-6 border-t border-white/5 mt-8 text-xs text-brand-muted font-sans">
            Mẹo: Gói tập BLACK sẽ hiển thị thẻ màu đỏ cực VIP khi check-in thành công. Thẻ đã hết hạn sẽ cảnh báo màu đỏ toàn màn hình.
          </div>
        </div>

        {/* Right Side: RFID simulator panel and Today feed */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Simulation controller */}
          <div className="bg-brand-card border border-white/5 p-6 rounded-sm">
            <h2 className="font-bebas text-2xl tracking-wider text-brand-text mb-2">Giả Lập Quét Thẻ RFID</h2>
            <p className="text-xs text-brand-muted mb-4 font-sans">
              Chọn nhanh một hội viên dưới đây để giả lập phát tín hiệu quét thẻ thông minh tại cổng từ:
            </p>

            <div className="space-y-3 font-sans">
              <div>
                <select 
                  className="w-full bg-brand-bg border border-white/10 px-3 py-2.5 text-xs text-brand-text focus:outline-none focus:border-brand-red rounded-xs"
                  value={selectedSimMemberId}
                  onChange={(e) => setSelectedSimMemberId(e.target.value)}
                >
                  <option value="">-- Lựa chọn hội viên nháp --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.id} - Thẻ {m.packageType} - {m.status === 'active' ? 'Còn hạn' : m.status === 'pending' ? 'Chờ kích hoạt' : 'Hết hạn'})
                    </option>
                  ))}
                </select>
              </div>

              <button 
                onClick={() => handleSimulatedCheckIn(selectedSimMemberId)}
                disabled={!selectedSimMemberId}
                className={`w-full py-2.5 font-bold uppercase text-[10px] tracking-wider transition-all rounded-xs text-center border ${
                  selectedSimMemberId
                    ? 'bg-brand-red hover:bg-brand-red-dark border-brand-red text-white cursor-pointer'
                    : 'bg-zinc-900 border-white/5 text-zinc-600 cursor-not-allowed'
                }`}
              >
                Phát sóng RFID quét thẻ
              </button>
            </div>
          </div>

          {/* Today arriving log */}
          <div className="bg-brand-card border border-white/5 p-6 rounded-sm flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bebas text-2xl tracking-wider text-brand-text">Lịch Sử Vào Tập Hôm Nay</h3>
                <span className="text-[10px] font-mono text-brand-muted uppercase">{checkIns.length} lượt</span>
              </div>

              <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1">
                {checkIns.length === 0 ? (
                  <div className="text-[11px] text-brand-muted italic py-4">Chưa ghi nhận lượt check-in nào ngày hôm nay.</div>
                ) : (
                  [...checkIns].reverse().map((record) => (
                    <div 
                      key={record.id} 
                      className="bg-brand-bg/60 border border-white/5 hover:border-brand-red/10 p-2.5 flex justify-between items-center font-sans rounded-xs group transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <UserCheck size={14} className="text-brand-red group-hover:scale-110 transition-transform" />
                        <div>
                          <span className="block font-semibold text-xs text-brand-text">{record.memberName}</span>
                          <span className="text-[9px] font-mono text-brand-muted flex items-center gap-1.5 mt-0.5">
                            <span>{record.memberId}</span>
                            <span>•</span>
                            <span className="text-brand-red">{record.memberPackage}</span>
                          </span>
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end gap-1">
                        <span className="font-mono text-[10px] text-brand-text">{record.timeString}</span>
                        <span className="luxury-badge luxury-badge-method">Quét {record.method}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

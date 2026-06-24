/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RefreshCw, Save, Club, ShieldAlert, Sliders } from 'lucide-react';

interface SettingsProps {
  onResetData: () => void;
}

export default function Settings({ onResetData }: SettingsProps) {
  const [clubName, setClubName] = useState('NO LIMITS PRIVATE TRAINING CLUB');
  const [hotline, setHotline] = useState('0901 222 333');
  const [address, setAddress] = useState('Số 10, Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh');
  const [openHours, setOpenHours] = useState('06:00 - 22:00');
  
  const [rfidEnabled, setRfidEnabled] = useState(true);
  const [beepTone, setBeepTone] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Đã lưu các thiết lập vận hành của phòng câu lạc bộ thành công!");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bebas text-5xl tracking-wider text-brand-text">Cấu Hình Vận Hành</h1>
        <p className="text-sm text-brand-muted">Thiết lập thông tin thương hiệu phòng tập, quản lý cảm biến RFID và khôi phục cơ sở dữ liệu.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans text-sm">
        
        {/* Left Form: Club profile details */}
        <div className="lg:col-span-8 bg-brand-card border border-white/5 p-6 md:p-8 rounded-sm">
          <h2 className="font-bebas text-3xl tracking-wide text-brand-text mb-6 flex items-center gap-2">
            <Club size={20} className="text-brand-red" /> Hồ sơ phòng gym
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Tên cơ sở thương hiệu *</label>
              <input 
                type="text" 
                required 
                className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-medium"
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Số hotline tiếp nhận *</label>
                <input 
                  type="text" 
                  required 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                  value={hotline}
                  onChange={(e) => setHotline(e.target.value)}
                />
              </div>
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Khung giờ hoạt động *</label>
                <input 
                  type="text" 
                  required 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                  value={openHours}
                  onChange={(e) => setOpenHours(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold font-sans">Địa chỉ chi nhánh *</label>
              <input 
                type="text" 
                required 
                className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="pt-6 border-t border-white/5 flex justify-end">
              <button 
                type="submit"
                className="px-6 py-2.5 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 active:scale-95 shadow-md"
              >
                <Save size={14} /> Lưu thiết lập
              </button>
            </div>
          </form>
        </div>

        {/* Right side options: system maintenance & terminal switches */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Hardware sensor switches */}
          <div className="bg-brand-card border border-white/5 p-6 rounded-sm">
            <h3 className="font-bebas text-2xl tracking-wider text-brand-text mb-4 uppercase flex items-center gap-1.5">
              <Sliders size={16} className="text-brand-red" /> Tự động hóa cổng
            </h3>

            <div className="space-y-4 text-xs font-sans">
              <div className="flex justify-between items-center bg-brand-bg/40 p-3 border border-white/5">
                <div>
                  <span className="font-semibold block text-brand-text">Cảm ứng RFID 13.56Mhz</span>
                  <span className="text-[10px] text-brand-muted block mt-0.5">Tự động nhận thẻ lân cận</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={rfidEnabled}
                  onChange={(e) => setRfidEnabled(e.target.checked)}
                  className="accent-brand-red w-4 h-4"
                />
              </div>

              <div className="flex justify-between items-center bg-brand-bg/40 p-3 border border-white/5">
                <div>
                  <span className="font-semibold block text-brand-text">Còi báo Beep khẩn cấp</span>
                  <span className="text-[10px] text-brand-muted block mt-0.5">Nháy loa khi quẹt thẻ hết hạn</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={beepTone}
                  onChange={(e) => setBeepTone(e.target.checked)}
                  className="accent-brand-red w-4 h-4"
                />
              </div>
            </div>
          </div>

          {/* Database reset */}
          <div className="bg-brand-card border border-brand-red/20 p-6 rounded-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-red/5 rounded-full blur-xl -mr-6 -mt-6" />
            
            <h3 className="font-bebas text-2xl tracking-wider text-brand-red mb-2 uppercase flex items-center gap-1.5">
              <ShieldAlert size={16} className="text-brand-red" /> Hoàn tác hệ thống
            </h3>
            <p className="text-xs text-brand-muted mb-4 font-sans leading-relaxed">
              Bạn đang thử nghiệm và muốn khôi phục lại toàn bộ dữ liệu mẫu ban đầu của các Trainer (Minh, Lan, Huy) và Hội viên (Minh Anh, Quốc Huy)?
            </p>

            <button 
              onClick={() => {
                if (confirm("Hành động này sẽ xóa sạch dữ liệu tự tạo trong phiên và khôi phục dữ liệu gốc ban đầu. Bạn có chắc muốn tiếp tục?")) {
                  onResetData();
                  alert("Đã hoàn tác dữ liệu CMS thành công!");
                }
              }}
              className="w-full py-2.5 bg-brand-red/10 border border-brand-red/40 hover:bg-brand-red hover:text-white text-brand-red text-[10px] font-mono font-bold uppercase tracking-widest transition-all rounded-xs flex items-center justify-center gap-1.5"
            >
              <RefreshCw size={12} /> Reset dữ liệu mẫu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

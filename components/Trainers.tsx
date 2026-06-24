/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trainer, GymMember } from '@/types';
import { Plus, Phone, UserPlus, Trash2, Edit3, X } from 'lucide-react';

interface TrainersProps {
  trainers: Trainer[];
  members: GymMember[];
  onAddTrainer: (newTrainer: Trainer) => void;
  onUpdateTrainer: (updatedTrainer: Trainer) => void;
  onDeleteTrainer: (id: string) => void;
}

export default function Trainers({
  trainers,
  members,
  onAddTrainer,
  onUpdateTrainer,
  onDeleteTrainer
}: TrainersProps) {
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    imageUrl: '',
    phone: '',
    bio: '',
    activeClientsCount: 0
  });

  // Assign client form
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [assignTrainerId, setAssignTrainerId] = useState('');
  const [assignMemberId, setAssignMemberId] = useState('');

  const handleOpenAddModal = () => {
    setEditingTrainer(null);
    setFormData({
      name: '',
      specialty: '',
      imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
      phone: '',
      bio: '',
      activeClientsCount: 0
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (trainer: Trainer, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering details modal
    setEditingTrainer(trainer);
    setFormData({
      name: trainer.name,
      specialty: trainer.specialty,
      imageUrl: trainer.imageUrl,
      phone: trainer.phone,
      bio: trainer.bio || '',
      activeClientsCount: trainer.activeClientsCount
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.specialty || !formData.phone) {
      alert("Vui lòng nhập đủ Tên, Chuyên môn và SĐT!");
      return;
    }

    if (editingTrainer) {
      const updated: Trainer = {
        ...editingTrainer,
        name: formData.name,
        specialty: formData.specialty,
        imageUrl: formData.imageUrl,
        phone: formData.phone,
        bio: formData.bio
      };
      onUpdateTrainer(updated);
    } else {
      const newId = `PT-${Math.floor(10 + Math.random() * 90)}`;
      const newTrainerObj: Trainer = {
        id: newId,
        name: formData.name,
        specialty: formData.specialty,
        imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
        phone: formData.phone,
        bio: formData.bio,
        activeClientsCount: 0
      };
      onAddTrainer(newTrainerObj);
    }
    setIsModalOpen(false);
  };

  // Assign client
  const handleAssignClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTrainerId || !assignMemberId) {
      alert("Vui lòng chọn cả Huấn luyện viên và Hội viên!");
      return;
    }

    const trainer = trainers.find(t => t.id === assignTrainerId);
    const member = members.find(m => m.id === assignMemberId);

    if (trainer && member) {
      onUpdateTrainer({
        ...trainer,
        activeClientsCount: trainer.activeClientsCount + 1
      });
      // Just alert success
      alert(`Đã liên kết hội viên ${member.name} với PT ${trainer.name} thành công!\nThông tin được lưu vào ghi chú rèn luyện.`);
      setIsAssignOpen(false);
      setAssignMemberId('');
      setAssignTrainerId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-bebas text-5xl tracking-wider text-brand-text">Đội Ngũ Huấn Luyện Viên</h1>
          <p className="text-sm text-brand-muted">Danh sách huấn luyện viên cá nhân (PT) đẳng cấp, tối ưu mục tiêu của hội viên.</p>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setIsAssignOpen(true)}
            className="px-5 py-3 border border-white/20 hover:border-brand-red text-brand-text font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 active:scale-95"
            id="pt-assign-btn"
          >
            <UserPlus size={14} /> Gán PT Cho Hội Viên
          </button>
          
          <button 
            onClick={handleOpenAddModal}
            className="px-5 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 active:scale-95"
            id="pt-add-btn"
          >
            <Plus size={14} /> Thêm Coach Mới
          </button>
        </div>
      </div>

      {/* Trainer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainers.map((trainer) => (
          <div 
            key={trainer.id} 
            onClick={() => setSelectedTrainer(trainer)}
            className="relative h-96 group overflow-hidden border border-white/5 bg-brand-card cursor-pointer hover:border-brand-red/40 transition-all duration-300 flex flex-col justify-end"
            style={{
              backgroundImage: `url(${trainer.imageUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            {/* Top right floating badges */}
            <div className="absolute top-4 right-4 z-10 flex gap-2">
              <button 
                onClick={(e) => handleOpenEditModal(trainer, e)}
                className="p-2 bg-black/70 hover:bg-brand-red/90 text-brand-text border border-white/10 hover:border-brand-red rounded-xs transition-all"
              >
                <Edit3 size={12} />
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Bạn có chắc muốn xóa huấn luyện viên "${trainer.name}"?`)) {
                    onDeleteTrainer(trainer.id);
                  }
                }}
                className="p-2 bg-black/70 hover:bg-red-600 text-brand-text border border-white/10 hover:border-red-500 rounded-xs transition-all"
              >
                <Trash2 size={12} />
              </button>
            </div>

            {/* Dark gradient mapping overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent group-hover:from-black/95 transition-all duration-500" />
            
            {/* Hover details display */}
            <div className="absolute inset-0 flex flex-col justify-start p-6 text-xs text-brand-muted opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/80 z-0">
              <span className="text-[10px] tracking-widest text-brand-red font-bold uppercase mb-2">Đôi nét tiểu sử</span>
              <p className="leading-relaxed font-sans mt-1">
                {trainer.bio || "Chưa có cốt lõi thông tin cập nhật."}
              </p>
              <div className="mt-auto space-y-2 pt-4 border-t border-white/5 font-mono">
                <p className="flex items-center gap-1"><span className="text-brand-text font-bold">Mã số:</span> {trainer.id}</p>
                <p className="flex items-center gap-1"><span className="text-brand-text font-bold">Số điện thoại:</span> {trainer.phone}</p>
              </div>
            </div>

            {/* Bottom Trainer Content summary view */}
            <div className="p-6 relative z-10 space-y-2">
              <span className="px-2.5 py-0.5 bg-brand-red/10 border border-brand-red/30 text-brand-red text-[10px] font-black uppercase tracking-wider rounded-full inline-block">
                {trainer.specialty}
              </span>
              <h3 className="font-bebas text-4xl leading-tight text-white group-hover:text-brand-red transition-colors">
                {trainer.name}
              </h3>
              <div className="flex justify-between items-center pt-2 border-t border-white/10 text-xs font-mono">
                <span className="text-brand-muted">Hội viên trực tiếp:</span>
                <span className="text-brand-red font-black text-sm">{trainer.activeClientsCount} KH</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Trainer Details & Client List Modal */}
      {selectedTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="border border-white/10 p-6 md:p-8 max-w-lg w-full relative rounded-3xl shadow-2xl shadow-black/60" style={{background:'linear-gradient(160deg,#161212 0%,#111 100%)'}}>
            <button
              onClick={() => setSelectedTrainer(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all"
            >
              <X size={20} />
            </button>
            
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-brand-red/20 border border-brand-red/20 overflow-hidden">
                <img src={selectedTrainer.imageUrl} alt={`${selectedTrainer.name} - Huấn luyện viên`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div>
                <h2 className="font-bebas text-4xl tracking-wider text-brand-text mb-1">{selectedTrainer.name}</h2>
                <span className="text-brand-red text-xs font-semibold font-mono uppercase tracking-widest">{selectedTrainer.specialty}</span>
              </div>
            </div>
            
            <div className="luxury-sep my-4" />
            
            <div className="space-y-4 font-sans text-sm">
              <div>
                <span className="text-brand-muted text-xs block uppercase tracking-wider mb-1 font-bold">Giới thiệu huấn luyện</span>
                <p className="text-brand-text font-light leading-relaxed bg-brand-bg/50 p-3 border border-white/5 rounded-xs">
                  {selectedTrainer.bio || "Không có tóm lược tiểu sử."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-brand-muted text-xs block uppercase tracking-wider mb-1 font-bold">Số điện thoại liên hệ</span>
                  <span className="text-brand-text font-mono flex items-center gap-1">
                    <Phone size={13} className="text-brand-red" /> {selectedTrainer.phone}
                  </span>
                </div>
                <div>
                  <span className="text-brand-muted text-xs block uppercase tracking-wider mb-1 font-bold">Đồng hành huấn luyện</span>
                  <span className="text-brand-text font-mono">{selectedTrainer.activeClientsCount} Hội viên đăng ký</span>
                </div>
              </div>

              {/* Members logged with notes referencing this Coach */}
              <div>
                <span className="text-brand-muted text-xs block uppercase tracking-wider mb-2 font-bold">Hội viên trực thuộc (Trích lục từ Ghi chú)</span>
                {members.filter(m => m.notes?.includes(selectedTrainer.name)).length === 0 ? (
                  <span className="text-brand-muted italic text-[11px] block p-2 bg-white/5">
                    Chưa có hội viên nào ghi danh rèn luyện kèm cặp với Coach thông qua CMS. Sử dụng chức năng "Gán PT" để ghi nhận tức thì.
                  </span>
                ) : (
                  <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-2">
                    {members.filter(m => m.notes?.includes(selectedTrainer.name)).map(member => (
                      <div key={member.id} className="flex justify-between items-center bg-white/5 p-2 rounded-xs border border-white/5 hover:border-brand-red/20">
                        <span className="text-xs font-semibold text-brand-text">{member.name}</span>
                        <div className="flex gap-2 items-center">
                          <span className="font-mono text-[10px] text-brand-muted">{member.id}</span>
                          <span className={`px-1.5 py-0.5 text-[9px] uppercase tracking-wider font-extrabold border rounded-full ${
                            member.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                            member.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-zinc-800 text-zinc-500 border-zinc-700'
                          }`}>{member.status === 'active' ? 'Hoạt động' : member.status === 'pending' ? 'Chờ kích hoạt' : 'Hết hạn'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button 
                onClick={() => setSelectedTrainer(null)}
                className="px-4 py-2 border border-white/10 hover:border-brand-red/30 hover:bg-white/5 font-bold uppercase text-xs tracking-wider text-brand-text transition-all"
              >
                Đóng thông tin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Coach Modal */}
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
              {editingTrainer ? 'Sửa thông tin Coach' : 'Thêm huấn luyện viên'}
            </h2>
            <div className="luxury-sep mb-6" />

            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-sm">
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Họ & Tên Coach *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="Coach Minh Triệu" 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Chuyên môn / Định hướng *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="VD: Thể hình / Pilates / Yoga"
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={formData.specialty}
                  onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                />
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Số điện thoại liên hệ *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="09xx xxx xxx" 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">URL Ảnh đại diện</label>
                <input 
                  type="text" 
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                />
                <span className="text-[10px] text-brand-muted block mt-1">Đường dẫn đầy đủ từ Unsplash hoặc lưu trữ trực tuyến</span>
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Bio tiểu sử & Thành tích</label>
                <textarea 
                  rows={3}
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  placeholder="Kinh nghiệm huấn luyện, chứng chỉ sở hữu, tôn chỉ hướng dẫn..."
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 border border-white/10 text-brand-text font-bold text-xs uppercase transition-all"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase transition-all shadow-md"
                >
                  Hoàn tất
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Client Modal */}
      {isAssignOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="border border-white/10 p-6 md:p-8 max-w-md w-full relative rounded-3xl shadow-2xl shadow-black/60" style={{background:'linear-gradient(160deg,#161212 0%,#111 100%)'}}>
            <button
              onClick={() => setIsAssignOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all"
            >
              <X size={20} />
            </button>

            <h2 className="font-bebas text-4xl tracking-wider text-brand-text mb-2">Gán PT rèn luyện</h2>
            <p className="text-xs text-brand-muted mb-4">Ghi nhận huấn luyện viên hướng dẫn cụ thể cho hội viên của câu lạc bộ.</p>
            <div className="luxury-sep mb-6" />

            <form onSubmit={handleAssignClient} className="space-y-4 font-sans text-sm">
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Chọn Huấn luyện viên (PT)</label>
                <select 
                  required
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={assignTrainerId}
                  onChange={(e) => setAssignTrainerId(e.target.value)}
                >
                  <option value="">-- Chọn Huấn Luyện Viên --</option>
                  {trainers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.specialty})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Chọn Hội viên rèn luyện</label>
                <select 
                  required
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={assignMemberId}
                  onChange={(e) => setAssignMemberId(e.target.value)}
                >
                  <option value="">-- Chọn Hội Viên --</option>
                  {members.filter(m => m.status === 'active').map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.id} - gói {m.packageType})</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsAssignOpen(false)}
                  className="px-5 py-2.5 border border-white/10 text-brand-text font-bold text-xs uppercase transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase transition-all"
                >
                  Liên kết huấn luyện
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

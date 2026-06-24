/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GymClass, GymMember } from '@/types';
import { Calendar, Plus, Users, UserPlus, Clock, Trash2, Edit2, X } from 'lucide-react';

interface ClassesProps {
  classes: GymClass[];
  members: GymMember[];
  onAddClass: (newClass: GymClass) => void;
  onUpdateClass: (updatedClass: GymClass) => void;
  onDeleteClass: (id: string) => void;
}

export default function Classes({
  classes,
  members,
  onAddClass,
  onUpdateClass,
  onDeleteClass
}: ClassesProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<GymClass | null>(null);
  
  // Book member form
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [bookClassId, setBookClassId] = useState('');
  const [bookMemberId, setBookMemberId] = useState('');

  // Class form fields
  const [formData, setFormData] = useState({
    title: '',
    timeRange: '',
    coach: '',
    room: '',
    capacity: 15,
    date: new Date().toISOString().split('T')[0]
  });

  const handleOpenAddModal = () => {
    setEditingClass(null);
    setFormData({
      title: '',
      timeRange: '18:00 - 19:30',
      coach: 'Coach Minh',
      room: 'Studio A (Power)',
      capacity: 15,
      date: new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cls: GymClass) => {
    setEditingClass(cls);
    setFormData({
      title: cls.title,
      timeRange: cls.timeRange,
      coach: cls.coach,
      room: cls.room || '',
      capacity: cls.capacity,
      date: cls.date
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.timeRange || !formData.coach) {
      alert("Vui lòng điền đủ Tên lớp, Giờ tập và Huấn luyện viên!");
      return;
    }

    if (editingClass) {
      const updated: GymClass = {
        ...editingClass,
        title: formData.title,
        timeRange: formData.timeRange,
        coach: formData.coach,
        room: formData.room,
        capacity: formData.capacity,
        date: formData.date
      };
      onUpdateClass(updated);
    } else {
      const newCls: GymClass = {
        id: `CLS-${Math.floor(100 + Math.random() * 900)}`,
        title: formData.title,
        timeRange: formData.timeRange,
        coach: formData.coach,
        room: formData.room || 'Studio chính',
        capacity: formData.capacity,
        enrolledIds: [],
        date: formData.date
      };
      onAddClass(newCls);
    }
    setIsModalOpen(false);
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookClassId || !bookMemberId) {
      alert("Vui lòng chọn đủ Lớp học và Hội viên!");
      return;
    }

    const cls = classes.find(c => c.id === bookClassId);
    if (!cls) return;

    if (cls.enrolledIds.includes(bookMemberId)) {
      alert("Hội viên này đã được đăng ký lớp học này trước đây!");
      return;
    }

    if (cls.enrolledIds.length >= cls.capacity) {
      alert("Lớp học đã đủ số lượng tối đa thành viên!");
      return;
    }

    const updatedClassObj: GymClass = {
      ...cls,
      enrolledIds: [...cls.enrolledIds, bookMemberId]
    };
    onUpdateClass(updatedClassObj);
    alert("Đăng ký thành viên tham gia lớp học thành công!");
    setIsBookOpen(false);
    setBookMemberId('');
  };

  const handleRemoveEnrollment = (cls: GymClass, enrollId: string) => {
    if (confirm("Xóa hội viên khỏi danh sách đăng ký lớp học này?")) {
      const updatedClassObj: GymClass = {
        ...cls,
        enrolledIds: cls.enrolledIds.filter(id => id !== enrollId)
      };
      onUpdateClass(updatedClassObj);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-bebas text-5xl tracking-wider text-brand-text">Lớp Học / Lịch Trình</h1>
          <p className="text-sm text-brand-muted">Lịch rèn luyện tập thể cường độ cao và hướng dẫn trực tiếp từ đội ngũ chuyên gia.</p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => {
              setIsBookOpen(true);
              setBookClassId(classes[0]?.id || '');
            }}
            className="px-5 py-3 border border-white/20 hover:border-brand-red text-brand-text font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 active:scale-95"
            id="class-book-btn"
          >
            <UserPlus size={14} /> Ghi danh hội viên
          </button>

          <button 
            onClick={handleOpenAddModal}
            className="px-5 py-3 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 active:scale-95"
            id="class-add-btn"
          >
            <Plus size={14} /> Tạo Lớp Học Mới
          </button>
        </div>
      </div>

      {/* Grid of Class Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map((cls) => {
          const isFull = cls.enrolledIds.length >= cls.capacity;

          return (
            <div key={cls.id} className="bg-brand-card border border-white/5 p-6 rounded-sm flex flex-col justify-between group hover:border-brand-red/30 transition-all duration-300 relative">
              
              {/* Management action dots */}
              <div className="absolute top-4 right-4 flex gap-1">
                <button 
                  onClick={() => handleOpenEditModal(cls)}
                  className="p-1.5 bg-black/40 hover:bg-white/10 border border-white/5 rounded-xs text-brand-muted hover:text-brand-text transition-colors"
                >
                  <Edit2 size={11} />
                </button>
                <button 
                  onClick={() => {
                    if (confirm(`Xóa lớp học "${cls.title}"?`)) {
                      onDeleteClass(cls.id);
                    }
                  }}
                  className="p-1.5 bg-black/40 hover:bg-brand-red/20 border border-white/5 rounded-xs text-brand-muted hover:text-brand-red transition-colors"
                >
                  <Trash2 size={11} />
                </button>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 bg-brand-red/10 border border-brand-red/30 text-brand-red text-[10px] font-mono tracking-widest font-black uppercase rounded-full">
                    {cls.id}
                  </span>
                  <span className="text-brand-muted text-[11px] font-mono">{cls.room || 'Studio'}</span>
                </div>

                <h3 className="font-bebas text-4xl text-brand-text group-hover:text-brand-red transition-colors mb-4 tracking-wide leading-none">
                  {cls.title}
                </h3>

                <div className="space-y-2.5 font-sans text-xs text-brand-muted mb-6">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-brand-red" />
                    <span>Thời gian: <strong className="text-brand-text font-semibold font-mono">{cls.timeRange}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-brand-red" />
                    <span>Huấn luyện viên: <strong className="text-brand-text font-semibold">{cls.coach}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-brand-red" />
                    <span>Ngày hoạt động: <span className="font-mono">{cls.date.split('-').reverse().join('/')}</span></span>
                  </div>
                </div>
              </div>

              {/* Attendance and Enrolled details list */}
              <div className="pt-4 border-t border-white/10 font-sans">
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="text-brand-muted">Đăng ký thành công:</span>
                  <span className={`font-mono font-bold ${isFull ? 'text-brand-red font-black' : 'text-brand-text'}`}>
                    {cls.enrolledIds.length} / {cls.capacity} {isFull && '(Đã đầy)'}
                  </span>
                </div>
                
                {/* Visual progression bar */}
                <div className="w-full bg-black/50 h-1.5 rounded-full overflow-hidden mb-4">
                  <div 
                    className={`h-full transition-all duration-500 ${isFull ? 'bg-brand-red' : 'bg-gradient-to-r from-brand-red-dark to-brand-red'}`}
                    style={{ width: `${(cls.enrolledIds.length / cls.capacity) * 100}%` }}
                  />
                </div>

                {/* List enrolled names with quick actions */}
                <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                  {cls.enrolledIds.length === 0 ? (
                    <span className="text-[11px] text-brand-muted italic">Chưa có hội viên rèn luyện đăng ký lớp này.</span>
                  ) : (
                    cls.enrolledIds.map(enrollId => {
                      const mObj = members.find(m => m.id === enrollId);
                      return (
                        <div key={enrollId} className="bg-brand-bg/60 border border-white/5 py-1 px-2 text-[11px] flex justify-between items-center rounded-xs">
                          <span className="text-brand-text truncate mr-2 font-medium">{mObj ? mObj.name : enrollId}</span>
                          <button 
                            onClick={() => handleRemoveEnrollment(cls, enrollId)}
                            className="text-brand-muted hover:text-brand-red font-black text-xs"
                            title="Xóa ra khỏi lớp"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Class Modal */}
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
              {editingClass ? 'Sửa thông tin lớp học' : 'Tạo lớp học mới'}
            </h2>
            <div className="luxury-sep mb-6" />

            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-sm">
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Chương trình / Tên lớp *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="Pilates Conditioning" 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Khung giờ tập luyện (VD: 08:00 - 09:30) *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="18:30 - 20:00" 
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                  value={formData.timeRange}
                  onChange={(e) => setFormData({...formData, timeRange: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Huấn luyện viên *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Coach Lan" 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                    value={formData.coach}
                    onChange={(e) => setFormData({...formData, coach: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Số chỗ tối đa</label>
                  <input 
                    type="number" 
                    required 
                    placeholder="15" 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                    value={formData.capacity}
                    onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value) || 10})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Phòng tập thiết lập</label>
                  <input 
                    type="text" 
                    placeholder="Studio A" 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                    value={formData.room}
                    onChange={(e) => setFormData({...formData, room: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Ngày rèn luyện</label>
                  <input 
                    type="date" 
                    required 
                    className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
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

      {/* Book Member Registration Modal */}
      {isBookOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 luxury-modal-overlay">
          <div className="border border-white/10 p-6 md:p-8 max-w-md w-full relative rounded-3xl shadow-2xl shadow-black/60" style={{background:'linear-gradient(160deg,#161212 0%,#111 100%)'}}>
            <button
              onClick={() => setIsBookOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-brand-red/20 border border-white/10 hover:border-brand-red/40 flex items-center justify-center text-brand-muted hover:text-white transition-all"
            >
              <X size={20} />
            </button>

            <h2 className="font-bebas text-4xl tracking-wider text-brand-text mb-2">Ghi danh lớp học</h2>
            <p className="text-xs text-brand-muted mb-4">Chọn lớp học đang tuyển sinh và hội viên muốn ghi danh.</p>
            <div className="luxury-sep mb-6" />

            <form onSubmit={handleBookSubmit} className="space-y-4 font-sans text-sm">
              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Lớp học mở hôm nay</label>
                <select 
                  required
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={bookClassId}
                  onChange={(e) => setBookClassId(e.target.value)}
                >
                  <option value="">-- Chọn lớp học --</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.title} ({c.timeRange}) - {c.enrolledIds.length}/{c.capacity} ghế</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-brand-muted text-xs block uppercase tracking-wider mb-1.5 font-bold">Hội viên đăng ký rèn luyện</label>
                <select 
                  required
                  className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red"
                  value={bookMemberId}
                  onChange={(e) => setBookMemberId(e.target.value)}
                >
                  <option value="">-- Chọn hội viên --</option>
                  {members.filter(m => m.status === 'active').map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.id} - {m.packageType})</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsBookOpen(false)}
                  className="px-5 py-2.5 border border-white/10 text-brand-text font-bold text-xs uppercase"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase"
                >
                  Xác nhận ghi danh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

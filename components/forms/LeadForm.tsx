"use client";

import React, { useState } from 'react';
import { trackFormSubmit } from '@/lib/analytics';

interface LeadFormProps {
  campaignName: string;
}

export function LeadForm({ campaignName }: LeadFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      trackFormSubmit(campaignName, false);
      alert('Vui lòng cung cấp Tên và Số điện thoại!');
      return;
    }

    // Success simulation
    trackFormSubmit(campaignName, true);
    setSubmitted(true);
    setName('');
    setPhone('');
    setEmail('');
    alert('Đăng ký tư vấn trải nghiệm thành công! HLV sẽ liên hệ bạn sớm nhất.');
  };

  return (
    <section id="lead-form" className="py-20 px-4 bg-brand-bg border-b border-white/5">
      <div className="max-w-md mx-auto bg-brand-card border border-white/10 p-6 md:p-8 rounded-sm">
        <h3 className="font-bebas text-3xl text-brand-text mb-2 text-center">Đăng Ký Nhận Tư Vấn VIP</h3>
        <p className="text-xs text-brand-muted text-center mb-6 font-sans">
          Hãy để lại thông tin, đội ngũ huấn luyện viên sẽ liên hệ thiết kế lộ trình cá nhân hóa miễn phí.
        </p>

        {submitted ? (
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 text-center space-y-2">
            <strong className="text-emerald-500 text-sm block">ĐĂNG KÝ THÀNH CÔNG!</strong>
            <p className="text-xs text-brand-muted font-sans">Cảm ơn bạn đã quan tâm. Chúng tôi sẽ gọi lại trong vòng 15 phút.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
            <div>
              <label className="text-brand-muted text-[10px] block uppercase tracking-wider mb-1.5 font-bold">Họ và tên *</label>
              <input
                type="text"
                required
                className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red text-xs"
                placeholder="Nguyễn Văn A"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="text-brand-muted text-[10px] block uppercase tracking-wider mb-1.5 font-bold">Số điện thoại *</label>
              <input
                type="text"
                required
                className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red font-mono text-xs"
                placeholder="09xx xxx xxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="text-brand-muted text-[10px] block uppercase tracking-wider mb-1.5 font-bold">Địa chỉ Email</label>
              <input
                type="email"
                className="w-full bg-brand-bg border border-white/10 p-2.5 text-brand-text focus:outline-none focus:border-brand-red text-xs"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-colors duration-300"
              >
                Nhận Lịch Hẹn Tư Vấn
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default LeadForm;

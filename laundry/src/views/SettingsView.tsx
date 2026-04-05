import React, { useEffect, useState } from 'react';
import { Icons } from '../constants';
import { apiRequest } from '../lib/api';

interface SettingsPayload {
  business_name: string;
  phone: string;
  address: string;
  email: string;
  website: string;
  open_time: string;
  close_time: string;
  tax_rate: number | string;
  receipt_note: string;
}

export const SettingsView: React.FC = () => {
  const [form, setForm] = useState<SettingsPayload>({
    business_name: '',
    phone: '',
    address: '',
    email: '',
    website: '',
    open_time: '',
    close_time: '',
    tax_rate: 0,
    receipt_note: ''
  });
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await apiRequest<SettingsPayload>('/settings');
        setForm(data);
      } catch {
        setStatus('error');
      }
    };

    loadSettings();
  }, []);

  const handleSave = async () => {
    setStatus('saving');
    try {
      const data = await apiRequest<SettingsPayload>('/settings', {
        method: 'PUT',
        body: form
      });
      setForm(data);
      setStatus('saved');
      window.setTimeout(() => setStatus('idle'), 1500);
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="mt-20 px-6 max-w-6xl mx-auto pb-12 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">Pengaturan</p>
          <h2 className="text-4xl font-extrabold font-headline text-on-surface">Pengaturan Usaha</h2>
          <p className="text-on-surface-variant mt-2">Atur profil, jam operasional, dan konfigurasi kasir.</p>
        </div>
        <button className="px-6 py-3 rounded-full primary-gradient text-on-primary font-bold" onClick={handleSave}>
          {status === 'saving' ? 'Menyimpan...' : status === 'saved' ? 'Tersimpan' : 'Simpan Semua'}
        </button>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold font-headline">Profil Laundry</h3>
            <p className="text-sm text-on-surface-variant">Informasi usaha yang tampil di struk dan portal pelanggan.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Nama Usaha</label>
              <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.business_name} onChange={(event) => setForm({ ...form, business_name: event.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Telepon</label>
              <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Alamat</label>
              <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Email</label>
              <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Website</label>
              <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} />
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <h3 className="text-lg font-bold font-headline">Notifikasi</h3>
            <p className="text-sm text-on-surface-variant">Atur pemberitahuan otomatis.</p>
          </div>
          {[
            { label: 'Pesanan selesai', desc: 'Kirim pesan saat cucian siap diambil.' },
            { label: 'Pembayaran diterima', desc: 'Kirim bukti pembayaran otomatis.' },
            { label: 'Promo pelanggan', desc: 'Kirim promo mingguan ke pelanggan.' }
          ].map((item) => (
            <div key={item.label} className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-on-surface">{item.label}</p>
                <p className="text-xs text-on-surface-variant">{item.desc}</p>
              </div>
              <div className="w-10 h-6 rounded-full bg-primary-fixed flex items-center px-1">
                <span className="w-4 h-4 rounded-full bg-primary"></span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold font-headline">Operasional & Kasir</h3>
            <p className="text-sm text-on-surface-variant">Atur jam operasional dan default kasir.</p>
          </div>
          <Icons.Settings className="w-6 h-6 text-primary" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jam Buka</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.open_time} onChange={(event) => setForm({ ...form, open_time: event.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jam Tutup</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.close_time} onChange={(event) => setForm({ ...form, close_time: event.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Pajak (%)</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={form.tax_rate} onChange={(event) => setForm({ ...form, tax_rate: event.target.value })} />
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Catatan Struk</label>
            <textarea className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" rows={3} value={form.receipt_note} onChange={(event) => setForm({ ...form, receipt_note: event.target.value })} />
          </div>
        </div>
      </section>
    </div>
  );
};

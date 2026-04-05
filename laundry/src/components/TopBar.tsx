import React from 'react';
import { Icons } from '../constants';
import { UserRole, View } from '../types';

interface TopBarProps {
  title?: string;
  onNavigate: (view: View) => void;
  currentView: View;
  userRole: UserRole;
}

export const TopBar: React.FC<TopBarProps> = ({ title, onNavigate, currentView, userRole }) => {
  const roleLabel: Record<UserRole, string> = {
    owner: 'Owner',
    admin: 'Admin',
    karyawan: 'Karyawan',
    pelanggan: 'Pelanggan'
  };

  const viewTitle: Record<View, string> = {
    login: 'Masuk',
    dashboard: 'Ringkasan Operasional',
    inventory: 'Katalog Layanan',
    staff: 'Akses & Staf',
    orders: 'Proses Cucian',
    transactions: 'Manajemen Transaksi',
    payments: 'Pembayaran',
    users: 'Manajemen Pengguna',
    roles: 'Manajemen Role',
    reports: 'Laporan',
    settings: 'Pengaturan',
    'new-transaction': 'Transaksi Baru',
    'customer-portal': 'Portal Pelanggan',
    receipt: 'Struk Pembayaran'
  };

  return (
    <header className="fixed top-0 right-0 left-0 md:left-64 glass-panel z-30 shadow-sm">
      <div className="flex justify-between items-center px-6 py-3 w-full font-headline font-semibold tracking-wide">
        <div className="md:hidden">
          <span className="text-xl font-bold tracking-tight text-cyan-900">Laundry Flow</span>
        </div>
        
        <div className="hidden md:flex items-center gap-6 text-slate-500">
          <div className="text-sm font-semibold text-on-surface-variant">
            {title ?? viewTitle[currentView]}
          </div>
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-primary-fixed text-on-primary-fixed-variant">
            {roleLabel[userRole]}
          </span>
        </div>

        <div className="flex items-center gap-4 text-cyan-800">
          <button className="p-2 rounded-full hover:bg-surface-container-low transition-colors scale-95 duration-200">
            <Icons.Notifications className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 pl-2 border-l border-outline-variant/30">
            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
              <Icons.User className="w-5 h-5 fill-on-primary-fixed-variant" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

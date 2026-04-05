import React from 'react';
import { Icons } from '../constants';
import { UserRole, View } from '../types';

interface SidebarProps {
  currentView: View;
  onNavigate: (view: View) => void;
  onLogout: () => void;
  userRole: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, onLogout, userRole }) => {
  const menuByRole: Record<UserRole, { id: View; label: string; icon: React.FC<{ className?: string }> }[]> = {
    owner: [
      { id: 'dashboard', label: 'Ringkasan Usaha', icon: Icons.Dashboard },
      { id: 'orders', label: 'Antrian & Proses', icon: Icons.Orders },
      { id: 'transactions', label: 'Transaksi', icon: Icons.Orders },
      { id: 'payments', label: 'Pembayaran', icon: Icons.Wallet },
      { id: 'new-transaction', label: 'Transaksi Baru', icon: Icons.PlusCircle },
      { id: 'inventory', label: 'Katalog Layanan', icon: Icons.Inventory },
      { id: 'users', label: 'Manajemen Pengguna', icon: Icons.Staff },
      { id: 'roles', label: 'Manajemen Role', icon: Icons.Security },
      { id: 'reports', label: 'Laporan', icon: Icons.Reports },
      { id: 'settings', label: 'Pengaturan', icon: Icons.Settings },
      { id: 'receipt', label: 'Struk & Bukti', icon: Icons.Receipt }
    ],
    admin: [
      { id: 'dashboard', label: 'Ringkasan Operasional', icon: Icons.Dashboard },
      { id: 'orders', label: 'Antrian & Proses', icon: Icons.Orders },
      { id: 'transactions', label: 'Transaksi', icon: Icons.Orders },
      { id: 'payments', label: 'Pembayaran', icon: Icons.Wallet },
      { id: 'new-transaction', label: 'Transaksi Baru', icon: Icons.PlusCircle },
      { id: 'inventory', label: 'Layanan & Harga', icon: Icons.Inventory },
      { id: 'users', label: 'Manajemen Pengguna', icon: Icons.Staff },
      { id: 'roles', label: 'Manajemen Role', icon: Icons.Security },
      { id: 'reports', label: 'Laporan', icon: Icons.Reports },
      { id: 'settings', label: 'Pengaturan', icon: Icons.Settings },
      { id: 'receipt', label: 'Struk Pembayaran', icon: Icons.Receipt }
    ],
    karyawan: [
      { id: 'orders', label: 'Proses Cucian', icon: Icons.Orders },
      { id: 'transactions', label: 'Transaksi', icon: Icons.Orders },
      { id: 'payments', label: 'Pembayaran', icon: Icons.Wallet },
      { id: 'new-transaction', label: 'Transaksi Baru', icon: Icons.PlusCircle },
      { id: 'inventory', label: 'Info Layanan', icon: Icons.Inventory },
      { id: 'receipt', label: 'Cetak Struk', icon: Icons.Receipt }
    ],
    pelanggan: [
      { id: 'customer-portal', label: 'Portal Pelanggan', icon: Icons.User }
    ]
  };

  const menuItems = menuByRole[userRole];
  const roleLabels: Record<UserRole, string> = {
    owner: 'Owner',
    admin: 'Admin',
    karyawan: 'Karyawan',
    pelanggan: 'Pelanggan'
  };

  return (
    <aside className="hidden md:flex flex-col h-screen w-64 bg-slate-50 py-6 px-4 space-y-2 font-sans text-sm font-medium z-40 shrink-0 sticky top-0 overflow-y-auto">
      <div className="mb-8 px-2">
        <h1 className="text-lg font-black text-cyan-900">Laundry Flow</h1>
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold opacity-60">Akses {roleLabels[userRole]}</p>
      </div>

      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as View)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all active:scale-95 ${
                isActive 
                  ? 'bg-white text-cyan-700 font-bold shadow-sm' 
                  : 'text-slate-500 hover:bg-slate-100 hover:translate-x-1'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'fill-cyan-700' : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-4 mt-4 border-t border-slate-200/50">
        {userRole !== 'owner' && userRole !== 'pelanggan' && (
          <button 
            onClick={() => onNavigate('new-transaction')}
            className="w-full py-3 px-4 rounded-full primary-gradient text-on-primary font-bold shadow-lg shadow-primary/20 hover:opacity-90 transition-opacity active:scale-95 text-xs mb-6"
          >
            Transaksi Cepat
          </button>
        )}
        <div className="space-y-1">
          <button className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:bg-slate-100 hover:translate-x-1 transition-all text-xs">
            <Icons.Help className="w-4 h-4" />
            <span>Pusat Bantuan</span>
          </button>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-error hover:bg-error-container/20 hover:translate-x-1 transition-all text-xs"
          >
            <Icons.Logout className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

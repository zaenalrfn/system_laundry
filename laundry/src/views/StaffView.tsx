import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Icons } from '../constants';
import { apiRequest } from '../lib/api';

interface StaffSummary {
  total: number;
  courier: number;
}

interface StaffItem {
  id: string;
  name: string;
  email: string;
  role: string;
  access: string;
  permissions: string;
}

export const StaffView: React.FC = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<StaffSummary>({ total: 0, courier: 0 });
  const [staff, setStaff] = useState<StaffItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStaff = async () => {
      setError(null);
      try {
        const data = await apiRequest<{ summary: StaffSummary; staff: StaffItem[] }>('/staff');
        setSummary(data.summary);
        setStaff(data.staff);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat staf');
      }
    };

    loadStaff();
  }, []);

  const getInitials = (name: string) => name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="pt-20 px-6 max-w-7xl mx-auto pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 flex flex-col justify-between p-8 bg-surface-container-low rounded-4xl"
        >
          <div>
            <span className="text-primary font-bold uppercase tracking-widest text-xs">Manajemen SDM</span>
            <h3 className="text-4xl font-headline font-extrabold text-on-surface mt-2 mb-4 leading-tight">Atur akses tim <br/>sesuai role</h3>
            <p className="text-on-surface-variant max-w-md">Kelola akses admin, operasional, dan logistik dari satu panel yang rapi.</p>
          </div>
          <div className="mt-8">
            <button className="primary-gradient text-on-primary px-8 py-4 rounded-full font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform flex items-center gap-3" onClick={() => navigate('/users')}>
              <Icons.PlusCircle className="w-5 h-5" />
              Tambah Karyawan
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-4">
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm flex items-center justify-between">
            <div>
              <p className="text-on-surface-variant text-sm font-medium">Total Personel</p>
              <p className="text-3xl font-headline font-bold text-on-surface mt-1">{summary.total}</p>
            </div>
            <div className="w-12 h-12 bg-primary-fixed rounded-2xl flex items-center justify-center text-on-primary-fixed-variant">
              <Icons.Staff className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm flex items-center justify-between">
            <div>
              <p className="text-on-surface-variant text-sm font-medium">Kurir Aktif</p>
              <p className="text-3xl font-headline font-bold text-on-surface mt-1">{summary.courier}</p>
            </div>
            <div className="w-12 h-12 bg-secondary-fixed rounded-2xl flex items-center justify-center text-on-secondary-fixed-variant">
              <Icons.Bike className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded-4xl p-8 shadow-sm">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h4 className="text-2xl font-headline font-bold text-on-surface">Akses Personel</h4>
            <p className="text-on-surface-variant text-sm mt-1">Daftar tim dan level izin yang berlaku</p>
          </div>
          <div className="relative">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
            <input className="pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-full text-sm focus:ring-2 focus:ring-primary/20 w-64" placeholder="Cari nama..." type="text" />
          </div>
        </div>

        <div className="space-y-3">
          {error && <div className="text-sm text-error">{error}</div>}
          {staff.map((member) => (
            <div key={member.id} className="grid grid-cols-12 items-center p-4 bg-surface-container-low/50 hover:bg-surface-container-high transition-colors rounded-2xl group cursor-pointer">
              <div className="col-span-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-sm bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant font-bold">
                  {getInitials(member.name)}
                </div>
                <div>
                  <p className="font-bold text-on-surface">{member.name}</p>
                  <p className="text-xs text-on-surface-variant">{member.email}</p>
                </div>
              </div>
              <div className="col-span-2">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  member.role === 'Admin' ? 'bg-primary/10 text-primary' :
                  member.role === 'Owner' ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant' :
                  'bg-secondary-container text-on-secondary-container'
                }`}>
                  {member.role}
                </span>
              </div>
              <div className="col-span-3">
                <p className="text-sm font-medium text-on-surface">{member.access}</p>
                <p className="text-[10px] text-on-surface-variant uppercase font-bold mt-0.5">{member.permissions}</p>
              </div>
              <div className="col-span-2 text-right">
                <div className="flex items-center justify-end -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center border-2 border-white">
                    <Icons.Inventory className="w-4 h-4" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center border-2 border-white">
                    <Icons.Reports className="w-4 h-4" />
                  </div>
                </div>
              </div>
              <div className="col-span-1 text-right">
                <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                  <Icons.More className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

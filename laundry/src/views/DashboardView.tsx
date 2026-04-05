import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Icons, IMAGES } from '../constants';
import { apiRequest } from '../lib/api';

interface DashboardSummary {
  revenue_today: number;
  payments_today: number;
  payments_count_today: number;
  transactions_today: number;
  customers_total: number;
  in_process: number;
  ready_count: number;
  recent_orders: Array<{
    id: string;
    customer: string;
    service: string;
    time: string;
    status: string;
    price: number;
  }>;
}

export const DashboardView: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSummary = async () => {
      setError(null);
      try {
        const data = await apiRequest<DashboardSummary>('/dashboard/summary');
        setSummary(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan');
      }
    };

    loadSummary();
  }, []);

  const recentOrders = useMemo(() => {
    if (!summary) {
      return [];
    }

    const images = [IMAGES.ORDER_1, IMAGES.ORDER_2, IMAGES.ORDER_3];
    return summary.recent_orders.map((order, index) => ({
      ...order,
      image: images[index % images.length]
    }));
  }, [summary]);

  return (
    <div className="mt-20 px-6 max-w-7xl mx-auto pb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 mb-8">
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Pendapatan Hari Ini</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-2xl font-black font-headline text-on-surface">Rp {summary?.payments_today?.toLocaleString('id-ID') ?? 0}</span>
            <Icons.Wallet className="w-7 h-7 text-primary" />
          </div>
          <p className="mt-2 text-xs text-on-surface-variant">{summary?.payments_count_today ?? 0} pembayaran</p>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Transaksi Hari Ini</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-2xl font-black font-headline text-on-surface">{summary?.transactions_today ?? 0}</span>
            <Icons.Orders className="w-7 h-7 text-secondary" />
          </div>
          <p className="mt-2 text-xs text-on-surface-variant">Total nilai Rp {summary?.revenue_today?.toLocaleString('id-ID') ?? 0}</p>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Dalam Proses</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-2xl font-black font-headline text-on-surface">{summary?.in_process ?? 0}</span>
            <Icons.Machine className="w-7 h-7 text-primary" />
          </div>
          <p className="mt-2 text-xs text-on-surface-variant">Antrian pencucian berjalan</p>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Siap Diambil</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-2xl font-black font-headline text-on-surface">{summary?.ready_count ?? 0}</span>
            <Icons.Check className="w-7 h-7 text-primary" />
          </div>
          <p className="mt-2 text-xs text-on-surface-variant">Selesai &amp; diambil</p>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Total Pelanggan</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-2xl font-black font-headline text-on-surface">{summary?.customers_total ?? 0}</span>
            <Icons.User className="w-7 h-7 text-secondary" />
          </div>
          <p className="mt-2 text-xs text-on-surface-variant">Akun terdaftar</p>
        </div>
      </div>

      <section>
        <div className="flex justify-between items-end mb-6">
          <div>
            <h3 className="font-headline text-2xl font-extrabold tracking-tight">Alur Transaksi Terbaru</h3>
            <p className="text-on-surface-variant text-sm">Update masuk, proses, dan pengambilan pelanggan</p>
          </div>
          <button className="text-primary font-bold text-sm flex items-center gap-1 hover:underline">
            Lihat Riwayat <Icons.ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          {error && (
            <div className="text-sm text-error">{error}</div>
          )}
          {recentOrders.map((order) => (
            <motion.div 
              key={order.id}
              whileHover={{ x: 4 }}
              className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm hover:bg-surface-container-high transition-colors group"
            >
              <img 
                src={order.image} 
                alt={order.customer} 
                className="w-12 h-12 rounded-lg object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <div className="flex justify-between">
                  <span className="font-bold">{order.id} — {order.customer}</span>
                  <span className="text-xs text-on-surface-variant">{order.time}</span>
                </div>
                <p className="text-xs text-on-surface-variant">{order.service}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                  order.status === 'selesai' ? 'bg-secondary-container text-on-secondary-container' :
                  order.status === 'diambil' ? 'bg-primary-fixed text-on-primary-fixed-variant' :
                  'bg-orange-100 text-orange-600'
                }`}>
                  {order.status}
                </span>
                <p className="text-sm font-bold text-primary">Rp {order.price.toLocaleString('id-ID')}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

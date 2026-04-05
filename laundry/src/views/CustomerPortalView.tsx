import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icons } from '../constants';
import { apiRequest, getStoredUser } from '../lib/api';

interface CustomerPortalViewProps {
  onLogout: () => void;
}

export const CustomerPortalView: React.FC<CustomerPortalViewProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [orders, setOrders] = useState<Array<{
    id: string | number;
    status: string;
    tanggal_masuk: string;
    tanggal_selesai?: string | null;
    total_harga: string | number;
    layanan_id: string | number;
  }>>([]);
  const [services, setServices] = useState<Array<{ id: string | number; nama_layanan: string; jenis: string; kategori: string; harga: string | number }>>([]);
  const [serviceMap, setServiceMap] = useState<Record<string, string>>({});
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [weight, setWeight] = useState('');
  const [items, setItems] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trackingQuery, setTrackingQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'proses' | 'selesai' | 'diambil'>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      if (!user?.id) {
        return;
      }
      try {
        const [trxData, servicesData] = await Promise.all([
          apiRequest<Array<{ id: string | number; status: string; tanggal_masuk: string; tanggal_selesai?: string | null; total_harga: string | number; layanan_id: string | number }>>(`/transactions?user_id=${user.id}`),
          apiRequest<Array<{ id: string | number; nama_layanan: string; jenis: string; kategori: string; harga: string | number }>>('/services')
        ]);
        setOrders(trxData);
        setServices(servicesData);
        const map = servicesData.reduce<Record<string, string>>((acc, service) => {
          acc[String(service.id)] = service.nama_layanan;
          return acc;
        }, {});
        setServiceMap(map);
        if (servicesData.length > 0) {
          setSelectedServiceId(String(servicesData[0].id));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat pesanan');
      }
    };

    loadOrders();
  }, [user?.id]);

  const activeOrder = useMemo(() => {
    return orders.find((order) => order.status === 'proses') ?? orders[0] ?? null;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (!trackingQuery.trim()) {
      return statusFilter === 'all' ? orders : orders.filter((order) => order.status === statusFilter);
    }
    const normalized = trackingQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesId = `trx-${order.id}`.toLowerCase().includes(normalized);
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesId && matchesStatus;
    });
  }, [orders, statusFilter, trackingQuery]);

  const historyOrders = useMemo(() => {
    return orders.filter((order) => order.status !== 'proses');
  }, [orders]);

  const statusSteps = useMemo(() => {
    const status = activeOrder?.status ?? '';
    const isDone = status === 'selesai' || status === 'diambil';
    return [
      { label: 'Diterima', icon: Icons.Check, active: Boolean(activeOrder), current: status === 'proses' },
      { label: 'Dicuci', icon: Icons.Water, active: status === 'proses' || isDone, current: status === 'proses' },
      { label: 'Dikeringkan', icon: Icons.Air, active: isDone, current: false },
      { label: 'Siap Diambil', icon: Icons.Inventory, active: isDone, current: status === 'diambil' }
    ];
  }, [activeOrder]);

  const selectedService = useMemo(() => {
    return services.find((service) => String(service.id) === String(selectedServiceId)) ?? null;
  }, [services, selectedServiceId]);

  const estimatedTotal = useMemo(() => {
    if (!selectedService) {
      return 0;
    }
    const price = Number(String(selectedService.harga).replace(/[^0-9]/g, '')) || 0;
    if (selectedService.jenis === 'kiloan') {
      return Math.round(price * (Number(weight) || 0));
    }
    return Math.round(price * (Number(items) || 0));
  }, [selectedService, weight, items]);

  const handleOrderSubmit = async () => {
    if (!user?.id || !selectedService) {
      setError('Pilih layanan terlebih dahulu.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const now = new Date();
      const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      await apiRequest('/transactions', {
        method: 'POST',
        body: {
          user_id: user.id,
          layanan_id: selectedService.id,
          berat: selectedService.jenis === 'kiloan' ? weight : 0,
          jumlah_item: selectedService.jenis === 'satuan' ? items : 0,
          total_harga: estimatedTotal,
          status: 'proses',
          tanggal_masuk: formatted,
          tanggal_selesai: ''
        }
      });

      const trxData = await apiRequest<Array<{ id: string | number; status: string; tanggal_masuk: string; total_harga: string | number; layanan_id: string | number }>>(`/transactions?user_id=${user.id}`);
      setOrders(trxData);
      setWeight('');
      setItems('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat pesanan');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-background min-h-screen pb-32">
      <nav className="fixed top-0 w-full z-50 glass-panel shadow-sm">
        <div className="flex justify-between items-center px-6 py-3 w-full max-w-7xl mx-auto">
          <div className="text-xl font-bold tracking-tight text-cyan-900 font-headline">Laundry Flow</div>
          <div className="hidden md:flex items-center space-x-8">
            <a className="font-headline font-semibold tracking-wide text-cyan-700 border-b-2 border-cyan-700" href="#beranda">Beranda</a>
            <a className="font-headline font-semibold tracking-wide text-slate-500 hover:text-cyan-600 transition-colors" href="#tracking">Lacak Pesanan</a>
            <a className="font-headline font-semibold tracking-wide text-slate-500 hover:text-cyan-600 transition-colors" href="#services">Layanan</a>
            <a className="font-headline font-semibold tracking-wide text-slate-500 hover:text-cyan-600 transition-colors" href="#order">Buat Pesanan</a>
          </div>
          <div className="flex items-center space-x-4">
            <button className="text-cyan-800 hover:text-cyan-600 transition-colors"><Icons.Notifications className="w-5 h-5" /></button>
            <button onClick={onLogout} className="text-cyan-800 hover:text-cyan-600 transition-colors"><Icons.User className="w-5 h-5" /></button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-24 space-y-8" id="beranda">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-4xl font-extrabold font-headline tracking-tight text-on-surface">Selamat datang kembali, {user?.nama ?? 'Pelanggan'}!</h1>
            <p className="text-on-surface-variant text-lg">Pantau status cucian kamu secara real-time.</p>
          </div>
          <div className="flex items-center gap-3 bg-primary-fixed p-4 rounded-xl shadow-sm">
            <div className="bg-primary text-white p-2 rounded-full">
              <Icons.Star className="w-5 h-5 fill-white" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-on-primary-fixed-variant">Poin Pelanggan</p>
              <p className="text-2xl font-black font-headline text-on-primary-fixed">1.240 <span className="text-sm font-medium">poin</span></p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-surface-container-lowest p-8 rounded-4xl shadow-sm">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-xl font-bold font-headline">Pesanan Aktif {activeOrder ? `TRX-${activeOrder.id}` : '-'}</h2>
                <span className="bg-secondary-fixed text-on-secondary-fixed-variant px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase">
                  {activeOrder?.status ?? 'Belum ada'}
                </span>
              </div>
              <div className="relative py-4">
                <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className={`h-full primary-gradient ${activeOrder ? 'w-3/4' : 'w-0'}`}></div>
                </div>
                <div className="flex justify-between mt-6">
                  {statusSteps.map((step, i) => (
                    <div key={i} className={`flex flex-col items-center gap-2 ${!step.active ? 'opacity-40' : ''}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
                        step.current ? 'bg-white text-primary ring-2 ring-primary' : step.active ? 'bg-primary text-white' : 'bg-surface-container-highest text-on-surface-variant'
                      }`}>
                        <step.icon className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-on-surface uppercase tracking-tighter">{step.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-10 p-6 bg-surface-container-low rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                    <Icons.Bike className="text-primary w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">Perkiraan Selesai</p>
                    <p className="text-xs text-on-surface-variant">{activeOrder?.tanggal_selesai ?? activeOrder?.tanggal_masuk ?? '-'}</p>
                  </div>
                </div>
                <button
                  className="bg-primary-container text-on-primary-container px-6 py-2.5 rounded-full text-sm font-bold shadow-sm"
                  onClick={() => {
                    if (activeOrder?.id) {
                      navigate(`/receipt?id=${activeOrder.id}`);
                    }
                  }}
                >
                  Detail
                </button>
              </div>
            </div>

            <div className="space-y-4" id="tracking">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
                <h3 className="text-lg font-bold font-headline">Lacak Pesanan</h3>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
                    <input
                      className="pl-9 pr-4 py-2 rounded-full bg-surface-container-low border-none text-sm focus:ring-2 focus:ring-primary"
                      placeholder="Masukkan kode TRX-..."
                      value={trackingQuery}
                      onChange={(event) => setTrackingQuery(event.target.value)}
                    />
                  </div>
                  <select
                    className="px-4 py-2 rounded-full bg-surface-container-low text-sm focus:ring-2 focus:ring-primary"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                  >
                    <option value="all">Semua</option>
                    <option value="proses">Proses</option>
                    <option value="selesai">Selesai</option>
                    <option value="diambil">Diambil</option>
                  </select>
                </div>
              </div>
              <div className="space-y-3">
                {error && (
                  <div className="text-xs text-error">{error}</div>
                )}
                {filteredOrders.map((order) => (
                  <div key={order.id} className="bg-surface-container-lowest p-5 rounded-2xl flex items-center justify-between hover:bg-surface-container-high transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-secondary-container rounded-full flex items-center justify-center text-secondary">
                        <Icons.Receipt className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-on-surface">TRX-{order.id} • {serviceMap[String(order.layanan_id)] ?? 'Layanan'}</p>
                        <p className="text-xs text-on-surface-variant">{order.tanggal_masuk}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-on-surface">Rp {Number(order.total_harga).toLocaleString('id-ID')}</p>
                      <p className="text-[10px] font-bold text-secondary-fixed-dim uppercase">{order.status}</p>
                    </div>
                  </div>
                ))}
                {filteredOrders.length === 0 && (
                  <div className="text-xs text-on-surface-variant">Belum ada pesanan.</div>
                )}
              </div>
            </div>
            <div className="space-y-4" id="history">
              <h3 className="text-lg font-bold font-headline px-2">Riwayat Pesanan</h3>
              <div className="space-y-3">
                {historyOrders.map((order) => (
                  <div key={order.id} className="bg-surface-container-lowest p-5 rounded-2xl flex items-center justify-between hover:bg-surface-container-high transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-secondary-container rounded-full flex items-center justify-center text-secondary">
                        <Icons.Receipt className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-on-surface">TRX-{order.id} • {serviceMap[String(order.layanan_id)] ?? 'Layanan'}</p>
                        <p className="text-xs text-on-surface-variant">{order.tanggal_masuk}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-on-surface">Rp {Number(order.total_harga).toLocaleString('id-ID')}</p>
                      <p className="text-[10px] font-bold text-secondary-fixed-dim uppercase">{order.status}</p>
                    </div>
                  </div>
                ))}
                {historyOrders.length === 0 && (
                  <div className="text-xs text-on-surface-variant">Belum ada riwayat.</div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-on-surface text-surface p-8 rounded-4xl overflow-hidden relative">
              <h2 className="text-xl font-bold font-headline mb-6 relative z-10">Keuntungan Member</h2>
              <ul className="space-y-6 relative z-10">
                <li className="flex items-start gap-4">
                  <div className="mt-1 bg-primary p-1.5 rounded-lg"><Icons.Zap className="w-4 h-4" /></div>
                  <div>
                    <p className="font-bold">Layanan Express</p>
                    <p className="text-sm opacity-60">Gratis proses 6 jam untuk semua kiloan.</p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <div className="mt-1 bg-secondary p-1.5 rounded-lg"><Icons.Security className="w-4 h-4" /></div>
                  <div>
                    <p className="font-bold">Perlindungan</p>
                    <p className="text-sm opacity-60">Ganti rugi hingga 10x biaya laundry bila rusak.</p>
                  </div>
                </li>
              </ul>
              <button className="mt-8 w-full py-4 primary-gradient rounded-full font-bold text-on-primary">Upgrade Member</button>
            </div>
            <div className="bg-surface-container-low p-8 rounded-4xl relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-lg font-bold font-headline mb-2">Reward Berikutnya</h3>
                <p className="text-sm text-on-surface-variant mb-6">Kumpulkan 260 poin lagi untuk voucher cuci gratis.</p>
                <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden mb-2">
                  <div className="h-full w-[82%] bg-primary-container"></div>
                </div>
                <p className="text-xs font-bold text-right text-primary">82% Tercapai</p>
              </div>
            </div>
          </div>
        </div>

        <section id="services" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold font-headline">Layanan</h2>
            <span className="text-xs text-on-surface-variant">Harga terbaru</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {services.map((service) => (
              <div key={service.id} className="bg-surface-container-lowest p-5 rounded-3xl shadow-sm">
                <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">{service.kategori}</p>
                <h3 className="text-lg font-bold mt-2">{service.nama_layanan}</h3>
                <p className="text-xs text-on-surface-variant capitalize">{service.jenis}</p>
                <p className="text-lg font-bold text-primary mt-4">Rp {Number(String(service.harga).replace(/[^0-9]/g, '')).toLocaleString('id-ID')} <span className="text-xs font-normal text-on-surface-variant">/{service.jenis === 'kiloan' ? 'kg' : 'item'}</span></p>
              </div>
            ))}
            {services.length === 0 && (
              <div className="text-xs text-on-surface-variant">Belum ada layanan.</div>
            )}
          </div>
        </section>

        <section id="order" className="bg-surface-container-lowest p-8 rounded-4xl shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold font-headline">Buat Pesanan</h2>
              <p className="text-sm text-on-surface-variant">Pilih layanan lalu isi detailnya.</p>
            </div>
            <Icons.Receipt className="w-8 h-8 text-primary" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Layanan</label>
              <select className="w-full mt-2 rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary" value={selectedServiceId} onChange={(event) => setSelectedServiceId(event.target.value)}>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>{service.nama_layanan}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Berat (kg)</label>
              <input className="w-full mt-2 rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary" value={weight} onChange={(event) => setWeight(event.target.value)} disabled={selectedService?.jenis !== 'kiloan'} />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jumlah Item</label>
              <input className="w-full mt-2 rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary" value={items} onChange={(event) => setItems(event.target.value)} disabled={selectedService?.jenis !== 'satuan'} />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-on-surface-variant">Estimasi Total</span>
            <span className="text-lg font-bold text-primary">Rp {estimatedTotal.toLocaleString('id-ID')}</span>
          </div>
          <button className="w-full py-3 rounded-full primary-gradient text-on-primary font-bold" onClick={handleOrderSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Mengirim Pesanan...' : 'Kirim Pesanan'}
          </button>
        </section>
      </main>
    </div>
  );
};

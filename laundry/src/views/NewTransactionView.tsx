import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icons } from '../constants';
import { apiRequest } from '../lib/api';

interface ServiceItem {
  id: string | number;
  nama_layanan: string;
  jenis: 'kiloan' | 'satuan';
  kategori: 'reguler' | 'express';
  harga: string | number;
}

interface CustomerItem {
  id: string;
  name: string;
  email: string;
}

interface DetailItem {
  keterangan: string;
  qty: string;
  subtotal: string;
}

export const NewTransactionView: React.FC = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [customerId, setCustomerId] = useState<string>('');
  const [berat, setBerat] = useState('');
  const [jumlahItem, setJumlahItem] = useState('');
  const [status, setStatus] = useState('proses');
  const [tanggalMasuk, setTanggalMasuk] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [detailItems, setDetailItems] = useState<DetailItem[]>([]);
  const [detailForm, setDetailForm] = useState<DetailItem>({ keterangan: '', qty: '', subtotal: '' });
  const [manualTotal, setManualTotal] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [activeWarning, setActiveWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [servicesData, customersData] = await Promise.all([
          apiRequest<ServiceItem[]>('/services'),
          apiRequest<CustomerItem[]>('/customers')
        ]);
        setServices(servicesData);
        setCustomers(customersData);
        if (servicesData.length > 0) {
          setSelectedServiceId(String(servicesData[0].id));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat data transaksi');
      }
    };

    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setTanggalMasuk(formatted);

    loadData();
  }, []);

  useEffect(() => {
    const checkActiveTransaction = async () => {
      if (!customerId) {
        setActiveWarning(null);
        return;
      }
      try {
        const data = await apiRequest<{ id: string | number; status: string }[]>(`/transactions?user_id=${customerId}`);
        const hasActive = data.some((trx) => trx.status === 'proses' || trx.status === 'selesai');
        setActiveWarning(hasActive ? 'Pelanggan masih punya transaksi aktif. Selesaikan dulu sebelum buat transaksi baru.' : null);
      } catch {
        setActiveWarning(null);
      }
    };

    checkActiveTransaction();
  }, [customerId]);

  const selectedService = useMemo(() => {
    return services.find((service) => String(service.id) === String(selectedServiceId)) ?? null;
  }, [services, selectedServiceId]);

  const serviceJenis = selectedService?.jenis.toLowerCase() ?? '';
  const isKiloan = serviceJenis === 'kiloan';
  const isSatuan = serviceJenis === 'satuan';

  useEffect(() => {
    if (isKiloan) {
      setJumlahItem('');
    } else if (isSatuan) {
      setBerat('');
    }
  }, [isKiloan, isSatuan]);

  const computedTotal = useMemo(() => {
    if (!selectedService) {
      return 0;
    }

    const price = Number(String(selectedService.harga).replace(/[^0-9]/g, '')) || 0;
    if (serviceJenis === 'kiloan') {
      const weight = Number(berat) || 0;
      return Math.round(price * weight);
    }

    const count = Number(jumlahItem) || 0;
    return Math.round(price * count);
  }, [selectedService, berat, jumlahItem]);

  const detailTotal = useMemo(() => {
    return detailItems.reduce((acc, item) => acc + (Number(item.subtotal) || 0), 0);
  }, [detailItems]);

  const totalHarga = manualTotal
    ? Number(manualTotal) || 0
    : detailItems.length > 0
      ? detailTotal
      : computedTotal;

  const handleAddDetail = () => {
    if (!detailForm.keterangan || !detailForm.qty || !detailForm.subtotal) {
      return;
    }
    setDetailItems([...detailItems, detailForm]);
    setDetailForm({ keterangan: '', qty: '', subtotal: '' });
  };

  const handleSubmit = async () => {
    if (!customerId || !selectedService) {
      setError('Pilih pelanggan dan layanan terlebih dahulu.');
      return;
    }

    if (activeWarning) {
      setError(activeWarning);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const trx = await apiRequest<{ id: string | number }>('/transactions', {
        method: 'POST',
        body: {
          user_id: customerId,
          layanan_id: selectedService.id,
          berat: selectedService.jenis.toLowerCase() === 'kiloan' ? berat : 0,
          jumlah_item: selectedService.jenis.toLowerCase() === 'satuan' ? jumlahItem : 0,
          total_harga: totalHarga,
          status,
          tanggal_masuk: tanggalMasuk,
          tanggal_selesai: tanggalSelesai
        }
      });

      if (detailItems.length > 0) {
        await Promise.all(detailItems.map((detail) => apiRequest(`/transactions/${trx.id}/details`, {
          method: 'POST',
          body: detail
        })));
      }

      navigate(`/payments?transaksi_id=${trx.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan transaksi');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-24 px-4 sm:px-6 lg:px-12 pb-32 flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto">
      <div className="flex-1 space-y-8">
        <div className="space-y-2">
          <span className="px-3 py-1 bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold uppercase tracking-widest rounded-full">Langkah 02 dari 03</span>
          <h2 className="text-3xl font-extrabold text-on-surface leading-tight">Layanan &amp; Item</h2>
          <p className="text-on-surface-variant max-w-md">Pilih layanan sesuai kategori dan isi detail agar harga otomatis akurat.</p>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-error-container text-on-error-container text-sm font-semibold">
            {error}
          </div>
        )}
        {activeWarning && !error && (
          <div className="px-4 py-3 rounded-xl bg-error-container text-on-error-container text-sm font-semibold">
            {activeWarning}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="md:col-span-2 space-y-4">
            <label className="block text-sm font-bold text-on-surface-variant px-1">Pilih Layanan</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {services.map((service) => {
                const isSelected = String(service.id) === String(selectedServiceId);
                const price = Number(String(service.harga).replace(/[^0-9]/g, '')) || 0;
                const suffix = service.jenis === 'kiloan' ? '/kg' : '/item';
                return (
                  <button
                    key={service.id}
                    className={`relative group cursor-pointer p-5 rounded-4xl ${isSelected ? 'bg-surface-container-lowest ring-2 ring-primary' : 'bg-surface-container-low hover:bg-surface-container-lowest'} transition-all duration-300 text-left`}
                    onClick={() => setSelectedServiceId(String(service.id))}
                  >
                    {isSelected && (
                      <div className="absolute top-4 right-4 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white">
                        <Icons.CheckMark className="w-4 h-4" />
                      </div>
                    )}
                    <div className={`w-12 h-12 ${isSelected ? 'bg-primary-fixed text-primary' : 'bg-surface-container-highest text-on-surface-variant'} rounded-2xl flex items-center justify-center mb-4`}
                    >
                      <Icons.Machine className="w-8 h-8" />
                    </div>
                    <h3 className="font-bold text-on-surface mb-1">{service.nama_layanan}</h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed capitalize">{service.jenis} • {service.kategori}</p>
                    <div className="mt-4 text-primary font-bold text-sm">Rp {price.toLocaleString('id-ID')} <span className="font-normal text-on-surface-variant">{suffix}</span></div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl space-y-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">Data Pelanggan</label>
              <Icons.User className="text-primary w-6 h-6" />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Pelanggan</label>
              <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary" value={customerId} onChange={(event) => setCustomerId(event.target.value)}>
                <option value="">Pilih pelanggan</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>{customer.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Status</label>
                <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary" value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="proses">proses</option>
                  <option value="selesai">selesai</option>
                  <option value="diambil">diambil</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Masuk</label>
                <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary" value={tanggalMasuk} onChange={(event) => setTanggalMasuk(event.target.value)} />
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl space-y-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">Input Berat / Item</label>
              <Icons.Scale className="text-primary w-6 h-6" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Berat (kg)</label>
                <input
                  className="w-full rounded-2xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary disabled:opacity-60"
                  type="number"
                  value={berat}
                  onChange={(event) => setBerat(event.target.value)}
                  disabled={isSatuan}
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jumlah Item</label>
                <input
                  className="w-full rounded-2xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary disabled:opacity-60"
                  type="number"
                  value={jumlahItem}
                  onChange={(event) => setJumlahItem(event.target.value)}
                  disabled={isKiloan}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Total Harga</label>
              <input className="w-full rounded-2xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary" value={manualTotal || String(computedTotal)} onChange={(event) => setManualTotal(event.target.value)} />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Selesai</label>
                <input
                  className="w-full rounded-2xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary"
                  type="date"
                  value={tanggalSelesai}
                  onChange={(event) => setTanggalSelesai(event.target.value)}
                />
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl space-y-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-on-surface-variant uppercase tracking-wider">Rincian Item</label>
              <button className="text-primary font-bold text-xs flex items-center gap-1 hover:underline" onClick={handleAddDetail}>
                <Icons.PlusCircle className="w-4 h-4" /> Tambah Item
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input className="rounded-xl bg-surface-container-low border-none px-3 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="Keterangan" value={detailForm.keterangan} onChange={(event) => setDetailForm({ ...detailForm, keterangan: event.target.value })} />
              <input className="rounded-xl bg-surface-container-low border-none px-3 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="Qty" value={detailForm.qty} onChange={(event) => setDetailForm({ ...detailForm, qty: event.target.value })} />
              <input className="rounded-xl bg-surface-container-low border-none px-3 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="Subtotal" value={detailForm.subtotal} onChange={(event) => setDetailForm({ ...detailForm, subtotal: event.target.value })} />
            </div>
            <div className="space-y-3 max-h-40 overflow-y-auto pr-2">
              {detailItems.map((item, index) => (
                <div key={`${item.keterangan}-${index}`} className="flex justify-between items-center p-3 bg-surface-container-low rounded-xl">
                  <span className="text-sm font-medium text-on-surface">{item.keterangan}</span>
                  <span className="text-sm font-bold text-on-surface">x{item.qty}</span>
                </div>
              ))}
              {detailItems.length === 0 && (
                <p className="text-xs text-on-surface-variant">Belum ada rincian.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <aside className="w-full lg:w-96">
        <div className="lg:sticky lg:top-28 bg-white rounded-5xl shadow-[0px_12px_32px_rgba(24,26,46,0.06)] overflow-hidden border-2 border-primary-fixed/30">
          <div className="primary-gradient p-6 sm:p-8 text-white">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">Ringkasan Transaksi</h3>
                <p className="text-2xl font-black tracking-tight">Draft</p>
              </div>
              <Icons.Receipt className="bg-white/20 p-2 rounded-xl w-10 h-10" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-80">Pelanggan</span>
                <span className="text-sm font-bold">{customers.find((c) => c.id === customerId)?.name ?? '-'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-80">Layanan</span>
                <span className="text-sm font-bold">{selectedService?.nama_layanan ?? '-'}</span>
              </div>
            </div>
          </div>
          <div className="p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant">Total</span>
                <span className="font-bold text-on-surface">Rp {totalHarga.toLocaleString('id-ID')}</span>
              </div>
            </div>
            <button 
              onClick={handleSubmit}
              className="w-full py-4 bg-primary text-white rounded-full font-bold flex items-center justify-center gap-2 hover:-translate-y-0.5 transition-all shadow-md disabled:opacity-70"
              disabled={isSubmitting || Boolean(activeWarning)}
            >
              {isSubmitting ? 'Menyimpan...' : 'Lanjut ke Pembayaran'}
              <Icons.ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};

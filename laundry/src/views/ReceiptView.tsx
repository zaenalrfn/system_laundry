import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icons, IMAGES } from '../constants';
import { apiRequest } from '../lib/api';

interface SettingsPayload {
  business_name: string;
  phone: string;
  address: string;
  email: string;
  website: string;
  receipt_note: string;
}

interface TransactionDetail {
  keterangan: string;
  qty: string | number;
  subtotal: string | number;
}

interface TransactionItem {
  id: string | number;
  user_id: string | number;
  layanan_id: string | number;
  berat: string | number;
  jumlah_item: string | number;
  total_harga: string | number;
  status: string;
  tanggal_masuk: string;
  tanggal_selesai?: string | null;
  details?: TransactionDetail[];
}

interface PaymentItem {
  transaksi_id: string | number;
  metode: string;
  jumlah_bayar: string | number;
  tanggal_bayar: string;
}

interface UserItem {
  id: string | number;
  nama: string;
  email: string;
}

interface ServiceItem {
  id: string | number;
  nama_layanan: string;
}

export const ReceiptView: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [settings, setSettings] = useState<SettingsPayload | null>(null);
  const [transaction, setTransaction] = useState<TransactionItem | null>(null);
  const [user, setUser] = useState<UserItem | null>(null);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [service, setService] = useState<ServiceItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchId, setSearchId] = useState('');

  useEffect(() => {
    const loadReceipt = async () => {
      const id = searchParams.get('id');
      if (!id) {
        setTransaction(null);
        setUser(null);
        setPayments([]);
        setService(null);
        setError(null);
        return;
      }

      try {
        const [settingsData, trxData, paymentsData] = await Promise.all([
          apiRequest<SettingsPayload>('/settings'),
          apiRequest<TransactionItem>(`/transactions/${id}`),
          apiRequest<PaymentItem[]>(`/payments?transaksi_id=${id}`)
        ]);

        setSettings(settingsData);
        setTransaction(trxData);
        setPayments(paymentsData);

        const userData = await apiRequest<UserItem>(`/users/${trxData.user_id}`);
        setUser(userData);

        const serviceData = await apiRequest<ServiceItem>(`/services/${trxData.layanan_id}`);
        setService(serviceData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat struk');
      }
    };

    loadReceipt();
  }, [searchParams]);

  const paymentMethod = payments[0]?.metode ?? '-';
  const details = transaction?.details ?? [];
  const detailTotal = details.reduce((acc, item) => acc + (Number(item.subtotal) || 0), 0);
  const totalHarga = details.length > 0 ? detailTotal : Number(transaction?.total_harga ?? 0);

  const detailRows = useMemo(() => {
    if (details.length > 0) {
      return details.map((item) => ({
        label: item.keterangan,
        weight: '-',
        qty: item.qty,
        subtotal: Number(item.subtotal)
      }));
    }

    if (transaction && service) {
      return [{
        label: service.nama_layanan,
        weight: transaction.berat ? `${transaction.berat} kg` : '-',
        qty: transaction.jumlah_item ? `${transaction.jumlah_item} item` : '-',
        subtotal: totalHarga
      }];
    }

    return [];
  }, [details, transaction, service, totalHarga]);

  return (
    <div className="pt-24 pb-20 px-4 flex justify-center max-w-7xl mx-auto">
      <div className="max-w-4xl w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold font-headline text-on-surface">Struk Transaksi</h1>
            <p className="text-on-surface-variant text-sm">Unduh atau bagikan struk ini kepada pelanggan.</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-highest text-primary font-semibold text-sm hover:scale-95 transition-transform">
              <Icons.Share className="w-4 h-4" /> Bagikan
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-full primary-gradient text-on-primary font-semibold text-sm hover:scale-95 transition-transform shadow-lg shadow-primary/20">
              <Icons.Download className="w-4 h-4" /> Unduh PDF
            </button>
          </div>
        </div>

        <div className="mb-6 p-4 rounded-2xl bg-surface-container-low flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1">
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Cari ID Transaksi</label>
            <input
              className="mt-2 w-full rounded-xl bg-surface-container-lowest border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary"
              placeholder="Contoh: 23"
              value={searchId}
              onChange={(event) => setSearchId(event.target.value)}
            />
          </div>
          <button
            className="px-6 py-3 rounded-full primary-gradient text-on-primary font-bold text-sm"
            onClick={() => {
              if (searchId.trim()) {
                setSearchParams({ id: searchId.trim() });
              }
            }}
          >
            Tampilkan Struk
          </button>
        </div>

        <div className="bg-surface-container-lowest rounded-4xl overflow-hidden shadow-[0px_12px_32px_rgba(24,26,46,0.06)] relative">
          <div className="h-3 w-full primary-gradient"></div>
          <div className="p-8 md:p-12">
            {error && (
              <div className="mb-6 px-4 py-3 rounded-xl bg-error-container text-on-error-container text-sm font-semibold">
                {error}
              </div>
            )}
            <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary-fixed flex items-center justify-center text-primary">
                    <Icons.Water className="w-8 h-8 fill-primary" />
                  </div>
                  <span className="text-2xl font-black font-headline tracking-tighter text-cyan-900">{settings?.business_name ?? 'Laundry Flow'}</span>
                </div>
                <div className="text-on-surface-variant text-sm leading-relaxed max-w-xs">
                  {settings?.address ?? '-'}<br />
                  {settings?.phone ?? '-'}<br />
                  {settings?.email ?? '-'}
                </div>
              </div>
              <div className="text-right flex flex-col items-end">
                <div className="px-4 py-1.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-xs font-bold uppercase tracking-widest mb-4">
                  {payments.length > 0 ? 'LUNAS' : 'BELUM LUNAS'} • {paymentMethod.toUpperCase()}
                </div>
                <div className="space-y-1">
                  <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider">ID Transaksi</p>
                  <p className="text-xl font-headline font-bold text-on-surface">TRX-{transaction?.id ?? '-'}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 rounded-3xl bg-surface-container-low mb-12">
              <div className="space-y-6">
                <div>
                  <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-2">Detail Pelanggan</p>
                  <p className="text-lg font-bold text-on-surface font-headline">{user?.nama ?? '-'}</p>
                  <p className="text-on-surface-variant text-sm">{user?.email ?? '-'}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-2">Layanan</p>
                  <p className="text-on-surface font-semibold">{service?.nama_layanan ?? '-'}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-2">Metode Pembayaran</p>
                  <div className="flex items-center gap-2 text-on-surface">
                    <Icons.Wallet className="text-primary w-5 h-5" />
                    <span className="font-semibold">{paymentMethod}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-2">Tanggal Masuk</p>
                  <span className="text-on-surface font-bold block">{transaction?.tanggal_masuk ?? '-'}</span>
                </div>
                <div>
                  <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-2">Target Selesai</p>
                  <span className="text-primary font-bold block">{transaction?.tanggal_selesai ?? '-'}</span>
                </div>
                <div className="col-span-2 mt-4 pt-4 border-t border-outline-variant/20">
                  <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-1">Catatan</p>
                  <p className="text-on-surface-variant text-sm italic">"{settings?.receipt_note ?? '-'}"</p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden mb-12">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-on-surface-variant text-xs font-bold uppercase tracking-widest border-b border-outline-variant/10">
                    <th className="pb-4 pl-4">Layanan</th>
                    <th className="pb-4 text-center">Berat</th>
                    <th className="pb-4 text-center">Jumlah</th>
                    <th className="pb-4 text-right pr-4">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {detailRows.map((item, index) => (
                    <tr key={`${item.label}-${index}`} className={index % 2 === 0 ? 'group hover:bg-surface-container-high transition-colors' : 'bg-surface-container-low/50'}>
                      <td className="py-6 pl-4 font-bold">{item.label}</td>
                      <td className="py-6 text-center text-on-surface-variant">{item.weight}</td>
                      <td className="py-6 text-center font-semibold">{item.qty}</td>
                      <td className="py-6 text-right font-bold pr-4">Rp {item.subtotal.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start gap-12">
              <div className="flex-1 space-y-6">
                <div className="p-6 rounded-2xl bg-surface-container-low border border-outline-variant/10">
                  <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-3">Garansi Layanan</p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2 text-xs text-on-surface-variant">
                      <Icons.CheckMark className="text-primary w-4 h-4" /> 100% puas atau cuci ulang gratis
                    </li>
                  </ul>
                </div>
                <div className="flex items-center gap-4">
                  <img src={IMAGES.QR} alt="QR Code" className="w-20 h-20 rounded-xl" referrerPolicy="no-referrer" />
                  <div className="text-[10px] text-on-surface-variant leading-tight">
                    Scan untuk pantau status secara langsung<br />
                    Bukti pembayaran digital resmi<br />
                    Laundry Flow v2.4
                  </div>
                </div>
              </div>
              <div className="w-full md:w-80 space-y-3">
                <div className="flex justify-between items-center text-on-surface-variant">
                  <span className="text-sm">Subtotal</span>
                  <span className="font-semibold">Rp {totalHarga.toLocaleString('id-ID')}</span>
                </div>
                <div className="h-px bg-outline-variant/20 my-2"></div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-lg font-bold text-on-surface">Total Harga</span>
                  <span className="text-2xl font-black font-headline text-primary">Rp {totalHarga.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

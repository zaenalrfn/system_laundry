import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icons } from '../constants';
import { ConfirmDialog, SideDrawer } from '../components/Overlay';
import { apiRequest } from '../lib/api';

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

interface TransactionDetail {
  id?: string | number;
  transaksi_id?: string | number;
  keterangan: string;
  qty: string | number;
  subtotal: string | number;
}

interface PaymentItem {
  id: string | number;
  transaksi_id: string | number;
  metode: string;
  jumlah_bayar: string | number;
  tanggal_bayar: string;
}

interface CustomerItem {
  id: string;
  name: string;
  email: string;
}

interface ServiceItem {
  id: string | number;
  nama_layanan: string;
  jenis: string;
  kategori: string;
  harga: string | number;
}

export const TransactionsView: React.FC = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'proses' | 'selesai' | 'diambil'>('all');
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | number | null>(null);
  const [details, setDetails] = useState<TransactionDetail[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [createForm, setCreateForm] = useState({
    user_id: '',
    layanan_id: '',
    berat: '',
    jumlah_item: '',
    total_harga: '',
    status: 'proses',
    tanggal_masuk: '',
    tanggal_selesai: ''
  });
  const [editForm, setEditForm] = useState({
    id: '',
    user_id: '',
    layanan_id: '',
    berat: '',
    jumlah_item: '',
    total_harga: '',
    status: 'proses',
    tanggal_masuk: '',
    tanggal_selesai: ''
  });
  const [detailForm, setDetailForm] = useState({
    keterangan: '',
    qty: '',
    subtotal: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const loadTransactions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiRequest<TransactionItem[]>('/transactions');
      setTransactions(data);
      if (!selectedTransactionId && data.length > 0) {
        setSelectedTransactionId(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat transaksi');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPayments = async () => {
    try {
      const data = await apiRequest<PaymentItem[]>('/payments');
      setPayments(data);
    } catch {
      setPayments([]);
    }
  };

  useEffect(() => {
    loadTransactions();
    loadPayments();
    const loadRefs = async () => {
      try {
        const [customersData, servicesData] = await Promise.all([
          apiRequest<CustomerItem[]>('/customers'),
          apiRequest<ServiceItem[]>('/services')
        ]);
        setCustomers(customersData);
        setServices(servicesData);
        if (customersData.length > 0) {
          setCreateForm((prev) => ({ ...prev, user_id: prev.user_id || customersData[0].id }));
        }
        if (servicesData.length > 0) {
          setCreateForm((prev) => ({ ...prev, layanan_id: prev.layanan_id || String(servicesData[0].id) }));
        }
      } catch {
        setCustomers([]);
        setServices([]);
      }
    };
    loadRefs();
  }, []);

  useEffect(() => {
    if (!createForm.tanggal_masuk) {
      const now = new Date();
      const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setCreateForm((prev) => ({ ...prev, tanggal_masuk: formatted }));
    }
  }, [createForm.tanggal_masuk]);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!selectedTransactionId) {
        setDetails([]);
        return;
      }
      try {
        const data = await apiRequest<TransactionItem>(`/transactions/${selectedTransactionId}`);
        setDetails(data.details ?? []);
      } catch {
        setDetails([]);
      }
    };

    fetchDetails();
  }, [selectedTransactionId]);

  const selectedTransaction = useMemo(() => {
    return transactions.find((trx) => String(trx.id) === String(selectedTransactionId)) ?? null;
  }, [transactions, selectedTransactionId]);

  const customersById = useMemo(() => {
    return customers.reduce<Record<string, CustomerItem>>((acc, customer) => {
      acc[String(customer.id)] = customer;
      return acc;
    }, {});
  }, [customers]);

  const servicesById = useMemo(() => {
    return services.reduce<Record<string, ServiceItem>>((acc, service) => {
      acc[String(service.id)] = service;
      return acc;
    }, {});
  }, [services]);

  const parseDateOnly = (value: string) => value.split(' ')[0];
  const todayKey = new Date().toISOString().slice(0, 10);
  const paymentsTodayTotal = useMemo(() => {
    return payments.reduce((acc, payment) => {
      if (parseDateOnly(payment.tanggal_bayar) === todayKey) {
        return acc + (Number(payment.jumlah_bayar) || 0);
      }
      return acc;
    }, 0);
  }, [payments, todayKey]);

  const processCount = useMemo(() => {
    return transactions.filter((trx) => trx.status === 'proses').length;
  }, [transactions]);

  const readyCount = useMemo(() => {
    return transactions.filter((trx) => trx.status === 'selesai' || trx.status === 'diambil').length;
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((trx) => {
      if (statusFilter !== 'all' && trx.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      const customerName = customersById[String(trx.user_id)]?.name?.toLowerCase() ?? '';
      const serviceName = servicesById[String(trx.layanan_id)]?.nama_layanan?.toLowerCase() ?? '';
      const matchesId = String(trx.id).toLowerCase().includes(query) || `trx-${trx.id}`.toLowerCase().includes(query);
      const matchesName = customerName.includes(query);
      const matchesService = serviceName.includes(query);
      return matchesId || matchesName || matchesService;
    });
  }, [transactions, searchQuery, statusFilter, customersById, servicesById]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter]);

  const filteredPayments = useMemo(() => {
    if (!selectedTransactionId) {
      return [];
    }
    return payments.filter((pay) => String(pay.transaksi_id) === String(selectedTransactionId));
  }, [payments, selectedTransactionId]);

  const detailTotal = useMemo(() => {
    return details.reduce((acc, item) => acc + (Number(item.subtotal) || 0), 0);
  }, [details]);

  const handleOpenEdit = (trx: TransactionItem) => {
    if (trx.status === 'diambil') {
      setError('Transaksi sudah diambil dan tidak bisa diedit.');
      return;
    }
    setEditForm({
      id: String(trx.id),
      user_id: String(trx.user_id),
      layanan_id: String(trx.layanan_id),
      berat: String(trx.berat),
      jumlah_item: String(trx.jumlah_item),
      total_harga: String(trx.total_harga),
      status: trx.status,
      tanggal_masuk: trx.tanggal_masuk,
      tanggal_selesai: trx.tanggal_selesai ?? ''
    });
    setIsEditOpen(true);
  };

  const handleCreate = async () => {
    await apiRequest('/transactions', {
      method: 'POST',
      body: createForm
    });
    setIsCreateOpen(false);
    setCreateForm({
      user_id: '',
      layanan_id: '',
      berat: '',
      jumlah_item: '',
      total_harga: '',
      status: 'proses',
      tanggal_masuk: '',
      tanggal_selesai: ''
    });
    loadTransactions();
  };

  const handleUpdate = async () => {
    if (!editForm.id) {
      return;
    }
    if (editForm.status === 'diambil') {
      setError('Transaksi sudah diambil dan tidak bisa diedit.');
      return;
    }
    await apiRequest(`/transactions/${editForm.id}`, {
      method: 'PUT',
      body: editForm
    });
    setIsEditOpen(false);
    loadTransactions();
  };

  const handleDelete = async () => {
    setError('Transaksi tidak bisa dihapus.');
  };

  const handleAddDetail = async () => {
    if (!selectedTransactionId) {
      return;
    }
    await apiRequest(`/transactions/${selectedTransactionId}/details`, {
      method: 'POST',
      body: detailForm
    });
    setIsDetailOpen(false);
    setDetailForm({ keterangan: '', qty: '', subtotal: '' });
    const data = await apiRequest<TransactionItem>(`/transactions/${selectedTransactionId}`);
    setDetails(data.details ?? []);
  };

  return (
    <div className="mt-20 px-6 max-w-7xl mx-auto pb-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">Transaksi</p>
          <h2 className="text-4xl font-extrabold font-headline text-on-surface">Manajemen Transaksi</h2>
          <p className="text-on-surface-variant mt-2">Daftar transaksi masuk, status proses, hingga pengambilan.</p>
        </div>
        <button
          className="px-6 py-3 rounded-full primary-gradient text-on-primary font-bold flex items-center gap-2 shadow-lg shadow-primary/20"
          onClick={() => navigate('/new-transaction')}
        >
          <Icons.PlusCircle className="w-5 h-5" />
          Transaksi Baru
        </button>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Dalam Proses</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">{processCount}</span>
            <Icons.Machine className="w-8 h-8 text-primary" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Siap Diambil</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">{readyCount}</span>
            <Icons.Inventory className="w-8 h-8 text-secondary" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Pendapatan Hari Ini</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">Rp {paymentsTodayTotal.toLocaleString('id-ID')}</span>
            <Icons.TrendingUp className="w-8 h-8 text-primary" />
          </div>
        </div>
      </section>

      <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full">
            <div className="relative w-full sm:max-w-xs">
              <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
              <input
                className="w-full pl-9 pr-4 py-2 rounded-full bg-surface-container-low border-none text-sm focus:ring-2 focus:ring-primary"
                placeholder="Cari ID, pelanggan, layanan..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>
            <select
              className="w-full sm:w-auto px-4 py-2 rounded-full bg-surface-container-low text-sm focus:ring-2 focus:ring-primary"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
            >
              <option value="all">Semua Status</option>
              <option value="proses">Proses</option>
              <option value="selesai">Selesai</option>
              <option value="diambil">Diambil</option>
            </select>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section className="lg:col-span-2 bg-surface-container-lowest rounded-2xl p-4 shadow-sm overflow-x-auto flex flex-col">
          <table className="min-w-[720px] w-full text-left">
            <thead>
              <tr className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">
                <th className="py-3 px-2">ID</th>
                <th className="py-3 px-2">Pelanggan</th>
                <th className="py-3 px-2">Layanan</th>
                <th className="py-3 px-2">Berat</th>
                <th className="py-3 px-2">Jumlah Item</th>
                <th className="py-3 px-2">Total Harga</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2">Tanggal Masuk</th>
                <th className="py-3 px-2">Tanggal Selesai</th>
                <th className="py-3 px-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {isLoading && (
                <tr>
                  <td className="py-4 px-2 text-on-surface-variant" colSpan={10}>Memuat transaksi...</td>
                </tr>
              )}
              {error && (
                <tr>
                  <td className="py-4 px-2 text-error" colSpan={10}>{error}</td>
                </tr>
              )}
              {pageItems.map((trx) => {
                const isLocked = trx.status === 'diambil';
                const customerName = customersById[String(trx.user_id)]?.name ?? trx.user_id;
                const serviceName = servicesById[String(trx.layanan_id)]?.nama_layanan ?? trx.layanan_id;
                return (
                <tr key={trx.id} className="border-t border-outline-variant/20" onClick={() => setSelectedTransactionId(trx.id)}>
                  <td className="py-4 px-2 font-semibold text-primary">{trx.id}</td>
                  <td className="py-4 px-2 font-semibold">{customerName}</td>
                  <td className="py-4 px-2">{serviceName}</td>
                  <td className="py-4 px-2">{trx.berat}</td>
                  <td className="py-4 px-2">{trx.jumlah_item}</td>
                  <td className="py-4 px-2 font-bold">Rp {trx.total_harga}</td>
                  <td className="py-4 px-2">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      trx.status === 'proses'
                        ? 'bg-primary-fixed text-on-primary-fixed-variant'
                        : trx.status === 'selesai'
                        ? 'bg-secondary-fixed text-on-secondary-fixed-variant'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}>
                      {trx.status}
                    </span>
                  </td>
                  <td className="py-4 px-2 text-xs text-on-surface-variant">{trx.tanggal_masuk}</td>
                  <td className="py-4 px-2 text-xs text-on-surface-variant">{trx.tanggal_selesai || '-'}</td>
                  <td className="py-4 px-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 rounded-full bg-surface-container-highest text-primary">
                        <Icons.File className="w-4 h-4" />
                      </button>
                      <button
                        className={`p-2 rounded-full ${isLocked ? 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed' : 'bg-surface-container-highest text-primary'}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!isLocked) {
                            handleOpenEdit(trx);
                          }
                        }}
                        disabled={isLocked}
                      >
                        <Icons.Edit className="w-4 h-4" />
                      </button>
                      <button
                        className={`p-2 rounded-full ${isLocked ? 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed' : 'bg-error-container text-on-error-container'}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          setError('Transaksi tidak bisa dihapus.');
                        }}
                        disabled={isLocked}
                      >
                        <Icons.Delete className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
              })}
            </tbody>
          </table>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-2 pt-4">
            <p className="text-xs text-on-surface-variant">
              Menampilkan {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, filteredTransactions.length)} dari {filteredTransactions.length} transaksi
            </p>
            <div className="flex items-center gap-2">
              <button
                className="px-3 py-1.5 rounded-full bg-surface-container-low text-primary text-xs font-bold disabled:opacity-60"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page === 1}
              >
                Sebelumnya
              </button>
              <span className="text-xs font-bold text-on-surface-variant">Hal {page} / {totalPages}</span>
              <button
                className="px-3 py-1.5 rounded-full bg-surface-container-low text-primary text-xs font-bold disabled:opacity-60"
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={page >= totalPages}
              >
                Berikutnya
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold font-headline">Detail Transaksi</h3>
              <span className="text-xs font-bold text-on-surface-variant">ID {selectedTransaction?.id ?? '-'}</span>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">User ID</span>
                <span className="font-semibold">{selectedTransaction?.user_id ?? '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Status</span>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-fixed text-on-primary-fixed-variant">{selectedTransaction?.status ?? '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Tanggal Masuk</span>
                <span className="font-semibold">{selectedTransaction?.tanggal_masuk ?? '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Total Rincian</span>
                <span className="font-semibold">Rp {detailTotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="h-px bg-outline-variant/20 my-3"></div>
              <h4 className="text-sm font-bold">Rincian Item</h4>
              <div className="space-y-2">
                {details.length === 0 && (
                  <div className="text-xs text-on-surface-variant">Belum ada rincian.</div>
                )}
                {details.map((item) => (
                  <div key={item.keterangan} className="flex items-center justify-between text-xs bg-surface-container-low rounded-xl px-3 py-2">
                    <div>
                      <p className="font-semibold text-on-surface">{item.keterangan}</p>
                      <p className="text-on-surface-variant">Qty: {item.qty}</p>
                    </div>
                    <span className="font-bold">Rp {item.subtotal}</span>
                  </div>
                ))}
              </div>
              <button
                className="w-full py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold disabled:opacity-60"
                onClick={() => setIsDetailOpen(true)}
                disabled={selectedTransaction?.status !== 'proses'}
              >
                Tambah Rincian
              </button>
              <button
                className="w-full py-2 rounded-full primary-gradient text-on-primary text-xs font-bold disabled:opacity-60"
                onClick={() => {
                  if (selectedTransaction?.id) {
                    navigate(`/payments?transaksi_id=${selectedTransaction.id}`);
                  }
                }}
                disabled={selectedTransaction?.status !== 'proses'}
              >
                Catat Pembayaran
              </button>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
            <h3 className="text-lg font-bold font-headline mb-4">Pembayaran</h3>
            <div className="space-y-3">
              {filteredPayments.length === 0 && (
                <div className="text-xs text-on-surface-variant">Belum ada pembayaran.</div>
              )}
              {filteredPayments.map((pay) => (
                <div key={pay.tanggal_bayar} className="flex items-center justify-between text-xs bg-surface-container-low rounded-xl px-3 py-2">
                  <div>
                    <p className="font-semibold text-on-surface">{pay.metode}</p>
                    <p className="text-on-surface-variant">{pay.tanggal_bayar}</p>
                  </div>
                  <span className="font-bold">Rp {pay.jumlah_bayar}</span>
                </div>
              ))}
              <button className="w-full py-3 rounded-full primary-gradient text-on-primary text-sm font-bold">Catat Pembayaran</button>
            </div>
          </div>
        </aside>
      </div>

      <SideDrawer
        isOpen={isCreateOpen}
        title="Tambah Transaksi"
        onClose={() => setIsCreateOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsCreateOpen(false)}>
              Batal
            </button>
            <button className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold" onClick={handleCreate}>Simpan Transaksi</button>
          </div>
        }
      >
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Pelanggan</label>
          <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={createForm.user_id} onChange={(event) => setCreateForm({ ...createForm, user_id: event.target.value })}>
            <option value="">Pilih pelanggan</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>{customer.name} ({customer.email})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Layanan</label>
          <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={createForm.layanan_id} onChange={(event) => setCreateForm({ ...createForm, layanan_id: event.target.value })}>
            <option value="">Pilih layanan</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>{service.nama_layanan}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Berat</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="6.50" value={createForm.berat} onChange={(event) => setCreateForm({ ...createForm, berat: event.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jumlah Item</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="18" value={createForm.jumlah_item} onChange={(event) => setCreateForm({ ...createForm, jumlah_item: event.target.value })} />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Total Harga</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="32500" value={createForm.total_harga} onChange={(event) => setCreateForm({ ...createForm, total_harga: event.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Status</label>
            <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={createForm.status} onChange={(event) => setCreateForm({ ...createForm, status: event.target.value })}>
              <option>proses</option>
              <option>selesai</option>
              <option>diambil</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Masuk</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="2026-04-05 09:20" value={createForm.tanggal_masuk} onChange={(event) => setCreateForm({ ...createForm, tanggal_masuk: event.target.value })} />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Selesai</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="2026-04-05 16:40" value={createForm.tanggal_selesai} onChange={(event) => setCreateForm({ ...createForm, tanggal_selesai: event.target.value })} />
        </div>
      </SideDrawer>

      <SideDrawer
        isOpen={isEditOpen}
        title="Edit Transaksi"
        onClose={() => setIsEditOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsEditOpen(false)}>
              Batal
            </button>
            <button
              className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold disabled:opacity-60"
              onClick={handleUpdate}
              disabled={editForm.status === 'diambil'}
            >
              Simpan Perubahan
            </button>
          </div>
        }
      >
        {editForm.status === 'diambil' && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
            Transaksi sudah diambil dan tidak bisa diedit.
          </div>
        )}
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">ID Transaksi</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm text-on-surface-variant" value={editForm.id} readOnly />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Pelanggan</label>
            <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.user_id} onChange={(event) => setEditForm({ ...editForm, user_id: event.target.value })}>
              <option value="">Pilih pelanggan</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name} ({customer.email})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Layanan</label>
            <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.layanan_id} onChange={(event) => setEditForm({ ...editForm, layanan_id: event.target.value })}>
              <option value="">Pilih layanan</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.nama_layanan}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Berat</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.berat} onChange={(event) => setEditForm({ ...editForm, berat: event.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jumlah Item</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.jumlah_item} onChange={(event) => setEditForm({ ...editForm, jumlah_item: event.target.value })} />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Total Harga</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.total_harga} onChange={(event) => setEditForm({ ...editForm, total_harga: event.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Status</label>
            <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.status} onChange={(event) => setEditForm({ ...editForm, status: event.target.value })}>
              <option>proses</option>
              <option>selesai</option>
              <option>diambil</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Masuk</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.tanggal_masuk} onChange={(event) => setEditForm({ ...editForm, tanggal_masuk: event.target.value })} />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Selesai</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.tanggal_selesai} onChange={(event) => setEditForm({ ...editForm, tanggal_selesai: event.target.value })} placeholder="-" />
        </div>
      </SideDrawer>

      <SideDrawer
        isOpen={isDetailOpen}
        title="Tambah Rincian Transaksi"
        onClose={() => setIsDetailOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsDetailOpen(false)}>
              Batal
            </button>
            <button className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold" onClick={handleAddDetail}>Simpan Rincian</button>
          </div>
        }
      >
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Transaksi ID</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm text-on-surface-variant" value={selectedTransactionId ?? ''} readOnly />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Keterangan</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="Cuci Kiloan Reguler" value={detailForm.keterangan} onChange={(event) => setDetailForm({ ...detailForm, keterangan: event.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Qty</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="1" value={detailForm.qty} onChange={(event) => setDetailForm({ ...detailForm, qty: event.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Subtotal</label>
            <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="32500" value={detailForm.subtotal} onChange={(event) => setDetailForm({ ...detailForm, subtotal: event.target.value })} />
          </div>
        </div>
      </SideDrawer>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Hapus Transaksi"
        description="Transaksi akan dihapus beserta rincian terkait. Pastikan data sudah dibackup jika diperlukan."
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

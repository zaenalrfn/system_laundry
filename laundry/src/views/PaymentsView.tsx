import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Icons } from '../constants';
import { ConfirmDialog, SideDrawer } from '../components/Overlay';
import { apiRequest } from '../lib/api';

interface PaymentItem {
  id: string | number;
  transaksi_id: string | number;
  metode: string;
  jumlah_bayar: string | number;
  tanggal_bayar: string;
}

interface TransactionItem {
  id: string | number;
  user_id: string | number;
  total_harga: string | number;
  status: string;
}

export const PaymentsView: React.FC = () => {
  const parseAmount = (value: string | number) => Number(String(value).replace(/[^0-9.]/g, '')) || 0;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [allPayments, setAllPayments] = useState<PaymentItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(null);
  const [createForm, setCreateForm] = useState({
    transaksi_id: '',
    metode: 'cash',
    jumlah_bayar: '',
    tanggal_bayar: ''
  });
  const [editForm, setEditForm] = useState({
    id: '',
    transaksi_id: '',
    metode: 'cash',
    jumlah_bayar: '',
    tanggal_bayar: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const transaksiFilter = searchParams.get('transaksi_id');

  const loadPayments = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const query = transaksiFilter ? `?transaksi_id=${transaksiFilter}` : '';
      const data = await apiRequest<PaymentItem[]>(`/payments${query}`);
      setPayments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pembayaran');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
    const loadAllPayments = async () => {
      try {
        const data = await apiRequest<PaymentItem[]>('/payments');
        setAllPayments(data);
      } catch {
        setAllPayments([]);
      }
    };
    const loadTransactions = async () => {
      try {
        const data = await apiRequest<TransactionItem[]>('/transactions');
        setTransactions(data);
      } catch {
        setTransactions([]);
      }
    };
    loadTransactions();
    loadAllPayments();
  }, [transaksiFilter]);

  useEffect(() => {
    if (!createForm.tanggal_bayar) {
      const now = new Date();
      const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setCreateForm((prev) => ({ ...prev, tanggal_bayar: formatted }));
    }
  }, [createForm.tanggal_bayar]);

  useEffect(() => {
    if (transaksiFilter) {
      setCreateForm((prev) => ({ ...prev, transaksi_id: transaksiFilter }));
    }
  }, [transaksiFilter]);

  const transactionsById = useMemo(() => {
    return transactions.reduce<Record<string, TransactionItem>>((acc, trx) => {
      acc[String(trx.id)] = trx;
      return acc;
    }, {});
  }, [transactions]);

  const paymentByTransaction = useMemo(() => {
    return allPayments.reduce<Record<string, PaymentItem>>((acc, payment) => {
      acc[String(payment.transaksi_id)] = payment;
      return acc;
    }, {});
  }, [allPayments]);

  const totalReceived = useMemo(() => {
    return allPayments.reduce((acc, payment) => acc + parseAmount(payment.jumlah_bayar), 0);
  }, [allPayments]);

  const totalReceivable = useMemo(() => {
    return transactions.reduce((acc, trx) => {
      const hasPayment = Boolean(paymentByTransaction[String(trx.id)]);
      if (!hasPayment) {
        return acc + parseAmount(trx.total_harga);
      }
      return acc;
    }, 0);
  }, [transactions, paymentByTransaction]);

  const topMethod = useMemo(() => {
    const counts = allPayments.reduce<Record<string, number>>((acc, payment) => {
      const key = payment.metode || 'lainnya';
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    let best = '-';
    let bestCount = 0;
    Object.entries(counts).forEach(([key, count]) => {
      if (count > bestCount) {
        best = key;
        bestCount = count;
      }
    });

    return best;
  }, [allPayments]);

  const totalPages = Math.max(1, Math.ceil(payments.length / pageSize));
  const pagePayments = useMemo(() => {
    const start = (page - 1) * pageSize;
    return payments.slice(start, start + pageSize);
  }, [payments, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [payments]);

  const selectedTransaction = createForm.transaksi_id ? transactionsById[createForm.transaksi_id] : null;
  const selectedTotal = selectedTransaction ? parseAmount(selectedTransaction.total_harga) : 0;
  const selectedAlreadyPaid = selectedTransaction ? Boolean(paymentByTransaction[String(selectedTransaction.id)]) : false;
  const userHasPaidOpen = selectedTransaction
    ? allPayments.some((payment) => {
        const trx = transactionsById[String(payment.transaksi_id)];
        if (!trx) {
          return false;
        }
        if (String(trx.id) === String(selectedTransaction.id)) {
          return false;
        }
        return String(trx.user_id) === String(selectedTransaction.user_id)
          && trx.status !== 'selesai'
          && trx.status !== 'diambil';
      })
    : false;
  const selectedAmount = createForm.jumlah_bayar
    ? parseAmount(createForm.jumlah_bayar)
    : selectedTransaction
      ? parseAmount(selectedTransaction.total_harga)
      : 0;
  const amountTooLow = Boolean(selectedTransaction) && selectedAmount < selectedTotal;
  const canSubmitPayment = Boolean(createForm.transaksi_id) && !selectedAlreadyPaid && !userHasPaidOpen && !amountTooLow;

  const editTransaction = editForm.transaksi_id ? transactionsById[editForm.transaksi_id] : null;
  const editTotal = editTransaction ? parseAmount(editTransaction.total_harga) : 0;
  const editAmount = editForm.jumlah_bayar ? parseAmount(editForm.jumlah_bayar) : 0;
  const editAmountTooLow = Boolean(editTransaction) && editAmount < editTotal;
  const editLocked = Boolean(editTransaction) && editTransaction?.status !== 'proses';

  const handleOpenEdit = (payment: PaymentItem) => {
    const trx = transactionsById[String(payment.transaksi_id)];
    if (trx && trx.status !== 'proses') {
      setError('Pembayaran sudah terkunci karena transaksi tidak dalam proses.');
      return;
    }
    setSelectedPayment(payment);
    setEditForm({
      id: String(payment.id),
      transaksi_id: String(payment.transaksi_id),
      metode: payment.metode,
      jumlah_bayar: String(payment.jumlah_bayar),
      tanggal_bayar: payment.tanggal_bayar
    });
    setIsEditOpen(true);
  };

  const handleCreate = async () => {
    if (!canSubmitPayment) {
      if (amountTooLow) {
        setError('Jumlah bayar harus lebih besar atau sama dengan total harga.');
      } else {
        setError('Pembayaran tidak valid atau sudah pernah dibayar.');
      }
      return;
    }
    const fallbackAmount = createForm.transaksi_id
      ? String(transactionsById[createForm.transaksi_id]?.total_harga ?? '')
      : '';
    const payload = {
      ...createForm,
      jumlah_bayar: createForm.jumlah_bayar || fallbackAmount
    };
    try {
      await apiRequest('/payments', {
        method: 'POST',
        body: payload
      });
      setIsCreateOpen(false);
      setCreateForm({ transaksi_id: '', metode: 'cash', jumlah_bayar: '', tanggal_bayar: '' });
      loadPayments();
      if (createForm.transaksi_id) {
        navigate(`/receipt?id=${createForm.transaksi_id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pembayaran');
    }
  };

  const handleUpdate = async () => {
    if (!editForm.id) {
      return;
    }
    if (editLocked) {
      setError('Pembayaran sudah terkunci karena transaksi tidak dalam proses.');
      return;
    }
    if (editAmountTooLow) {
      setError('Jumlah bayar harus lebih besar atau sama dengan total harga.');
      return;
    }
    await apiRequest(`/payments/${editForm.id}`, {
      method: 'PUT',
      body: editForm
    });
    setIsEditOpen(false);
    loadPayments();
  };

  const handleDelete = async () => {
    if (!selectedPayment) {
      return;
    }
    setError('Pembayaran yang sudah dicatat tidak bisa dihapus.');
  };

  return (
    <div className="mt-20 px-6 max-w-7xl mx-auto pb-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">Pembayaran</p>
          <h2 className="text-4xl font-extrabold font-headline text-on-surface">Manajemen Pembayaran</h2>
          <p className="text-on-surface-variant mt-2">Catat pembayaran, cek metode, dan kontrol status pelunasan.</p>
        </div>
        <button
          className="px-6 py-3 rounded-full primary-gradient text-on-primary font-bold flex items-center gap-2 shadow-lg shadow-primary/20"
          onClick={() => setIsCreateOpen(true)}
        >
          <Icons.Wallet className="w-5 h-5" />
          Catat Pembayaran
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Total Masuk</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">Rp {totalReceived.toLocaleString('id-ID')}</span>
            <Icons.TrendingUp className="w-8 h-8 text-primary" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Piutang</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">Rp {totalReceivable.toLocaleString('id-ID')}</span>
            <Icons.Warning className="w-8 h-8 text-error" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Metode Terbanyak</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">{topMethod}</span>
            <Icons.Wallet className="w-8 h-8 text-secondary" />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section className="lg:col-span-2 bg-surface-container-lowest rounded-2xl p-4 shadow-sm overflow-x-auto h-fit self-start">
          <table className="min-w-[720px] w-full text-left">
            <thead>
              <tr className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">
                <th className="py-3 px-2">ID</th>
                <th className="py-3 px-2">Kode Transaksi</th>
                <th className="py-3 px-2">Metode</th>
                <th className="py-3 px-2">Jumlah Bayar</th>
                <th className="py-3 px-2">Tanggal Bayar</th>
                <th className="py-3 px-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {isLoading && (
                <tr>
                  <td className="py-4 px-2 text-on-surface-variant" colSpan={6}>Memuat pembayaran...</td>
                </tr>
              )}
              {error && (
                <tr>
                  <td className="py-4 px-2 text-error" colSpan={6}>{error}</td>
                </tr>
              )}
              {pagePayments.map((pay) => {
                const trx = transactionsById[String(pay.transaksi_id)];
                const isLocked = trx ? trx.status !== 'proses' : false;
                return (
                  <tr key={pay.id} className="border-t border-outline-variant/20">
                    <td className="py-4 px-2 font-semibold text-primary">{pay.id}</td>
                    <td className="py-4 px-2 font-semibold">TRX-{pay.transaksi_id}</td>
                    <td className="py-4 px-2">{pay.metode}</td>
                    <td className="py-4 px-2 font-bold">Rp {pay.jumlah_bayar}</td>
                    <td className="py-4 px-2 text-xs text-on-surface-variant">{pay.tanggal_bayar}</td>
                    <td className="py-4 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 rounded-full bg-surface-container-highest text-primary" onClick={() => navigate(`/receipt?id=${pay.transaksi_id}`)}>
                          <Icons.File className="w-4 h-4" />
                        </button>
                        <button
                          className={`p-2 rounded-full ${isLocked ? 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed' : 'bg-surface-container-highest text-primary'}`}
                          onClick={() => {
                            if (!isLocked) {
                              handleOpenEdit(pay);
                            }
                          }}
                          disabled={isLocked}
                        >
                          <Icons.Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 rounded-full bg-surface-container-highest text-on-surface-variant cursor-not-allowed"
                          onClick={() => {
                            setError('Pembayaran yang sudah dicatat tidak bisa dihapus.');
                          }}
                          disabled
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
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-2 pt-3">
            <p className="text-xs text-on-surface-variant">
              Menampilkan {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, payments.length)} dari {payments.length} pembayaran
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

        <aside className="space-y-4 h-fit self-start">
          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
            <h3 className="text-lg font-bold font-headline mb-4">Form Pembayaran</h3>
            {selectedAlreadyPaid && (
              <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
                Transaksi ini sudah dibayar sebelumnya.
              </div>
            )}
            {userHasPaidOpen && (
              <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
                Pelanggan masih punya transaksi berbayar yang belum selesai.
              </div>
            )}
            {amountTooLow && (
              <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
                Jumlah bayar harus lebih besar atau sama dengan total harga.
              </div>
            )}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Transaksi</label>
                <select
                  className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary"
                  value={createForm.transaksi_id}
                  onChange={(event) => {
                    const nextId = event.target.value;
                    const nextAmount = nextId ? String(transactionsById[nextId]?.total_harga ?? '') : '';
                    setCreateForm({
                      ...createForm,
                      transaksi_id: nextId,
                      jumlah_bayar: createForm.jumlah_bayar || nextAmount
                    });
                  }}
                >
                  <option value="">Pilih transaksi</option>
                  {transactions.map((trx) => (
                    <option key={trx.id} value={trx.id}>TRX-{trx.id} • Rp {Number(trx.total_harga).toLocaleString('id-ID')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Metode</label>
                <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={createForm.metode} onChange={(event) => setCreateForm({ ...createForm, metode: event.target.value })}>
                  <option>cash</option>
                  <option>transfer</option>
                  <option>ewallet</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jumlah Bayar</label>
                <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="37500" value={createForm.jumlah_bayar || (createForm.transaksi_id ? String(transactionsById[createForm.transaksi_id]?.total_harga ?? '') : '')} onChange={(event) => setCreateForm({ ...createForm, jumlah_bayar: event.target.value })} />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Bayar</label>
                <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="2026-04-05 10:05" value={createForm.tanggal_bayar} onChange={(event) => setCreateForm({ ...createForm, tanggal_bayar: event.target.value })} />
              </div>
              <button
                className="w-full py-3 rounded-full primary-gradient text-on-primary font-bold disabled:opacity-60"
                onClick={handleCreate}
                disabled={!canSubmitPayment}
              >
                Simpan Pembayaran
              </button>
            </div>
          </div>
        </aside>
      </div>

      <SideDrawer
        isOpen={isCreateOpen}
        title="Catat Pembayaran"
        onClose={() => setIsCreateOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsCreateOpen(false)}>
              Batal
            </button>
            <button
              className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold disabled:opacity-60"
              onClick={handleCreate}
              disabled={!canSubmitPayment}
            >
              Simpan Pembayaran
            </button>
          </div>
        }
      >
        {selectedAlreadyPaid && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
            Transaksi ini sudah dibayar sebelumnya.
          </div>
        )}
        {userHasPaidOpen && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
            Pelanggan masih punya transaksi berbayar yang belum selesai.
          </div>
        )}
        {amountTooLow && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
            Jumlah bayar harus lebih besar atau sama dengan total harga.
          </div>
        )}
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Transaksi</label>
          <select
            className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary"
            value={createForm.transaksi_id}
            onChange={(event) => {
              const nextId = event.target.value;
              const nextAmount = nextId ? String(transactionsById[nextId]?.total_harga ?? '') : '';
              setCreateForm({
                ...createForm,
                transaksi_id: nextId,
                jumlah_bayar: createForm.jumlah_bayar || nextAmount
              });
            }}
          >
            <option value="">Pilih transaksi</option>
            {transactions.map((trx) => (
              <option key={trx.id} value={trx.id}>TRX-{trx.id} • Rp {Number(trx.total_harga).toLocaleString('id-ID')}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Metode</label>
          <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={createForm.metode} onChange={(event) => setCreateForm({ ...createForm, metode: event.target.value })}>
            <option>cash</option>
            <option>transfer</option>
            <option>ewallet</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jumlah Bayar</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="37500" value={createForm.jumlah_bayar || (createForm.transaksi_id ? String(transactionsById[createForm.transaksi_id]?.total_harga ?? '') : '')} onChange={(event) => setCreateForm({ ...createForm, jumlah_bayar: event.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Bayar</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="2026-04-05 10:05" value={createForm.tanggal_bayar} onChange={(event) => setCreateForm({ ...createForm, tanggal_bayar: event.target.value })} />
        </div>
      </SideDrawer>

      <SideDrawer
        isOpen={isEditOpen}
        title="Edit Pembayaran"
        onClose={() => setIsEditOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsEditOpen(false)}>
              Batal
            </button>
            <button
              className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold disabled:opacity-60"
              onClick={handleUpdate}
              disabled={editLocked || editAmountTooLow}
            >
              Simpan Perubahan
            </button>
          </div>
        }
      >
        {editLocked && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
            Pembayaran terkunci karena transaksi tidak dalam proses.
          </div>
        )}
        {editAmountTooLow && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
            Jumlah bayar harus lebih besar atau sama dengan total harga.
          </div>
        )}
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">ID Pembayaran</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm text-on-surface-variant" value={editForm.id} readOnly />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Transaksi</label>
          <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.transaksi_id} onChange={(event) => setEditForm({ ...editForm, transaksi_id: event.target.value })}>
            <option value="">Pilih transaksi</option>
            {transactions.map((trx) => (
              <option key={trx.id} value={trx.id}>TRX-{trx.id} • Rp {Number(trx.total_harga).toLocaleString('id-ID')}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Metode</label>
          <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.metode} onChange={(event) => setEditForm({ ...editForm, metode: event.target.value })}>
            <option>cash</option>
            <option>transfer</option>
            <option>ewallet</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jumlah Bayar</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.jumlah_bayar} onChange={(event) => setEditForm({ ...editForm, jumlah_bayar: event.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tanggal Bayar</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.tanggal_bayar} onChange={(event) => setEditForm({ ...editForm, tanggal_bayar: event.target.value })} />
        </div>
      </SideDrawer>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Hapus Pembayaran"
        description="Pembayaran akan dihapus dari transaksi terkait. Pastikan data sudah benar sebelum menghapus."
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

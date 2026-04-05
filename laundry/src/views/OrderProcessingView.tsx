import React, { useEffect, useMemo, useState } from 'react';
import { Icons } from '../constants';
import { apiRequest } from '../lib/api';

interface OrderItem {
  id: string;
  display_id: string;
  customer: string;
  service: string;
  weight: number;
  items: number;
  status: string;
  time: string;
  price: number;
}

interface OrdersResponse {
  items: OrderItem[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    status_counts: {
      proses: number;
      ready: number;
    };
  };
}

export const OrderProcessingView: React.FC = () => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [activeOrder, setActiveOrder] = useState<OrderItem | null>(null);
  const [meta, setMeta] = useState<OrdersResponse['meta'] | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      setError(null);
      try {
        const offset = (page - 1) * pageSize;
        const data = await apiRequest<OrdersResponse>(`/orders?limit=${pageSize}&offset=${offset}`);
        setOrders(data.items);
        setMeta(data.meta);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat antrian');
      }
    };

    const loadActiveOrder = async () => {
      try {
        const data = await apiRequest<OrdersResponse>('/orders?limit=1&offset=0&status=proses');
        setActiveOrder(data.items[0] ?? null);
      } catch {
        setActiveOrder(null);
      }
    };

    loadOrders();
    loadActiveOrder();
  }, [page]);

  const statusCounts = useMemo(() => {
    if (meta) {
      return {
        inQueue: meta.status_counts.proses,
        inProcess: meta.status_counts.proses,
        ready: meta.status_counts.ready
      };
    }

    return orders.reduce(
      (acc, order) => {
        if (order.status === 'proses') {
          acc.inQueue += 1;
          acc.inProcess += 1;
        } else if (order.status === 'selesai') {
          acc.ready += 1;
        } else if (order.status === 'diambil') {
          acc.ready += 1;
        }
        return acc;
      },
      { inQueue: 0, inProcess: 0, ready: 0 }
    );
  }, [meta, orders]);

  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / pageSize)) : 1;
  const currentStatusIndex = activeOrder?.status === 'diambil' ? 3 : activeOrder?.status === 'selesai' ? 2 : 1;
  const steps = [
    { label: 'Pencucian', icon: Icons.Water },
    { label: 'Pengeringan', icon: Icons.Air },
    { label: 'Pelipatan', icon: Icons.Shirt },
    { label: 'Siap', icon: Icons.Inventory }
  ];

  const handleUpdateStatus = async (order: OrderItem) => {
    const nextStatus = order.status === 'proses' ? 'selesai' : order.status === 'selesai' ? 'diambil' : null;
    if (!nextStatus) {
      return;
    }

    setUpdatingId(order.id);
    setError(null);
    try {
      await apiRequest(`/transactions/${order.id}`, {
        method: 'PUT',
        body: { status: nextStatus }
      });
      setOrders((prev) => prev.map((item) => (item.id === order.id ? { ...item, status: nextStatus } : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mt-32 md:mt-16 px-6 space-y-8 max-w-7xl mx-auto pb-8">
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-on-surface-variant mb-1">Dalam Antrian</p>
            <h3 className="text-4xl font-extrabold font-headline text-on-surface">{statusCounts.inQueue}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
            <Icons.Orders className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex items-center justify-between border-l-4 border-primary">
          <div>
            <p className="text-sm font-medium text-on-surface-variant mb-1">Sedang Diproses</p>
            <h3 className="text-4xl font-extrabold font-headline text-on-surface">{statusCounts.inProcess}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
            <Icons.Machine className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-on-surface-variant mb-1">Siap Diambil</p>
            <h3 className="text-4xl font-extrabold font-headline text-on-surface">{statusCounts.ready}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed-variant">
            <Icons.Check className="w-6 h-6" />
          </div>
        </div>
      </section>

      <section className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold font-headline text-on-surface">Alur Cucian Aktif</h3>
          <div className="flex space-x-2">
            <button className="bg-surface-container-low px-4 py-2 rounded-full text-sm font-semibold text-primary hover:bg-surface-container-high transition-colors">Saring</button>
            <button className="bg-surface-container-low px-4 py-2 rounded-full text-sm font-semibold text-primary hover:bg-surface-container-high transition-colors">Urutkan</button>
          </div>
        </div>

        <div className="bg-surface-container-low rounded-xl overflow-hidden p-1">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-on-surface-variant text-xs font-bold uppercase tracking-widest">
                  <th className="px-6 py-4">ID Transaksi</th>
                  <th className="px-6 py-4">Pelanggan</th>
                  <th className="px-6 py-4">Layanan</th>
                  <th className="px-6 py-4">Berat (KG)</th>
                  <th className="px-6 py-4">Item</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="space-y-2">
                {error && (
                  <tr>
                    <td className="px-6 py-5 text-error" colSpan={7}>{error}</td>
                  </tr>
                )}
                {orders.map((order) => (
                  <React.Fragment key={order.id}>
                    <tr className="bg-surface-container-lowest hover:bg-surface-container-high transition-colors group">
                      <td className="px-6 py-5 first:rounded-l-xl">
                        <span className="font-bold text-primary">{order.display_id}</span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-xs font-bold">
                            {order.customer.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className="font-medium">{order.customer}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">{order.service}</td>
                      <td className="px-6 py-5 font-headline font-bold">{order.weight}</td>
                      <td className="px-6 py-5 text-on-surface-variant">{order.items} item</td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                          order.status === 'proses' ? 'bg-primary-fixed text-on-primary-fixed-variant' : 'bg-secondary-fixed text-on-secondary-fixed-variant'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-2 ${order.status === 'proses' ? 'bg-primary' : 'bg-secondary'}`}></span>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right last:rounded-r-xl">
                        <button
                          className={`font-bold text-xs py-2 px-4 rounded-full transition-all active:scale-95 ${
                            order.status === 'diambil'
                              ? 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed'
                              : order.status === 'proses'
                                ? 'bg-surface-container-highest text-primary hover:bg-primary hover:text-white'
                                : 'primary-gradient text-white'
                          }`}
                          onClick={() => handleUpdateStatus(order)}
                          disabled={order.status === 'diambil' || updatingId === order.id}
                        >
                          {updatingId === order.id
                            ? 'Memperbarui...'
                            : order.status === 'proses'
                              ? 'Tandai Selesai'
                              : order.status === 'selesai'
                                ? 'Tandai Diambil'
                                : 'Selesai'}
                        </button>
                      </td>
                    </tr>
                    <tr className="h-2"></tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-2">
          <p className="text-xs text-on-surface-variant">
            Menampilkan {(meta?.offset ?? 0) + 1} - {Math.min((meta?.offset ?? 0) + orders.length, meta?.total ?? orders.length)} dari {meta?.total ?? orders.length} transaksi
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

      <section className="bg-surface-container-low p-8 rounded-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h4 className="text-lg font-bold font-headline text-on-surface">
              Progres Langsung: {activeOrder?.display_id ?? '-'}
            </h4>
            <p className="text-sm text-on-surface-variant">
              {activeOrder ? `${activeOrder.customer} • ${activeOrder.service}` : 'Belum ada transaksi proses.'}
            </p>
          </div>
          <span className="text-xs font-bold text-on-surface-variant">Masuk: {activeOrder?.time ?? '-'}</span>
        </div>
        <div className="relative pt-4">
          <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div className="h-full primary-gradient rounded-full relative" style={{ width: `${(currentStatusIndex / steps.length) * 100}%` }}>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-2 border-primary shadow-sm"></div>
            </div>
          </div>
          <div className="grid grid-cols-4 mt-6 text-center">
            {steps.map((step, i) => {
              const active = activeOrder ? i < currentStatusIndex : false;
              const current = activeOrder ? i === currentStatusIndex - 1 : false;
              return (
                <div key={step.label} className={`flex flex-col items-center space-y-2 ${!active ? 'opacity-40' : ''}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                    current ? 'bg-white text-primary ring-2 ring-primary' : 
                    active ? 'bg-primary text-white' : 'bg-surface-container-highest text-on-surface-variant'
                  }`}>
                    <step.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${active ? 'text-primary' : ''}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

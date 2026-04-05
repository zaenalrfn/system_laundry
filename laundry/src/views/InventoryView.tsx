import React, { useEffect, useMemo, useState } from 'react';
import { Icons } from '../constants';
import { ConfirmDialog, SideDrawer } from '../components/Overlay';
import { ServiceItem } from '../types';
import { apiRequest, getStoredUser } from '../lib/api';

interface ApiService {
  id: string | number;
  name: string;
  type: ServiceItem['type'];
  category: ServiceItem['category'];
  price: string;
  nama_layanan?: string;
  jenis?: string;
  kategori?: string;
  harga?: string | number;
}

export const InventoryView: React.FC = () => {
  const user = getStoredUser();
  const isReadOnly = user?.role === 'karyawan';
  const [services, setServices] = useState<ApiService[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [jenisFilter, setJenisFilter] = useState<'all' | 'Kiloan' | 'Satuan'>('all');
  const [kategoriFilter, setKategoriFilter] = useState<'all' | 'Reguler' | 'Express'>('all');
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [selectedService, setSelectedService] = useState<ApiService | null>(null);
  const [createForm, setCreateForm] = useState({
    nama_layanan: '',
    jenis: 'satuan',
    kategori: 'reguler',
    harga: ''
  });
  const [editForm, setEditForm] = useState({
    id: '',
    nama_layanan: '',
    jenis: 'satuan',
    kategori: 'reguler',
    harga: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const loadServices = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiRequest<ApiService[]>('/services');
      setServices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat layanan');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleOpenEdit = (service: ApiService) => {
    setSelectedService(service);
    setEditForm({
      id: String(service.id),
      nama_layanan: service.nama_layanan ?? service.name,
      jenis: (service.jenis ?? service.type.toLowerCase()) as 'satuan' | 'kiloan',
      kategori: (service.kategori ?? service.category.toLowerCase()) as 'reguler' | 'express',
      harga: String(service.harga ?? service.price)
    });
    setIsEditOpen(true);
  };

  const handleCreate = async () => {
    if (isReadOnly) {
      return;
    }
    await apiRequest('/services', {
      method: 'POST',
      body: createForm
    });
    setIsCreateOpen(false);
    setCreateForm({ nama_layanan: '', jenis: 'satuan', kategori: 'reguler', harga: '' });
    loadServices();
  };

  const handleUpdate = async () => {
    if (isReadOnly) {
      return;
    }
    if (!editForm.id) {
      return;
    }
    await apiRequest(`/services/${editForm.id}`, {
      method: 'PUT',
      body: editForm
    });
    setIsEditOpen(false);
    loadServices();
  };

  const handleDelete = async () => {
    if (isReadOnly) {
      return;
    }
    if (!selectedService) {
      return;
    }
    await apiRequest(`/services/${selectedService.id}`, { method: 'DELETE' });
    setIsDeleteOpen(false);
    setSelectedService(null);
    loadServices();
  };

  const formattedServices = useMemo<ServiceItem[]>(() => {
    return services.map((service) => {
      const type = service.type ?? (service.jenis === 'kiloan' ? 'Kiloan' : 'Satuan');
      const category = service.category ?? (service.kategori === 'express' ? 'Express' : 'Reguler');
      const rawPrice = String(service.harga ?? service.price ?? '').replace(/[^0-9]/g, '');
      const numeric = rawPrice ? Number(rawPrice) : 0;
      const priceLabel = numeric ? numeric.toLocaleString('id-ID') : String(service.price ?? service.harga ?? '0');
      const suffix = type === 'Kiloan' ? '/ kg' : '/ item';

      return {
        id: String(service.id),
        name: service.name ?? service.nama_layanan ?? '',
        type: type as ServiceItem['type'],
        category: category as ServiceItem['category'],
        price: `${priceLabel} ${suffix}`
      };
    });
  }, [services]);

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return formattedServices.filter((service) => {
      if (jenisFilter !== 'all' && service.type !== jenisFilter) {
        return false;
      }
      if (kategoriFilter !== 'all' && service.category !== kategoriFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return service.name.toLowerCase().includes(query);
    });
  }, [formattedServices, searchQuery, jenisFilter, kategoriFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredServices.slice(start, start + pageSize);
  }, [filteredServices, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, jenisFilter, kategoriFilter]);

  return (
    <div className="mt-20 px-4 sm:px-6 md:px-10 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-4xl font-extrabold text-on-surface font-headline tracking-tight">Katalog Layanan</h2>
          <p className="text-on-surface-variant font-medium">Kelola layanan dan struktur harga laundry.</p>
        </div>
        {!isReadOnly && (
          <button
            className="flex items-center gap-2 px-6 py-3 primary-gradient text-on-primary rounded-full font-bold shadow-[0px_12px_32px_rgba(24,26,46,0.06)] hover:opacity-90 active:scale-95 transition-all"
            onClick={() => setIsCreateOpen(true)}
          >
            <Icons.PlusCircle className="w-5 h-5" />
            <span>Tambah Layanan</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div className="bg-surface-container-lowest rounded-[1.5rem] p-4 shadow-[0px_12px_32px_rgba(24,26,46,0.04)] overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-4 py-4">
            <h3 className="font-headline font-bold text-lg text-cyan-900">Layanan Aktif</h3>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-56">
                <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
                <input
                  className="w-full pl-9 pr-3 py-2 rounded-full bg-surface-container-low border-none text-sm focus:ring-2 focus:ring-primary"
                  placeholder="Cari layanan..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>
              <select
                className="px-4 py-2 rounded-full bg-surface-container-low text-sm focus:ring-2 focus:ring-primary"
                value={jenisFilter}
                onChange={(event) => setJenisFilter(event.target.value as typeof jenisFilter)}
              >
                <option value="all">Semua Jenis</option>
                <option value="Kiloan">Kiloan</option>
                <option value="Satuan">Satuan</option>
              </select>
              <select
                className="px-4 py-2 rounded-full bg-surface-container-low text-sm focus:ring-2 focus:ring-primary"
                value={kategoriFilter}
                onChange={(event) => setKategoriFilter(event.target.value as typeof kategoriFilter)}
              >
                <option value="all">Semua Kategori</option>
                <option value="Reguler">Reguler</option>
                <option value="Express">Express</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full text-left border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-on-surface-variant text-[11px] uppercase tracking-widest font-bold">
                    <th className="px-6 py-2">ID</th>
                    <th className="px-6 py-2">Nama Layanan</th>
                    <th className="px-6 py-2">Jenis</th>
                    <th className="px-6 py-2">Kategori</th>
                    <th className="px-6 py-2 text-right">Harga (Rp)</th>
                    <th className="px-6 py-2 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {isLoading && (
                    <tr>
                      <td className="px-6 py-4 text-on-surface-variant" colSpan={6}>Memuat layanan...</td>
                    </tr>
                  )}
                  {error && (
                    <tr>
                      <td className="px-6 py-4 text-error" colSpan={6}>{error}</td>
                    </tr>
                  )}
                  {pageItems.map((service) => (
                    <tr key={service.id} className="group hover:bg-surface-container-high transition-colors">
                      <td className="px-6 py-4 rounded-l-2xl font-bold text-primary">{service.id}</td>
                      <td className="px-6 py-4 font-bold text-on-surface">{service.name}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          service.type === 'Kiloan' ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {service.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            service.category === 'Reguler' ? 'bg-secondary' : 'bg-primary-container'
                          }`}></div>
                          <span className={`font-medium ${service.category === 'Express' ? 'text-primary-container' : ''}`}>
                            {service.category}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-headline font-bold">{service.price}</td>
                      <td className="px-6 py-4 rounded-r-2xl">
                        {isReadOnly ? (
                          <span className="text-xs text-on-surface-variant">-</span>
                        ) : (
                          <div className="flex justify-center gap-3">
                            <button
                              className="text-slate-400 hover:text-cyan-600 transition-colors"
                              onClick={() => {
                                const source = services.find((item) => String(item.id) === String(service.id));
                                if (source) {
                                  handleOpenEdit(source);
                                }
                              }}
                            >
                              <Icons.Edit className="w-4 h-4" />
                            </button>
                            <button
                              className="text-slate-400 hover:text-error transition-colors"
                              onClick={() => {
                                const source = services.find((item) => String(item.id) === String(service.id));
                                if (source) {
                                  setSelectedService(source);
                                  setIsDeleteOpen(true);
                                }
                              }}
                            >
                              <Icons.Delete className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 pt-4">
              <p className="text-xs text-on-surface-variant">
                Menampilkan {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, filteredServices.length)} dari {filteredServices.length} layanan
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
          </div>
      </div>

      <SideDrawer
        isOpen={isCreateOpen}
        title="Tambah Layanan"
        onClose={() => setIsCreateOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsCreateOpen(false)}>
              Batal
            </button>
            <button className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold" onClick={handleCreate}>Simpan Layanan</button>
          </div>
        }
      >
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Nama Layanan</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="Cuci Kiloan Reguler" value={createForm.nama_layanan} onChange={(event) => setCreateForm({ ...createForm, nama_layanan: event.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jenis</label>
            <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={createForm.jenis} onChange={(event) => setCreateForm({ ...createForm, jenis: event.target.value })}>
              <option>satuan</option>
              <option>kiloan</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Kategori</label>
            <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={createForm.kategori} onChange={(event) => setCreateForm({ ...createForm, kategori: event.target.value })}>
              <option>reguler</option>
              <option>express</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Harga</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="7000" value={createForm.harga} onChange={(event) => setCreateForm({ ...createForm, harga: event.target.value })} />
        </div>
      </SideDrawer>

      <SideDrawer
        isOpen={isEditOpen}
        title="Edit Layanan"
        onClose={() => setIsEditOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsEditOpen(false)}>
              Batal
            </button>
            <button className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold" onClick={handleUpdate}>Simpan Perubahan</button>
          </div>
        }
      >
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">ID Layanan</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm text-on-surface-variant" value={editForm.id} readOnly />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Nama Layanan</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.nama_layanan} onChange={(event) => setEditForm({ ...editForm, nama_layanan: event.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Jenis</label>
            <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.jenis} onChange={(event) => setEditForm({ ...editForm, jenis: event.target.value })}>
              <option>satuan</option>
              <option>kiloan</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Kategori</label>
            <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.kategori} onChange={(event) => setEditForm({ ...editForm, kategori: event.target.value })}>
              <option>reguler</option>
              <option>express</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Harga</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.harga} onChange={(event) => setEditForm({ ...editForm, harga: event.target.value })} />
        </div>
      </SideDrawer>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Hapus Layanan"
        description="Layanan akan dihapus dari katalog. Pastikan tidak ada transaksi yang masih menggunakan layanan ini."
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Icons } from '../constants';
import { ConfirmDialog, SideDrawer } from '../components/Overlay';
import { apiRequest } from '../lib/api';

interface RoleItem {
  id: string | number;
  nama_role: string;
}

const PERMISSIONS = [
  { module: 'Transaksi', owner: true, admin: true, karyawan: true, pelanggan: false },
  { module: 'Pembayaran', owner: true, admin: true, karyawan: true, pelanggan: false },
  { module: 'Layanan', owner: true, admin: true, karyawan: false, pelanggan: false },
  { module: 'Pengguna', owner: true, admin: true, karyawan: false, pelanggan: false },
  { module: 'Role', owner: true, admin: true, karyawan: false, pelanggan: false },
  { module: 'Laporan', owner: true, admin: true, karyawan: false, pelanggan: false },
  { module: 'Portal Pelanggan', owner: true, admin: false, karyawan: false, pelanggan: true }
];

export const RolesView: React.FC = () => {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | number | null>(null);
  const [createName, setCreateName] = useState('');
  const [editName, setEditName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const selectedRole = useMemo(() => {
    if (selectedRoleId === null) {
      return roles[0] ?? null;
    }
    return roles.find((role) => String(role.id) === String(selectedRoleId)) ?? roles[0] ?? null;
  }, [roles, selectedRoleId]);

  const loadRoles = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiRequest<RoleItem[]>('/roles');
      setRoles(data);
      if (!selectedRoleId && data.length > 0) {
        setSelectedRoleId(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat role');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  useEffect(() => {
    if (selectedRole) {
      setEditName(selectedRole.nama_role);
    }
  }, [selectedRole]);

  const handleCreate = async () => {
    if (!createName.trim()) {
      return;
    }
    await apiRequest('/roles', {
      method: 'POST',
      body: {
        nama_role: createName.trim()
      }
    });
    setCreateName('');
    setIsCreateOpen(false);
    loadRoles();
  };

  const handleUpdate = async () => {
    if (!selectedRole || !editName.trim()) {
      return;
    }
    await apiRequest(`/roles/${selectedRole.id}`, {
      method: 'PUT',
      body: {
        nama_role: editName.trim()
      }
    });
    setIsEditOpen(false);
    loadRoles();
  };

  const handleDelete = async () => {
    if (!selectedRole) {
      return;
    }
    await apiRequest(`/roles/${selectedRole.id}`, { method: 'DELETE' });
    setIsDeleteOpen(false);
    loadRoles();
  };

  return (
    <div className="mt-20 px-6 max-w-7xl mx-auto pb-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">Role & Akses</p>
          <h2 className="text-4xl font-extrabold font-headline text-on-surface">Manajemen Role</h2>
          <p className="text-on-surface-variant mt-2">Atur hak akses sesuai struktur laundry.</p>
        </div>
        <button
          className="px-6 py-3 rounded-full primary-gradient text-on-primary font-bold flex items-center gap-2 shadow-lg shadow-primary/20"
          onClick={() => setIsCreateOpen(true)}
        >
          <Icons.PlusCircle className="w-5 h-5" />
          Tambah Role
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-1 space-y-4">
          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Icons.Search className="w-4 h-4 text-on-surface-variant" />
              <input
                className="w-full bg-transparent border-none text-sm focus:ring-0"
                placeholder="Cari role..."
                type="text"
              />
            </div>
            <div className="space-y-3">
              {isLoading && (
                <div className="text-sm text-on-surface-variant">Memuat role...</div>
              )}
              {error && (
                <div className="text-sm text-error">{error}</div>
              )}
              {roles.map((role) => (
                <button
                  key={role.id}
                  className={`w-full text-left p-4 rounded-2xl bg-surface-container-low hover:bg-surface-container-high transition-colors ${
                    String(role.id) === String(selectedRole?.id) ? 'ring-2 ring-primary/30' : ''
                  }`}
                  onClick={() => {
                    setSelectedRoleId(role.id);
                    setIsEditOpen(true);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-on-surface">{role.nama_role}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary-container">ID {role.id}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-2">Role sistem untuk akses aplikasi.</p>
                  <div className="flex items-center gap-2 mt-3 text-[11px] text-on-surface-variant">
                    <Icons.Staff className="w-4 h-4" />
                    Tautkan ke data user
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-2 space-y-6">
          <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold font-headline">Detail Role</h3>
                <p className="text-sm text-on-surface-variant">Edit informasi dan hak akses role.</p>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold">Simpan Perubahan</button>
                <button
                  className="px-4 py-2 rounded-full bg-error-container text-on-error-container text-xs font-bold"
                  onClick={() => setIsDeleteOpen(true)}
                >
                  Hapus Role
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">ID Role</label>
                <input
                  className="w-full rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm text-on-surface-variant"
                  value={selectedRole?.id ?? ''}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Nama Role</label>
                <input
                  className="w-full rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary"
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold font-headline">Matriks Akses</h3>
              <span className="text-xs font-bold text-on-surface-variant">Hak akses per modul</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">
                    <th className="py-3">Modul</th>
                    <th className="py-3 text-center">Owner</th>
                    <th className="py-3 text-center">Admin</th>
                    <th className="py-3 text-center">Karyawan</th>
                    <th className="py-3 text-center">Pelanggan</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {PERMISSIONS.map((row) => (
                    <tr key={row.module} className="border-t border-outline-variant/20">
                      <td className="py-4 font-semibold">{row.module}</td>
                      {[row.owner, row.admin, row.karyawan, row.pelanggan].map((allowed, index) => (
                        <td key={index} className="py-4 text-center">
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                            allowed ? 'bg-primary-fixed text-on-primary-fixed-variant' : 'bg-surface-container-high text-on-surface-variant'
                          }`}>
                            {allowed ? <Icons.Check className="w-4 h-4" /> : <Icons.More className="w-4 h-4" />}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <SideDrawer
        isOpen={isCreateOpen}
        title="Tambah Role"
        onClose={() => setIsCreateOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsCreateOpen(false)}>
              Batal
            </button>
            <button className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold" onClick={handleCreate}>Simpan Role</button>
          </div>
        }
      >
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Nama Role</label>
          <input
            className="w-full rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary"
            placeholder="contoh: admin"
            value={createName}
            onChange={(event) => setCreateName(event.target.value)}
          />
        </div>
      </SideDrawer>

      <SideDrawer
        isOpen={isEditOpen}
        title="Edit Role"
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
          <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">ID Role</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm text-on-surface-variant" value={selectedRole?.id ?? ''} readOnly />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Nama Role</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-3 text-sm focus:ring-2 focus:ring-primary" value={editName} onChange={(event) => setEditName(event.target.value)} />
        </div>
      </SideDrawer>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Hapus Role"
        description="Role akan dihapus dari daftar dan tidak bisa dipakai lagi. Pastikan tidak ada user yang masih menggunakan role ini."
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        confirmLabel="Hapus Role"
      />
    </div>
  );
};

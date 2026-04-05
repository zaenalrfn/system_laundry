import React, { useEffect, useState } from 'react';
import { Icons } from '../constants';
import { ConfirmDialog, SideDrawer } from '../components/Overlay';
import { apiRequest } from '../lib/api';

interface UserItem {
  id: string | number;
  nama: string;
  username: string;
  email: string;
  role_id: string | number;
  role: string;
}

export const UsersView: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [createForm, setCreateForm] = useState({
    nama: '',
    username: '',
    email: '',
    role_id: '1',
    password: ''
  });
  const [editForm, setEditForm] = useState({
    id: '',
    nama: '',
    username: '',
    email: '',
    role_id: '1',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const loadUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiRequest<UserItem[]>('/users');
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat user');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return true;
    }
    return (
      user.nama.toLowerCase().includes(query)
      || user.email.toLowerCase().includes(query)
      || user.username.toLowerCase().includes(query)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pageItems = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  const handleOpenEdit = (user: UserItem) => {
    setSelectedUser(user);
    setEditForm({
      id: String(user.id),
      nama: user.nama,
      username: user.username,
      email: user.email,
      role_id: String(user.role_id),
      password: ''
    });
    setIsEditOpen(true);
  };

  const handleCreate = async () => {
    await apiRequest('/users', {
      method: 'POST',
      body: createForm
    });
    setIsCreateOpen(false);
    setCreateForm({ nama: '', username: '', email: '', role_id: '1', password: '' });
    loadUsers();
  };

  const handleUpdate = async () => {
    if (!editForm.id) {
      return;
    }
    await apiRequest(`/users/${editForm.id}`, {
      method: 'PUT',
      body: editForm
    });
    setIsEditOpen(false);
    loadUsers();
  };

  const handleDelete = async () => {
    if (!selectedUser) {
      return;
    }
    await apiRequest(`/users/${selectedUser.id}`, { method: 'DELETE' });
    setIsDeleteOpen(false);
    setSelectedUser(null);
    loadUsers();
  };

  return (
    <div className="mt-20 px-4 sm:px-6 max-w-7xl mx-auto pb-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">Pengguna</p>
          <h2 className="text-4xl font-extrabold font-headline text-on-surface">Manajemen Pengguna</h2>
          <p className="text-on-surface-variant mt-2">Kelola akun owner, admin, karyawan, dan pelanggan.</p>
        </div>
        <button
          className="px-6 py-3 rounded-full primary-gradient text-on-primary font-bold flex items-center gap-2 shadow-lg shadow-primary/20"
          onClick={() => setIsCreateOpen(true)}
        >
          <Icons.PlusCircle className="w-5 h-5" />
          Tambah Pengguna
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <section className="lg:col-span-3 space-y-4">
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
                  <input
                    className="pl-9 pr-4 py-2 rounded-full bg-surface-container-low border-none text-sm focus:ring-2 focus:ring-primary"
                    placeholder="Cari nama atau email..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm overflow-x-auto">
            <table className="min-w-[720px] w-full text-left">
              <thead>
                <tr className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">
                  <th className="py-3 px-2">ID</th>
                  <th className="py-3 px-2">Nama</th>
                  <th className="py-3 px-2">Username</th>
                  <th className="py-3 px-2">Email</th>
                  <th className="py-3 px-2">Role ID</th>
                  <th className="py-3 px-2">Role</th>
                  <th className="py-3 px-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {isLoading && (
                  <tr>
                    <td className="py-4 px-2 text-on-surface-variant" colSpan={7}>Memuat data pengguna...</td>
                  </tr>
                )}
                {error && (
                  <tr>
                    <td className="py-4 px-2 text-error" colSpan={7}>{error}</td>
                  </tr>
                )}
                {pageItems.map((user) => (
                  <tr key={user.id} className="border-t border-outline-variant/20">
                    <td className="py-4 px-2 font-semibold text-primary">{user.id}</td>
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center">
                          <Icons.User className="w-5 h-5" />
                        </div>
                        <p className="font-semibold text-on-surface">{user.nama}</p>
                      </div>
                    </td>
                    <td className="py-4 px-2 font-semibold">{user.username}</td>
                    <td className="py-4 px-2 text-on-surface-variant">{user.email}</td>
                    <td className="py-4 px-2 font-semibold">{user.role_id}</td>
                    <td className="py-4 px-2">
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-surface-container-high text-on-surface-variant">
                        {user.role}
                      </span>
                    </td>
                    <td className="py-4 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="p-2 rounded-full bg-surface-container-highest text-primary"
                          onClick={() => handleOpenEdit(user)}
                        >
                          <Icons.Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 rounded-full bg-error-container text-on-error-container"
                          onClick={() => {
                            setSelectedUser(user);
                            setIsDeleteOpen(true);
                          }}
                        >
                          <Icons.Delete className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-2 pt-4">
              <p className="text-xs text-on-surface-variant">
                Menampilkan {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, filteredUsers.length)} dari {filteredUsers.length} pengguna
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
        </section>

        <aside className="space-y-4 h-fit self-start">
          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
            <h3 className="text-lg font-bold font-headline mb-4">Form Pengguna Cepat</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Nama Lengkap</label>
                <input
                  className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary"
                  placeholder="Nama pengguna"
                  value={createForm.nama}
                  onChange={(event) => setCreateForm({ ...createForm, nama: event.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Username</label>
                <input
                  className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary"
                  placeholder="username"
                  value={createForm.username}
                  onChange={(event) => setCreateForm({ ...createForm, username: event.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Email</label>
                <input
                  className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary"
                  placeholder="email@laundry.com"
                  value={createForm.email}
                  onChange={(event) => setCreateForm({ ...createForm, email: event.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Role</label>
                <select
                  className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary"
                  value={createForm.role_id}
                  onChange={(event) => setCreateForm({ ...createForm, role_id: event.target.value })}
                >
                  <option value="1">owner (ID 1)</option>
                  <option value="2">admin (ID 2)</option>
                  <option value="3">karyawan (ID 3)</option>
                  <option value="4">pelanggan (ID 4)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Kata Sandi</label>
                <input
                  className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary"
                  placeholder="********"
                  type="password"
                  value={createForm.password}
                  onChange={(event) => setCreateForm({ ...createForm, password: event.target.value })}
                />
              </div>
              <button className="w-full py-3 rounded-full primary-gradient text-on-primary font-bold" onClick={handleCreate}>Simpan Pengguna</button>
            </div>
          </div>
          <div className="bg-surface-container-low rounded-2xl p-5 shadow-sm">
            <h4 className="text-sm font-bold uppercase tracking-widest text-on-surface-variant">Catatan</h4>
            <p className="text-xs text-on-surface-variant mt-3">Pastikan email aktif untuk reset kata sandi. Status nonaktif akan memblokir login.</p>
          </div>
        </aside>
      </div>

      <SideDrawer
        isOpen={isCreateOpen}
        title="Tambah Pengguna"
        onClose={() => setIsCreateOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 rounded-full bg-surface-container-highest text-primary text-xs font-bold" onClick={() => setIsCreateOpen(false)}>
              Batal
            </button>
            <button className="px-4 py-2 rounded-full primary-gradient text-on-primary text-xs font-bold" onClick={handleCreate}>Simpan Pengguna</button>
          </div>
        }
      >
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Nama</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="Nama pengguna" value={createForm.nama} onChange={(event) => setCreateForm({ ...createForm, nama: event.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Username</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="username" value={createForm.username} onChange={(event) => setCreateForm({ ...createForm, username: event.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Email</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="email@laundry.com" value={createForm.email} onChange={(event) => setCreateForm({ ...createForm, email: event.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Role ID</label>
          <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={createForm.role_id} onChange={(event) => setCreateForm({ ...createForm, role_id: event.target.value })}>
            <option value="1">1 - owner</option>
            <option value="2">2 - admin</option>
            <option value="3">3 - karyawan</option>
            <option value="4">4 - pelanggan</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Kata Sandi</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="********" type="password" value={createForm.password} onChange={(event) => setCreateForm({ ...createForm, password: event.target.value })} />
        </div>
      </SideDrawer>

      <SideDrawer
        isOpen={isEditOpen}
        title="Edit Pengguna"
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
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">ID User</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm text-on-surface-variant" value={editForm.id} readOnly />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Nama</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.nama} onChange={(event) => setEditForm({ ...editForm, nama: event.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Username</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.username} onChange={(event) => setEditForm({ ...editForm, username: event.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Email</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.email} onChange={(event) => setEditForm({ ...editForm, email: event.target.value })} />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Role ID</label>
          <select className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" value={editForm.role_id} onChange={(event) => setEditForm({ ...editForm, role_id: event.target.value })}>
            <option value="1">1 - owner</option>
            <option value="2">2 - admin</option>
            <option value="3">3 - karyawan</option>
            <option value="4">4 - pelanggan</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Kata Sandi</label>
          <input className="w-full rounded-xl bg-surface-container-low border-none px-4 py-2 text-sm focus:ring-2 focus:ring-primary" placeholder="********" type="password" value={editForm.password} onChange={(event) => setEditForm({ ...editForm, password: event.target.value })} />
        </div>
      </SideDrawer>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Hapus Pengguna"
        description="Pengguna akan dihapus dari sistem. Tindakan ini tidak bisa dibatalkan."
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

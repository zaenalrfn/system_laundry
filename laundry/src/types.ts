export type View = 
  | 'login' 
  | 'dashboard' 
  | 'inventory' 
  | 'staff' 
  | 'orders' 
  | 'transactions'
  | 'payments'
  | 'users'
  | 'roles'
  | 'reports'
  | 'settings'
  | 'new-transaction' 
  | 'customer-portal' 
  | 'receipt';

export type UserRole = 'owner' | 'admin' | 'karyawan' | 'pelanggan';

export interface Order {
  id: string;
  customer: string;
  service: string;
  weight?: number;
  items?: string;
  status: 'Proses' | 'Selesai' | 'Diambil';
  time: string;
  price: string;
  image?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Karyawan';
  access: string;
  permissions: string;
  image: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  type: 'Kiloan' | 'Satuan';
  category: 'Reguler' | 'Express';
  price: string;
}

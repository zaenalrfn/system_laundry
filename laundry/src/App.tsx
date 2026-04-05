import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { UserRole, View } from './types';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { InventoryView } from './views/InventoryView';
import { StaffView } from './views/StaffView';
import { OrderProcessingView } from './views/OrderProcessingView';
import { NewTransactionView } from './views/NewTransactionView';
import { CustomerPortalView } from './views/CustomerPortalView';
import { ReceiptView } from './views/ReceiptView';
import { TransactionsView } from './views/TransactionsView';
import { PaymentsView } from './views/PaymentsView';
import { UsersView } from './views/UsersView';
import { RolesView } from './views/RolesView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';
import { ApiUser, clearAuth, getStoredUser, getToken, setStoredUser, setToken } from './lib/api';

const viewToPath: Record<View, string> = {
  login: '/login',
  dashboard: '/dashboard',
  inventory: '/inventory',
  staff: '/staff',
  orders: '/orders',
  transactions: '/transactions',
  payments: '/payments',
  users: '/users',
  roles: '/roles',
  reports: '/reports',
  settings: '/settings',
  'new-transaction': '/new-transaction',
  'customer-portal': '/customer-portal',
  receipt: '/receipt'
};

const pathToView: Record<string, View> = Object.fromEntries(
  Object.entries(viewToPath).map(([view, path]) => [path, view as View])
);

const roleAccess: Record<UserRole, View[]> = {
  owner: ['dashboard', 'transactions', 'payments', 'inventory', 'users', 'roles', 'staff', 'reports', 'settings', 'receipt', 'orders', 'new-transaction'],
  admin: ['dashboard', 'orders', 'transactions', 'payments', 'new-transaction', 'inventory', 'users', 'roles', 'reports', 'settings', 'receipt'],
  karyawan: ['orders', 'transactions', 'payments', 'new-transaction', 'inventory', 'receipt'],
  pelanggan: ['customer-portal']
};

const resolveViewFromPath = (pathname: string): View => {
  return pathToView[pathname] ?? 'dashboard';
};

interface RequireAuthProps {
  allowedRoles: UserRole[];
  isLoggedIn: boolean;
  userRole: UserRole | null;
}

const RequireAuth: React.FC<RequireAuthProps> = ({ allowedRoles, isLoggedIn, userRole }) => {
  if (!isLoggedIn || !userRole) {
    return <Navigate to={viewToPath.login} replace />;
  }

  if (!allowedRoles.includes(userRole)) {
    return <Navigate to={viewToPath.dashboard} replace />;
  }

  return <Outlet />;
};

interface RequireViewProps {
  view: View;
  userRole: UserRole | null;
  children: React.ReactNode;
}

const RequireView: React.FC<RequireViewProps> = ({ view, userRole, children }) => {
  if (!userRole) {
    return <Navigate to={viewToPath.login} replace />;
  }

  if (!roleAccess[userRole].includes(view)) {
    const fallback = roleAccess[userRole][0] ?? 'dashboard';
    return <Navigate to={viewToPath[fallback]} replace />;
  }

  return <>{children}</>;
};

interface AppLayoutProps {
  currentView: View;
  onNavigate: (view: View) => void;
  onLogout: () => void;
  userRole: UserRole;
}

const AppLayout: React.FC<AppLayoutProps> = ({ currentView, onNavigate, onLogout, userRole }) => {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentView={currentView} onNavigate={onNavigate} onLogout={onLogout} userRole={userRole} />

      <main className="flex-1 flex flex-col min-w-0">
        <TopBar onNavigate={onNavigate} currentView={currentView} userRole={userRole} />

        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default function App() {
  const initialUser = getStoredUser();
  const initialToken = getToken();
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(initialToken && initialUser));
  const [userRole, setUserRole] = useState<UserRole | null>(initialUser?.role ?? null);
  const [user, setUser] = useState<ApiUser | null>(initialUser);
  const navigate = useNavigate();
  const location = useLocation();

  const currentView = useMemo(() => resolveViewFromPath(location.pathname), [location.pathname]);

  const handleNavigate = (view: View) => {
    const path = viewToPath[view] ?? viewToPath.dashboard;
    navigate(path);
  };

  const handleLogin = (nextUser: ApiUser, token: string) => {
    setToken(token);
    setStoredUser(nextUser);
    setIsLoggedIn(true);
    setUserRole(nextUser.role);
    setUser(nextUser);
    navigate(nextUser.role === 'pelanggan' ? viewToPath['customer-portal'] : viewToPath.dashboard, { replace: true });
  };

  const handleLogout = () => {
    clearAuth();
    setIsLoggedIn(false);
    setUserRole(null);
    setUser(null);
    navigate(viewToPath.login, { replace: true });
  };

  const adminDefault = userRole ? roleAccess[userRole][0] ?? 'dashboard' : 'dashboard';

  return (
    <Routes>
      <Route path="/" element={<Navigate to={viewToPath.login} replace />} />
      <Route
        path={viewToPath.login}
        element={
          isLoggedIn && userRole ? (
            <Navigate to={viewToPath[roleAccess[userRole][0] ?? 'dashboard']} replace />
          ) : (
            <LoginView onLogin={handleLogin} />
          )
        }
      />

      <Route
        element={<RequireAuth allowedRoles={['owner', 'admin', 'karyawan']} isLoggedIn={isLoggedIn} userRole={userRole} />}
      >
        <Route
          element={
            <AppLayout
              currentView={currentView}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
              userRole={userRole ?? 'admin'}
            />
          }
        >
          <Route path={viewToPath.dashboard} element={
            <RequireView view="dashboard" userRole={userRole}>
              <DashboardView />
            </RequireView>
          } />
          <Route path={viewToPath.orders} element={
            <RequireView view="orders" userRole={userRole}>
              <OrderProcessingView />
            </RequireView>
          } />
          <Route path={viewToPath.transactions} element={
            <RequireView view="transactions" userRole={userRole}>
              <TransactionsView />
            </RequireView>
          } />
          <Route path={viewToPath.payments} element={
            <RequireView view="payments" userRole={userRole}>
              <PaymentsView />
            </RequireView>
          } />
          <Route path={viewToPath.inventory} element={
            <RequireView view="inventory" userRole={userRole}>
              <InventoryView />
            </RequireView>
          } />
          <Route path={viewToPath.users} element={
            <RequireView view="users" userRole={userRole}>
              <UsersView />
            </RequireView>
          } />
          <Route path={viewToPath.roles} element={
            <RequireView view="roles" userRole={userRole}>
              <RolesView />
            </RequireView>
          } />
          <Route path={viewToPath.reports} element={
            <RequireView view="reports" userRole={userRole}>
              <ReportsView />
            </RequireView>
          } />
          <Route path={viewToPath.settings} element={
            <RequireView view="settings" userRole={userRole}>
              <SettingsView />
            </RequireView>
          } />
          <Route path={viewToPath.staff} element={
            <RequireView view="staff" userRole={userRole}>
              <StaffView />
            </RequireView>
          } />
          <Route path={viewToPath['new-transaction']} element={
            <RequireView view="new-transaction" userRole={userRole}>
              <NewTransactionView />
            </RequireView>
          } />
          <Route path={viewToPath.receipt} element={
            <RequireView view="receipt" userRole={userRole}>
              <ReceiptView />
            </RequireView>
          } />
          <Route path="*" element={<Navigate to={viewToPath[adminDefault]} replace />} />
        </Route>
      </Route>

      <Route
        element={<RequireAuth allowedRoles={['pelanggan']} isLoggedIn={isLoggedIn} userRole={userRole} />}
      >
        <Route path={viewToPath['customer-portal']} element={<CustomerPortalView onLogout={handleLogout} />} />
      </Route>
    </Routes>
  );
}

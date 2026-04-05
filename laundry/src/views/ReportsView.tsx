import React, { useEffect, useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Icons } from '../constants';
import { apiRequest } from '../lib/api';

interface ServiceReport {
  name: string;
  trx: number;
  revenue: number;
}

interface ReportSummary {
  total_transactions: number;
  monthly_revenue: number;
  average_order: number;
  status_distribution: Record<string, number>;
  service_performance: ServiceReport[];
  revenue_trend: Array<{ label: string; total: number }>;
}

export const ReportsView: React.FC = () => {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSummary = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiRequest<ReportSummary>('/reports/summary');
        setSummary(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat laporan');
      } finally {
        setIsLoading(false);
      }
    };

    loadSummary();
  }, []);

  const formattedServices = useMemo(() => {
    if (!summary) {
      return [] as Array<ServiceReport & { revenueLabel: string }>;
    }

    return summary.service_performance.map((service) => ({
      ...service,
      revenueLabel: `Rp ${service.revenue.toLocaleString('id-ID')}`
    }));
  }, [summary]);

  const statusTotals = summary?.status_distribution ?? { proses: 0, selesai: 0, diambil: 0 };
  const totalStatusRaw = Object.values(statusTotals).reduce((acc, value) => acc + value, 0);
  const hasStatusData = totalStatusRaw > 0;

  const trend = summary?.revenue_trend ?? [];
  const trendByLabel = useMemo(() => {
    return trend.reduce<Record<string, number>>((acc, item) => {
      acc[item.label] = item.total;
      return acc;
    }, {});
  }, [trend]);
  const chartTrend = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
      const label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return { label, total: trendByLabel[label] ?? 0 };
    });
  }, [trendByLabel]);
  const maxTrend = Math.max(...chartTrend.map((item) => item.total), 1);

  ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

  const revenueChartData = useMemo(() => ({
    labels: chartTrend.map((item) => item.label),
    datasets: [
      {
        label: 'Pendapatan',
        data: chartTrend.map((item) => item.total),
        backgroundColor: '#0ea5a9',
        borderRadius: 12,
        borderSkipped: false
      }
    ]
  }), [chartTrend]);

  const revenueChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: { parsed: { y: number } }) => `Rp ${context.parsed.y.toLocaleString('id-ID')}`
        }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#6b7280', font: { size: 10 } } },
      y: { grid: { color: '#e5e7eb' }, ticks: { display: false } }
    }
  }), []);

  const statusValues = [statusTotals.proses ?? 0, statusTotals.selesai ?? 0, statusTotals.diambil ?? 0];
  const statusChartData = useMemo(() => ({
    labels: ['Proses', 'Selesai', 'Diambil'],
    datasets: [
      {
        data: hasStatusData ? statusValues : [1, 1, 1],
        backgroundColor: hasStatusData ? ['#0ea5a9', '#22c55e', '#38bdf8'] : ['#e5e7eb', '#e5e7eb', '#e5e7eb'],
        borderWidth: 0
      }
    ]
  }), [statusValues, hasStatusData]);

  const statusChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' as const, labels: { boxWidth: 10 } },
      tooltip: {
        callbacks: {
          label: (context: { parsed: number }) => `${context.parsed} transaksi`
        }
      }
    }
  }), []);

  return (
    <div className="mt-20 px-4 sm:px-6 max-w-7xl mx-auto pb-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">Laporan</p>
          <h2 className="text-4xl font-extrabold font-headline text-on-surface">Laporan Usaha</h2>
          <p className="text-on-surface-variant mt-2">Pantau performa harian, mingguan, dan bulanan.</p>
        </div>
        <button className="px-6 py-3 rounded-full primary-gradient text-on-primary font-bold flex items-center gap-2 shadow-lg shadow-primary/20">
          <Icons.Download className="w-5 h-5" />
          Unduh Laporan
        </button>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Total Transaksi</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">{summary?.total_transactions ?? 0}</span>
            <Icons.Orders className="w-8 h-8 text-primary" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Omzet Bulan Ini</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">Rp {summary?.monthly_revenue?.toLocaleString('id-ID') ?? 0}</span>
            <Icons.TrendingUp className="w-8 h-8 text-secondary" />
          </div>
        </div>
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Rata-rata Order</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-3xl font-black font-headline text-on-surface">Rp {summary?.average_order?.toLocaleString('id-ID') ?? 0}</span>
            <Icons.Reports className="w-8 h-8 text-primary" />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold font-headline">Grafik Pendapatan</h3>
            <span className="text-xs font-bold text-on-surface-variant">6 bulan terakhir</span>
          </div>
          <div className="h-56">
            <Bar data={revenueChartData} options={revenueChartOptions} />
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold font-headline mb-4">Distribusi Status</h3>
          {isLoading && <div className="text-xs text-on-surface-variant">Memuat distribusi...</div>}
          {error && <div className="text-xs text-error">{error}</div>}
          {!isLoading && !error && !hasStatusData && (
            <div className="text-xs text-on-surface-variant">Belum ada data status.</div>
          )}
          <div className="h-56">
            <Doughnut data={statusChartData} options={statusChartOptions} />
          </div>
        </div>
      </section>

      <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold font-headline">Performa Layanan</h3>
          <button className="text-xs font-bold text-primary">Lihat Semua</button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[520px] w-full text-left">
            <thead>
              <tr className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">
                <th className="py-3">Layanan</th>
                <th className="py-3">Jumlah Transaksi</th>
                <th className="py-3">Pendapatan</th>
                <th className="py-3">Tren</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {isLoading && (
                <tr>
                  <td className="py-4 text-on-surface-variant" colSpan={4}>Memuat performa layanan...</td>
                </tr>
              )}
              {error && (
                <tr>
                  <td className="py-4 text-error" colSpan={4}>{error}</td>
                </tr>
              )}
              {formattedServices.map((row) => (
                <tr key={row.name} className="border-t border-outline-variant/20">
                  <td className="py-4 font-semibold">{row.name}</td>
                  <td className="py-4">{row.trx}</td>
                  <td className="py-4 font-bold">{row.revenueLabel}</td>
                  <td className="py-4 text-primary font-semibold">-</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

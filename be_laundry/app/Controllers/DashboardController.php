<?php

declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use Core\Request;

class DashboardController extends Controller
{
    public function summary(Request $request): void
    {
        $db = Database::get();
        $today = $db->query('SELECT IFNULL(SUM(total_harga), 0) AS total FROM transaksi WHERE DATE(tanggal_masuk) = CURDATE()')->fetch();
        $paymentsToday = $db->query('SELECT IFNULL(SUM(jumlah_bayar), 0) AS total, COUNT(*) AS count_payments FROM pembayaran WHERE DATE(tanggal_bayar) = CURDATE()')->fetch();
        $inProcess = $db->query("SELECT COUNT(*) AS total FROM transaksi WHERE status = 'proses'")->fetch();
        $ready = $db->query("SELECT COUNT(*) AS total FROM transaksi WHERE status IN ('selesai', 'diambil')")->fetch();
        $transactionsToday = $db->query('SELECT COUNT(*) AS total FROM transaksi WHERE DATE(tanggal_masuk) = CURDATE()')->fetch();
        $customers = $db->query("SELECT COUNT(*) AS total FROM users u LEFT JOIN roles r ON r.id = u.role_id WHERE LOWER(r.nama_role) IN ('pelanggan', 'customer')")->fetch();

        $recent = $db->query('SELECT t.id, t.status, t.tanggal_masuk, t.total_harga, u.nama AS customer, l.nama_layanan AS service FROM transaksi t LEFT JOIN users u ON u.id = t.user_id LEFT JOIN layanan l ON l.id = t.layanan_id ORDER BY t.tanggal_masuk DESC LIMIT 5')->fetchAll();

        $recentOrders = array_map(function (array $row): array {
            return [
                'id' => 'TRX-' . $row['id'],
                'customer' => $row['customer'] ?? '-',
                'service' => $row['service'] ?? '-',
                'time' => $row['tanggal_masuk'],
                'status' => $row['status'],
                'price' => (int) $row['total_harga']
            ];
        }, $recent);

        $this->json([
            'data' => [
                'revenue_today' => (int) ($today['total'] ?? 0),
                'payments_today' => (int) ($paymentsToday['total'] ?? 0),
                'payments_count_today' => (int) ($paymentsToday['count_payments'] ?? 0),
                'transactions_today' => (int) ($transactionsToday['total'] ?? 0),
                'customers_total' => (int) ($customers['total'] ?? 0),
                'in_process' => (int) ($inProcess['total'] ?? 0),
                'ready_count' => (int) ($ready['total'] ?? 0),
                'recent_orders' => $recentOrders
            ]
        ]);
    }
}

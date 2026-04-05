<?php

declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use Core\Request;

class ReportsController extends Controller
{
    public function summary(Request $request): void
    {
        $db = Database::get();

        $totalTransactions = (int) $db->query('SELECT COUNT(*) AS total FROM transaksi')->fetch()['total'];
        $monthly = $db->query('SELECT SUM(total_harga) AS omzet, AVG(total_harga) AS avg_order FROM transaksi WHERE MONTH(tanggal_masuk) = MONTH(CURDATE()) AND YEAR(tanggal_masuk) = YEAR(CURDATE())')->fetch();
        $statusRows = $db->query('SELECT status, COUNT(*) AS total FROM transaksi GROUP BY status')->fetchAll();
        $trendRows = $db->query("SELECT DATE_FORMAT(tanggal_masuk, '%Y-%m') AS label, SUM(total_harga) AS total FROM transaksi WHERE tanggal_masuk >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH) GROUP BY label ORDER BY label ASC")->fetchAll();

        $statusMap = [
            'proses' => 0,
            'selesai' => 0,
            'diambil' => 0
        ];

        foreach ($statusRows as $row) {
            $statusMap[$row['status']] = (int) $row['total'];
        }

        $trend = array_map(function (array $row): array {
            return [
                'label' => $row['label'],
                'total' => (float) ($row['total'] ?? 0)
            ];
        }, $trendRows);

        $serviceRows = $db->query('SELECT l.nama_layanan AS name, COUNT(t.id) AS trx, SUM(t.total_harga) AS revenue FROM transaksi t LEFT JOIN layanan l ON l.id = t.layanan_id GROUP BY t.layanan_id ORDER BY revenue DESC LIMIT 10')->fetchAll();

        $this->json([
            'data' => [
                'total_transactions' => $totalTransactions,
                'monthly_revenue' => $monthly['omzet'] ?? 0,
                'average_order' => $monthly['avg_order'] ?? 0,
                'status_distribution' => $statusMap,
                'service_performance' => $serviceRows,
                'revenue_trend' => $trend
            ]
        ]);
    }
}

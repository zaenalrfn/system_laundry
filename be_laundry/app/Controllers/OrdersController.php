<?php

declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use Core\Request;

class OrdersController extends Controller
{
    public function index(Request $request): void
    {
        $db = Database::get();
        $status = $request->query['status'] ?? null;
        $limit = isset($request->query['limit']) ? (int) $request->query['limit'] : 10;
        $offset = isset($request->query['offset']) ? (int) $request->query['offset'] : 0;
        $limit = max(1, min(100, $limit));
        $offset = max(0, $offset);

        $where = '';
        $params = [];
        if ($status !== null && $status !== '') {
            $where = 'WHERE t.status = ?';
            $params[] = $status;
        }

        $countStmt = $db->prepare('SELECT COUNT(*) AS total FROM transaksi t ' . $where);
        $countStmt->execute($params);
        $total = (int) ($countStmt->fetch()['total'] ?? 0);

        $sql =
            'SELECT t.id, t.berat, t.jumlah_item, t.status, t.tanggal_masuk, t.total_harga, u.nama AS customer, l.nama_layanan AS service '
            . 'FROM transaksi t '
            . 'LEFT JOIN users u ON u.id = t.user_id '
            . 'LEFT JOIN layanan l ON l.id = t.layanan_id '
            . $where . ' '
            . 'ORDER BY t.tanggal_masuk DESC LIMIT ' . $limit . ' OFFSET ' . $offset;

        if ($where !== '') {
            $stmt = $db->prepare($sql);
            $stmt->execute($params);
            $rows = $stmt->fetchAll();
        } else {
            $rows = $db->query($sql)->fetchAll();
        }

        $counts = $db->query("SELECT status, COUNT(*) AS total FROM transaksi GROUP BY status")->fetchAll();
        $countMap = [
            'proses' => 0,
            'selesai' => 0,
            'diambil' => 0
        ];
        foreach ($counts as $row) {
            $key = (string) $row['status'];
            $countMap[$key] = (int) $row['total'];
        }

        $data = array_map(function (array $row): array {
            return [
                'id' => (string) $row['id'],
                'display_id' => 'TRX-' . $row['id'],
                'customer' => $row['customer'] ?? '-',
                'service' => $row['service'] ?? '-',
                'weight' => (float) $row['berat'],
                'items' => (int) $row['jumlah_item'],
                'status' => $row['status'],
                'time' => $row['tanggal_masuk'],
                'price' => (int) $row['total_harga']
            ];
        }, $rows);

        $this->json([
            'data' => [
                'items' => $data,
                'meta' => [
                    'total' => $total,
                    'limit' => $limit,
                    'offset' => $offset,
                    'status_counts' => [
                        'proses' => $countMap['proses'],
                        'ready' => $countMap['selesai'] + $countMap['diambil']
                    ]
                ]
            ]
        ]);
    }
}

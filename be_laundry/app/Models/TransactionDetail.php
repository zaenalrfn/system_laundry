<?php

declare(strict_types=1);

namespace App\Models;

use Core\Database;

class TransactionDetail
{
    public function listByTransaction(int $transactionId): array
    {
        $stmt = Database::get()->prepare('SELECT id, transaksi_id, keterangan, qty, subtotal FROM detail_transaksi WHERE transaksi_id = ? ORDER BY id');
        $stmt->execute([$transactionId]);
        return $stmt->fetchAll();
    }

    public function sumByTransaction(int $transactionId): float
    {
        $stmt = Database::get()->prepare('SELECT COALESCE(SUM(subtotal), 0) FROM detail_transaksi WHERE transaksi_id = ?');
        $stmt->execute([$transactionId]);
        return (float) $stmt->fetchColumn();
    }

    public function create(array $data): int
    {
        $stmt = Database::get()->prepare('INSERT INTO detail_transaksi (transaksi_id, keterangan, qty, subtotal) VALUES (?, ?, ?, ?)');
        $stmt->execute([
            $data['transaksi_id'],
            $data['keterangan'],
            $data['qty'],
            $data['subtotal']
        ]);
        return (int) Database::get()->lastInsertId();
    }

    public function delete(int $id): bool
    {
        $stmt = Database::get()->prepare('DELETE FROM detail_transaksi WHERE id = ?');
        return $stmt->execute([$id]);
    }
}

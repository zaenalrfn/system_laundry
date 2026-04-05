<?php

declare(strict_types=1);

namespace App\Models;

use Core\Database;

class Payment
{
    public function all(): array
    {
        $stmt = Database::get()->query('SELECT id, transaksi_id, metode, jumlah_bayar, tanggal_bayar FROM pembayaran ORDER BY id DESC');
        return $stmt->fetchAll();
    }

    public function allByTransaction(int $transactionId): array
    {
        $stmt = Database::get()->prepare('SELECT id, transaksi_id, metode, jumlah_bayar, tanggal_bayar FROM pembayaran WHERE transaksi_id = ? ORDER BY id DESC');
        $stmt->execute([$transactionId]);
        return $stmt->fetchAll();
    }

    public function find(int $id): ?array
    {
        $stmt = Database::get()->prepare('SELECT id, transaksi_id, metode, jumlah_bayar, tanggal_bayar FROM pembayaran WHERE id = ?');
        $stmt->execute([$id]);
        $payment = $stmt->fetch();
        return $payment ?: null;
    }

    public function existsForTransaction(int $transactionId): bool
    {
        $stmt = Database::get()->prepare('SELECT 1 FROM pembayaran WHERE transaksi_id = ? LIMIT 1');
        $stmt->execute([$transactionId]);
        return (bool) $stmt->fetchColumn();
    }

    public function hasPaidOpenTransactionForUser(int $userId, int $excludeTransactionId): bool
    {
        $stmt = Database::get()->prepare(
            "SELECT 1 FROM pembayaran p JOIN transaksi t ON t.id = p.transaksi_id WHERE t.user_id = ? AND t.id <> ? AND t.status NOT IN ('selesai', 'diambil') LIMIT 1"
        );
        $stmt->execute([$userId, $excludeTransactionId]);
        return (bool) $stmt->fetchColumn();
    }

    public function create(array $data): int
    {
        $stmt = Database::get()->prepare('INSERT INTO pembayaran (transaksi_id, metode, jumlah_bayar, tanggal_bayar) VALUES (?, ?, ?, ?)');
        $stmt->execute([
            $data['transaksi_id'],
            $data['metode'],
            $data['jumlah_bayar'],
            $data['tanggal_bayar']
        ]);
        return (int) Database::get()->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $stmt = Database::get()->prepare('UPDATE pembayaran SET transaksi_id = ?, metode = ?, jumlah_bayar = ?, tanggal_bayar = ? WHERE id = ?');
        return $stmt->execute([
            $data['transaksi_id'],
            $data['metode'],
            $data['jumlah_bayar'],
            $data['tanggal_bayar'],
            $id
        ]);
    }

    public function delete(int $id): bool
    {
        $stmt = Database::get()->prepare('DELETE FROM pembayaran WHERE id = ?');
        return $stmt->execute([$id]);
    }
}

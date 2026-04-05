<?php

declare(strict_types=1);

namespace App\Models;

use Core\Database;

class Transaction
{
    public function all(): array
    {
        $stmt = Database::get()->query('SELECT id, user_id, layanan_id, berat, jumlah_item, total_harga, status, tanggal_masuk, tanggal_selesai FROM transaksi ORDER BY id DESC');
        return $stmt->fetchAll();
    }

    public function allByUser(int $userId): array
    {
        $stmt = Database::get()->prepare('SELECT id, user_id, layanan_id, berat, jumlah_item, total_harga, status, tanggal_masuk, tanggal_selesai FROM transaksi WHERE user_id = ? ORDER BY id DESC');
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function find(int $id): ?array
    {
        $stmt = Database::get()->prepare('SELECT id, user_id, layanan_id, berat, jumlah_item, total_harga, status, tanggal_masuk, tanggal_selesai FROM transaksi WHERE id = ?');
        $stmt->execute([$id]);
        $trx = $stmt->fetch();
        return $trx ?: null;
    }

    public function hasActiveByUser(int $userId): bool
    {
        $stmt = Database::get()->prepare("SELECT 1 FROM transaksi WHERE user_id = ? AND status IN ('proses', 'selesai') LIMIT 1");
        $stmt->execute([$userId]);
        return (bool) $stmt->fetchColumn();
    }

    public function create(array $data): int
    {
        $stmt = Database::get()->prepare('INSERT INTO transaksi (user_id, layanan_id, berat, jumlah_item, total_harga, status, tanggal_masuk, tanggal_selesai) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $data['user_id'],
            $data['layanan_id'],
            $data['berat'],
            $data['jumlah_item'],
            $data['total_harga'],
            $data['status'],
            $data['tanggal_masuk'],
            $data['tanggal_selesai']
        ]);
        return (int) Database::get()->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $stmt = Database::get()->prepare('UPDATE transaksi SET user_id = ?, layanan_id = ?, berat = ?, jumlah_item = ?, total_harga = ?, status = ?, tanggal_masuk = ?, tanggal_selesai = ? WHERE id = ?');
        return $stmt->execute([
            $data['user_id'],
            $data['layanan_id'],
            $data['berat'],
            $data['jumlah_item'],
            $data['total_harga'],
            $data['status'],
            $data['tanggal_masuk'],
            $data['tanggal_selesai'],
            $id
        ]);
    }

    public function updateTotal(int $id, float $total): bool
    {
        $stmt = Database::get()->prepare('UPDATE transaksi SET total_harga = ? WHERE id = ?');
        return $stmt->execute([$total, $id]);
    }

    public function delete(int $id): bool
    {
        $stmt = Database::get()->prepare('DELETE FROM transaksi WHERE id = ?');
        return $stmt->execute([$id]);
    }
}

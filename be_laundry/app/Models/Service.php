<?php

declare(strict_types=1);

namespace App\Models;

use Core\Database;

class Service
{
    public function all(): array
    {
        $stmt = Database::get()->query('SELECT id, nama_layanan, jenis, kategori, harga FROM layanan ORDER BY id');
        return $stmt->fetchAll();
    }

    public function find(int $id): ?array
    {
        $stmt = Database::get()->prepare('SELECT id, nama_layanan, jenis, kategori, harga FROM layanan WHERE id = ?');
        $stmt->execute([$id]);
        $service = $stmt->fetch();
        return $service ?: null;
    }

    public function create(array $data): int
    {
        $stmt = Database::get()->prepare('INSERT INTO layanan (nama_layanan, jenis, kategori, harga) VALUES (?, ?, ?, ?)');
        $stmt->execute([
            $data['nama_layanan'],
            $data['jenis'],
            $data['kategori'],
            $data['harga']
        ]);
        return (int) Database::get()->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $stmt = Database::get()->prepare('UPDATE layanan SET nama_layanan = ?, jenis = ?, kategori = ?, harga = ? WHERE id = ?');
        return $stmt->execute([
            $data['nama_layanan'],
            $data['jenis'],
            $data['kategori'],
            $data['harga'],
            $id
        ]);
    }

    public function delete(int $id): bool
    {
        $stmt = Database::get()->prepare('DELETE FROM layanan WHERE id = ?');
        return $stmt->execute([$id]);
    }
}

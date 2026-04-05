<?php

declare(strict_types=1);

namespace App\Models;

use Core\Database;

class Role
{
    public function all(): array
    {
        $stmt = Database::get()->query('SELECT id, nama_role FROM roles ORDER BY id');
        return $stmt->fetchAll();
    }

    public function find(int $id): ?array
    {
        $stmt = Database::get()->prepare('SELECT id, nama_role FROM roles WHERE id = ?');
        $stmt->execute([$id]);
        $role = $stmt->fetch();
        return $role ?: null;
    }

    public function create(string $namaRole): int
    {
        $stmt = Database::get()->prepare('INSERT INTO roles (nama_role) VALUES (?)');
        $stmt->execute([$namaRole]);
        return (int) Database::get()->lastInsertId();
    }

    public function update(int $id, string $namaRole): bool
    {
        $stmt = Database::get()->prepare('UPDATE roles SET nama_role = ? WHERE id = ?');
        return $stmt->execute([$namaRole, $id]);
    }

    public function delete(int $id): bool
    {
        $stmt = Database::get()->prepare('DELETE FROM roles WHERE id = ?');
        return $stmt->execute([$id]);
    }
}

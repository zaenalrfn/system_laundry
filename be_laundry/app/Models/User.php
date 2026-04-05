<?php

declare(strict_types=1);

namespace App\Models;

use Core\Database;

class User
{
    public function all(): array
    {
        $stmt = Database::get()->query('SELECT u.id, u.nama, u.username, u.email, u.role_id, r.nama_role AS role FROM users u LEFT JOIN roles r ON r.id = u.role_id ORDER BY u.id');
        return $stmt->fetchAll();
    }

    public function find(int $id): ?array
    {
        $stmt = Database::get()->prepare('SELECT u.id, u.nama, u.username, u.email, u.role_id, r.nama_role AS role FROM users u LEFT JOIN roles r ON r.id = u.role_id WHERE u.id = ?');
        $stmt->execute([$id]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function findByLogin(string $identifier, string $passwordHash): ?array
    {
        $stmt = Database::get()->prepare('SELECT u.id, u.nama, u.username, u.email, u.role_id, u.password, r.nama_role AS role FROM users u LEFT JOIN roles r ON r.id = u.role_id WHERE (u.email = ? OR u.username = ?) AND u.password = ? LIMIT 1');
        $stmt->execute([$identifier, $identifier, $passwordHash]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function create(array $data): int
    {
        $stmt = Database::get()->prepare('INSERT INTO users (nama, username, password, email, role_id) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([
            $data['nama'],
            $data['username'],
            $data['password'],
            $data['email'],
            $data['role_id']
        ]);
        return (int) Database::get()->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $fields = ['nama = ?', 'username = ?', 'email = ?', 'role_id = ?'];
        $params = [$data['nama'], $data['username'], $data['email'], $data['role_id']];

        if (!empty($data['password'])) {
            $fields[] = 'password = ?';
            $params[] = $data['password'];
        }

        $params[] = $id;
        $sql = 'UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?';
        $stmt = Database::get()->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete(int $id): bool
    {
        $stmt = Database::get()->prepare('DELETE FROM users WHERE id = ?');
        return $stmt->execute([$id]);
    }
}

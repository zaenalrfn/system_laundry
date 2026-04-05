<?php

declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use Core\Request;

class StaffController extends Controller
{
    public function index(Request $request): void
    {
        $db = Database::get();
        $rows = $db->query("SELECT u.id, u.nama, u.email, r.nama_role AS role FROM users u LEFT JOIN roles r ON r.id = u.role_id WHERE r.nama_role IN ('owner', 'admin', 'karyawan') ORDER BY u.id")->fetchAll();

        $data = array_map(function (array $row): array {
            $role = strtolower((string) $row['role']);
            $access = $role === 'owner' ? 'Akses Penuh' : ($role === 'admin' ? 'Operasional & Kasir' : 'Operasional Laundry');
            $permissions = $role === 'owner' ? 'Semua Modul' : ($role === 'admin' ? 'Transaksi & Kasir' : 'Cuci & Proses');

            return [
                'id' => (string) $row['id'],
                'name' => $row['nama'],
                'email' => $row['email'],
                'role' => ucfirst($role),
                'access' => $access,
                'permissions' => $permissions
            ];
        }, $rows);

        $this->json(['data' => [
            'summary' => [
                'total' => count($data),
                'courier' => count(array_filter($rows, fn($row) => strtolower((string) $row['role']) === 'karyawan'))
            ],
            'staff' => $data
        ]]);
    }
}

<?php

declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use Core\Request;

class CustomersController extends Controller
{
    public function index(Request $request): void
    {
        $db = Database::get();
        $rows = $db->query("SELECT u.id, u.nama, u.email FROM users u LEFT JOIN roles r ON r.id = u.role_id WHERE LOWER(r.nama_role) IN ('pelanggan', 'customer') ORDER BY u.nama")->fetchAll();

        $data = array_map(function (array $row): array {
            return [
                'id' => (string) $row['id'],
                'name' => $row['nama'],
                'email' => $row['email']
            ];
        }, $rows);

        $this->json(['data' => $data]);
    }
}

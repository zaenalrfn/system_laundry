<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\Role;
use Core\Controller;
use Core\Request;

class RolesController extends Controller
{
    public function index(Request $request): void
    {
        $model = new Role();
        $this->json(['data' => $model->all()]);
    }

    public function show(Request $request, array $params): void
    {
        $model = new Role();
        $role = $model->find((int) $params['id']);

        if (!$role) {
            $this->json(['error' => 'Role not found'], 404);
            return;
        }

        $this->json(['data' => $role]);
    }

    public function store(Request $request): void
    {
        $namaRole = trim((string) ($request->body['nama_role'] ?? ''));
        if ($namaRole === '') {
            $this->json(['error' => 'nama_role is required'], 422);
            return;
        }

        $model = new Role();
        $id = $model->create($namaRole);
        $this->json(['data' => $model->find($id)], 201);
    }

    public function update(Request $request, array $params): void
    {
        $namaRole = trim((string) ($request->body['nama_role'] ?? ''));
        if ($namaRole === '') {
            $this->json(['error' => 'nama_role is required'], 422);
            return;
        }

        $model = new Role();
        if (!$model->update((int) $params['id'], $namaRole)) {
            $this->json(['error' => 'Failed to update role'], 500);
            return;
        }

        $this->json(['data' => $model->find((int) $params['id'])]);
    }

    public function destroy(Request $request, array $params): void
    {
        $model = new Role();
        $model->delete((int) $params['id']);
        $this->json(['data' => ['deleted' => true]]);
    }
}

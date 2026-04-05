<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\User;
use Core\Controller;
use Core\Request;

class UsersController extends Controller
{
    public function index(Request $request): void
    {
        $model = new User();
        $this->json(['data' => $model->all()]);
    }

    public function show(Request $request, array $params): void
    {
        $model = new User();
        $user = $model->find((int) $params['id']);

        if (!$user) {
            $this->json(['error' => 'User not found'], 404);
            return;
        }

        $this->json(['data' => $user]);
    }

    public function store(Request $request): void
    {
        $payload = $this->validatePayload($request->body, true);
        if ($payload === null) {
            return;
        }

        $model = new User();
        $id = $model->create($payload);
        $this->json(['data' => $model->find($id)], 201);
    }

    public function update(Request $request, array $params): void
    {
        $payload = $this->validatePayload($request->body, false);
        if ($payload === null) {
            return;
        }

        $model = new User();
        if (!$model->update((int) $params['id'], $payload)) {
            $this->json(['error' => 'Failed to update user'], 500);
            return;
        }

        $this->json(['data' => $model->find((int) $params['id'])]);
    }

    public function destroy(Request $request, array $params): void
    {
        $model = new User();
        $model->delete((int) $params['id']);
        $this->json(['data' => ['deleted' => true]]);
    }

    private function validatePayload(array $data, bool $requirePassword): ?array
    {
        $nama = trim((string) ($data['nama'] ?? ''));
        $username = trim((string) ($data['username'] ?? ''));
        $email = trim((string) ($data['email'] ?? ''));
        $roleId = (string) ($data['role_id'] ?? '');
        $password = (string) ($data['password'] ?? '');

        if ($nama === '' || $username === '' || $email === '' || $roleId === '') {
            $this->json(['error' => 'nama, username, email, role_id are required'], 422);
            return null;
        }

        if ($requirePassword && $password === '') {
            $this->json(['error' => 'password is required'], 422);
            return null;
        }

        return [
            'nama' => $nama,
            'username' => $username,
            'email' => $email,
            'role_id' => (int) $roleId,
            'password' => $password === '' ? '' : md5($password)
        ];
    }
}

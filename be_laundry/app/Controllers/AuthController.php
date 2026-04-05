<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\User;
use Core\Auth;
use Core\Controller;
use Core\Request;

class AuthController extends Controller
{
    public function login(Request $request): void
    {
        $identifier = trim((string) ($request->body['identifier'] ?? $request->body['email'] ?? $request->body['username'] ?? ''));
        $password = (string) ($request->body['password'] ?? '');

        if ($identifier === '' || $password === '') {
            $this->json(['error' => 'Identifier and password are required'], 422);
            return;
        }

        $userModel = new User();
        $passwordHash = md5($password);
        $user = $userModel->findByLogin($identifier, $passwordHash);

        if (!$user) {
            $this->json(['error' => 'Invalid credentials'], 401);
            return;
        }

        $token = Auth::issueToken((int) $user['id'], (string) ($user['role'] ?? ''));

        unset($user['password']);

        $this->json([
            'data' => [
                'token' => $token,
                'user' => $user
            ]
        ]);
    }
}

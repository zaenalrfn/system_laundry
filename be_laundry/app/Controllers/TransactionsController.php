<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\Transaction;
use App\Models\TransactionDetail;
use Core\Controller;
use Core\Request;

class TransactionsController extends Controller
{
    private const STATUSES = ['proses', 'selesai', 'diambil'];

    public function index(Request $request): void
    {
        $model = new Transaction();
        $userId = $request->query['user_id'] ?? null;
        if ($userId !== null && $userId !== '') {
            $data = $model->allByUser((int) $userId);
            $this->json(['data' => $data]);
            return;
        }

        $this->json(['data' => $model->all()]);
    }

    public function show(Request $request, array $params): void
    {
        $model = new Transaction();
        $trx = $model->find((int) $params['id']);

        if (!$trx) {
            $this->json(['error' => 'Transaction not found'], 404);
            return;
        }

        $detailModel = new TransactionDetail();
        $details = $detailModel->listByTransaction((int) $params['id']);

        $this->json(['data' => array_merge($trx, ['details' => $details])]);
    }

    public function store(Request $request): void
    {
        $payload = $this->parseCreatePayload($request->body);
        if ($payload === null) {
            return;
        }

        $model = new Transaction();
        if ($model->hasActiveByUser((int) $payload['user_id'])) {
            $this->json(['error' => 'User still has an active transaction'], 409);
            return;
        }
        $id = $model->create($payload);
        $this->json(['data' => $model->find($id)], 201);
    }

    public function update(Request $request, array $params): void
    {
        $model = new Transaction();
        $existing = $model->find((int) $params['id']);
        if (!$existing) {
            $this->json(['error' => 'Transaction not found'], 404);
            return;
        }

        $payload = $this->parseUpdatePayload($request->body, $existing);
        if ($payload === null) {
            return;
        }

        if (!$model->update((int) $params['id'], $payload)) {
            $this->json(['error' => 'Failed to update transaction'], 500);
            return;
        }

        $this->json(['data' => $model->find((int) $params['id'])]);
    }

    public function destroy(Request $request, array $params): void
    {
        $model = new Transaction();
        $existing = $model->find((int) $params['id']);
        if (!$existing) {
            $this->json(['error' => 'Transaction not found'], 404);
            return;
        }

        $this->json(['error' => 'Transactions cannot be deleted'], 409);
    }

    private function parseCreatePayload(array $data): ?array
    {
        $userId = $data['user_id'] ?? null;
        $layananId = $data['layanan_id'] ?? null;
        $berat = $data['berat'] ?? null;
        $jumlahItem = $data['jumlah_item'] ?? null;
        $totalHarga = $data['total_harga'] ?? null;
        $status = trim((string) ($data['status'] ?? ''));
        $tanggalMasuk = trim((string) ($data['tanggal_masuk'] ?? ''));
        $tanggalSelesai = trim((string) ($data['tanggal_selesai'] ?? ''));

        if ($userId === null || $layananId === null || $berat === null || $jumlahItem === null || $totalHarga === null || $status === '' || $tanggalMasuk === '') {
            $this->json(['error' => 'user_id, layanan_id, berat, jumlah_item, total_harga, status, tanggal_masuk are required'], 422);
            return null;
        }

        if (!in_array($status, self::STATUSES, true)) {
            $this->json(['error' => 'Invalid status value'], 422);
            return null;
        }

        return [
            'user_id' => (int) $userId,
            'layanan_id' => (int) $layananId,
            'berat' => $berat,
            'jumlah_item' => $jumlahItem,
            'total_harga' => $totalHarga,
            'status' => $status,
            'tanggal_masuk' => $tanggalMasuk,
            'tanggal_selesai' => $tanggalSelesai
        ];
    }

    private function parseUpdatePayload(array $data, array $existing): ?array
    {
        if ($data === []) {
            $this->json(['error' => 'No data to update'], 422);
            return null;
        }

        $payload = [
            'user_id' => $existing['user_id'],
            'layanan_id' => $existing['layanan_id'],
            'berat' => $existing['berat'],
            'jumlah_item' => $existing['jumlah_item'],
            'total_harga' => $existing['total_harga'],
            'status' => $existing['status'],
            'tanggal_masuk' => $existing['tanggal_masuk'],
            'tanggal_selesai' => $existing['tanggal_selesai'] ?? ''
        ];

        $status = array_key_exists('status', $data) ? trim((string) $data['status']) : null;
        if ($status !== null && $status !== '') {
            if (!in_array($status, self::STATUSES, true)) {
                $this->json(['error' => 'Invalid status value'], 422);
                return null;
            }

            $currentStatus = (string) $existing['status'];
            if (!$this->isStatusTransitionAllowed($currentStatus, $status)) {
                $this->json(['error' => 'Invalid status transition'], 422);
                return null;
            }
            $payload['status'] = $status;
        }

        $fields = [
            'user_id' => 'user_id',
            'layanan_id' => 'layanan_id',
            'berat' => 'berat',
            'jumlah_item' => 'jumlah_item',
            'total_harga' => 'total_harga',
            'tanggal_masuk' => 'tanggal_masuk',
            'tanggal_selesai' => 'tanggal_selesai'
        ];

        foreach ($fields as $key => $target) {
            if (array_key_exists($key, $data)) {
                $payload[$target] = $data[$key];
            }
        }

        return $payload;
    }

    private function isStatusTransitionAllowed(string $current, string $next): bool
    {
        if ($current === $next) {
            return true;
        }

        if ($current === 'proses' && $next === 'selesai') {
            return true;
        }

        if ($current === 'selesai' && $next === 'diambil') {
            return true;
        }

        return false;
    }
}

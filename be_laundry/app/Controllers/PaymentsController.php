<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\Payment;
use App\Models\Transaction;
use Core\Controller;
use Core\Request;

class PaymentsController extends Controller
{
    public function index(Request $request): void
    {
        $model = new Payment();
        $trxId = $request->query['transaksi_id'] ?? null;
        if ($trxId !== null && $trxId !== '') {
            $this->json(['data' => $model->allByTransaction((int) $trxId)]);
            return;
        }

        $this->json(['data' => $model->all()]);
    }

    public function show(Request $request, array $params): void
    {
        $model = new Payment();
        $payment = $model->find((int) $params['id']);

        if (!$payment) {
            $this->json(['error' => 'Payment not found'], 404);
            return;
        }

        $this->json(['data' => $payment]);
    }

    public function store(Request $request): void
    {
        $payload = $this->parsePayload($request->body);
        if ($payload === null) {
            return;
        }

        $transactionModel = new Transaction();
        $transaction = $transactionModel->find((int) $payload['transaksi_id']);
        if (!$transaction) {
            $this->json(['error' => 'Transaction not found'], 404);
            return;
        }

        $totalHarga = (float) preg_replace('/[^0-9.]/', '', (string) $transaction['total_harga']);
        $jumlahBayar = (float) preg_replace('/[^0-9.]/', '', (string) $payload['jumlah_bayar']);
        if ($jumlahBayar < $totalHarga) {
            $this->json(['error' => 'jumlah_bayar must be greater than or equal to total_harga'], 422);
            return;
        }

        $model = new Payment();
        if ($model->existsForTransaction((int) $payload['transaksi_id'])) {
            $this->json(['error' => 'Payment already exists for this transaction'], 409);
            return;
        }

        if ($model->hasPaidOpenTransactionForUser((int) $transaction['user_id'], (int) $payload['transaksi_id'])) {
            $this->json(['error' => 'User still has a paid transaction in progress'], 409);
            return;
        }

        $id = $model->create($payload);
        $this->json(['data' => $model->find($id)], 201);
    }

    public function update(Request $request, array $params): void
    {
        $payload = $this->parsePayload($request->body);
        if ($payload === null) {
            return;
        }

        $model = new Payment();
        $existing = $model->find((int) $params['id']);
        if (!$existing) {
            $this->json(['error' => 'Payment not found'], 404);
            return;
        }

        $transactionModel = new Transaction();
        $transaction = $transactionModel->find((int) $payload['transaksi_id']);
        if (!$transaction) {
            $this->json(['error' => 'Transaction not found'], 404);
            return;
        }

        if ((string) $transaction['status'] !== 'proses') {
            $this->json(['error' => 'Payment is locked for this transaction'], 409);
            return;
        }

        $totalHarga = (float) preg_replace('/[^0-9.]/', '', (string) $transaction['total_harga']);
        $jumlahBayar = (float) preg_replace('/[^0-9.]/', '', (string) $payload['jumlah_bayar']);
        if ($jumlahBayar < $totalHarga) {
            $this->json(['error' => 'jumlah_bayar must be greater than or equal to total_harga'], 422);
            return;
        }

        if ((int) $payload['transaksi_id'] !== (int) $existing['transaksi_id'] && $model->existsForTransaction((int) $payload['transaksi_id'])) {
            $this->json(['error' => 'Payment already exists for this transaction'], 409);
            return;
        }

        if ($model->hasPaidOpenTransactionForUser((int) $transaction['user_id'], (int) $payload['transaksi_id'])) {
            $this->json(['error' => 'User still has a paid transaction in progress'], 409);
            return;
        }

        if (!$model->update((int) $params['id'], $payload)) {
            $this->json(['error' => 'Failed to update payment'], 500);
            return;
        }

        $this->json(['data' => $model->find((int) $params['id'])]);
    }

    public function destroy(Request $request, array $params): void
    {
        $model = new Payment();
        $existing = $model->find((int) $params['id']);
        if (!$existing) {
            $this->json(['error' => 'Payment not found'], 404);
            return;
        }
        $this->json(['error' => 'Payments cannot be deleted once recorded'], 409);
    }

    private function parsePayload(array $data): ?array
    {
        $transaksiId = $data['transaksi_id'] ?? null;
        $metode = trim((string) ($data['metode'] ?? ''));
        $jumlahBayar = $data['jumlah_bayar'] ?? null;
        $tanggalBayar = trim((string) ($data['tanggal_bayar'] ?? ''));

        if ($transaksiId === null || $metode === '' || $jumlahBayar === null || $tanggalBayar === '') {
            $this->json(['error' => 'transaksi_id, metode, jumlah_bayar, tanggal_bayar are required'], 422);
            return null;
        }

        return [
            'transaksi_id' => (int) $transaksiId,
            'metode' => $metode,
            'jumlah_bayar' => $jumlahBayar,
            'tanggal_bayar' => $tanggalBayar
        ];
    }
}

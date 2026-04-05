<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\Transaction;
use App\Models\TransactionDetail;
use Core\Controller;
use Core\Request;

class TransactionDetailsController extends Controller
{
    public function index(Request $request, array $params): void
    {
        $model = new TransactionDetail();
        $details = $model->listByTransaction((int) $params['id']);
        $this->json(['data' => $details]);
    }

    public function store(Request $request, array $params): void
    {
        $keterangan = trim((string) ($request->body['keterangan'] ?? ''));
        $qty = $request->body['qty'] ?? null;
        $subtotal = $request->body['subtotal'] ?? null;

        if ($keterangan === '' || $qty === null || $subtotal === null) {
            $this->json(['error' => 'keterangan, qty, subtotal are required'], 422);
            return;
        }

        $model = new TransactionDetail();
        $id = $model->create([
            'transaksi_id' => (int) $params['id'],
            'keterangan' => $keterangan,
            'qty' => $qty,
            'subtotal' => $subtotal
        ]);

        $total = $model->sumByTransaction((int) $params['id']);
        $transactionModel = new Transaction();
        $transactionModel->updateTotal((int) $params['id'], $total);

        $this->json(['data' => ['id' => $id]], 201);
    }

    public function destroy(Request $request, array $params): void
    {
        $model = new TransactionDetail();
        $model->delete((int) $params['detailId']);
        $total = $model->sumByTransaction((int) $params['id']);
        $transactionModel = new Transaction();
        $transactionModel->updateTotal((int) $params['id'], $total);
        $this->json(['data' => ['deleted' => true]]);
    }
}

<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\Service;
use Core\Controller;
use Core\Request;

class ServicesController extends Controller
{
    public function index(Request $request): void
    {
        $model = new Service();
        $services = array_map([$this, 'mapService'], $model->all());
        $this->json(['data' => $services]);
    }

    public function show(Request $request, array $params): void
    {
        $model = new Service();
        $service = $model->find((int) $params['id']);

        if (!$service) {
            $this->json(['error' => 'Service not found'], 404);
            return;
        }

        $this->json(['data' => $this->mapService($service)]);
    }

    public function store(Request $request): void
    {
        $payload = $this->parsePayload($request->body);
        if ($payload === null) {
            return;
        }

        $model = new Service();
        $id = $model->create($payload);
        $this->json(['data' => $this->mapService($model->find($id))], 201);
    }

    public function update(Request $request, array $params): void
    {
        $payload = $this->parsePayload($request->body);
        if ($payload === null) {
            return;
        }

        $model = new Service();
        if (!$model->update((int) $params['id'], $payload)) {
            $this->json(['error' => 'Failed to update service'], 500);
            return;
        }

        $this->json(['data' => $this->mapService($model->find((int) $params['id']))]);
    }

    public function destroy(Request $request, array $params): void
    {
        $model = new Service();
        $model->delete((int) $params['id']);
        $this->json(['data' => ['deleted' => true]]);
    }

    private function parsePayload(array $data): ?array
    {
        $nama = trim((string) ($data['nama_layanan'] ?? $data['name'] ?? ''));
        $jenis = strtolower(trim((string) ($data['jenis'] ?? $data['type'] ?? '')));
        $kategori = strtolower(trim((string) ($data['kategori'] ?? $data['category'] ?? '')));
        $harga = trim((string) ($data['harga'] ?? $data['price'] ?? ''));

        if ($nama === '' || $jenis === '' || $kategori === '' || $harga === '') {
            $this->json(['error' => 'nama_layanan, jenis, kategori, harga are required'], 422);
            return null;
        }

        return [
            'nama_layanan' => $nama,
            'jenis' => $jenis,
            'kategori' => $kategori,
            'harga' => $harga
        ];
    }

    private function mapService(?array $row): array
    {
        if (!$row) {
            return [];
        }

        return [
            'id' => (string) $row['id'],
            'name' => $row['nama_layanan'],
            'type' => ucfirst($row['jenis']),
            'category' => ucfirst($row['kategori']),
            'price' => (string) $row['harga'],
            'nama_layanan' => $row['nama_layanan'],
            'jenis' => $row['jenis'],
            'kategori' => $row['kategori'],
            'harga' => $row['harga']
        ];
    }
}

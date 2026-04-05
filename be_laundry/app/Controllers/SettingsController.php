<?php

declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Request;

class SettingsController extends Controller
{
    private string $settingsPath;

    public function __construct()
    {
        $this->settingsPath = __DIR__ . '/../../storage/settings.json';
    }

    public function show(Request $request): void
    {
        $this->json(['data' => $this->readSettings()]);
    }

    public function update(Request $request): void
    {
        $settings = $this->readSettings();
        $payload = $request->body;

        $settings['business_name'] = trim((string) ($payload['business_name'] ?? $settings['business_name'] ?? ''));
        $settings['phone'] = trim((string) ($payload['phone'] ?? $settings['phone'] ?? ''));
        $settings['address'] = trim((string) ($payload['address'] ?? $settings['address'] ?? ''));
        $settings['email'] = trim((string) ($payload['email'] ?? $settings['email'] ?? ''));
        $settings['website'] = trim((string) ($payload['website'] ?? $settings['website'] ?? ''));
        $settings['open_time'] = trim((string) ($payload['open_time'] ?? $settings['open_time'] ?? ''));
        $settings['close_time'] = trim((string) ($payload['close_time'] ?? $settings['close_time'] ?? ''));
        $settings['tax_rate'] = (int) ($payload['tax_rate'] ?? $settings['tax_rate'] ?? 0);
        $settings['receipt_note'] = trim((string) ($payload['receipt_note'] ?? $settings['receipt_note'] ?? ''));

        file_put_contents($this->settingsPath, json_encode($settings, JSON_PRETTY_PRINT));
        $this->json(['data' => $settings]);
    }

    private function readSettings(): array
    {
        if (!file_exists($this->settingsPath)) {
            return [];
        }

        $raw = file_get_contents($this->settingsPath);
        $decoded = $raw ? json_decode($raw, true) : [];
        return is_array($decoded) ? $decoded : [];
    }
}

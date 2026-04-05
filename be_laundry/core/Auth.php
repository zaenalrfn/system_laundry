<?php

declare(strict_types=1);

namespace Core;

class Auth
{
    public static function issueToken(int $userId, string $role): string
    {
        $config = require __DIR__ . '/../config/app.php';
        $payload = [
            'sub' => $userId,
            'role' => $role,
            'exp' => time() + (int) $config['token_ttl']
        ];

        $encodedPayload = self::base64UrlEncode(json_encode($payload));
        $signature = hash_hmac('sha256', $encodedPayload, $config['auth_secret'], true);
        $encodedSignature = self::base64UrlEncode($signature);

        return $encodedPayload . '.' . $encodedSignature;
    }

    public static function check(Request $request): bool
    {
        $token = $request->bearerToken();
        if (!$token) {
            return false;
        }

        return self::validateToken($token) !== null;
    }

    public static function validateToken(string $token): ?array
    {
        $config = require __DIR__ . '/../config/app.php';
        $parts = explode('.', $token);
        if (count($parts) !== 2) {
            return null;
        }

        [$payloadPart, $signaturePart] = $parts;
        $expectedSignature = hash_hmac('sha256', $payloadPart, $config['auth_secret'], true);
        $providedSignature = self::base64UrlDecode($signaturePart);

        if (!$providedSignature || !hash_equals($expectedSignature, $providedSignature)) {
            return null;
        }

        $payloadJson = self::base64UrlDecode($payloadPart);
        if (!$payloadJson) {
            return null;
        }

        $payload = json_decode($payloadJson, true);
        if (!is_array($payload)) {
            return null;
        }

        if (!isset($payload['exp']) || (int) $payload['exp'] < time()) {
            return null;
        }

        return $payload;
    }

    private static function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $value): ?string
    {
        $decoded = base64_decode(strtr($value, '-_', '+/'));
        return $decoded === false ? null : $decoded;
    }
}

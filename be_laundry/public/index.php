<?php

declare(strict_types=1);

use Core\Request;
use Core\Router;

$autoloadPath = __DIR__ . '/../core/autoload.php';
if (file_exists($autoloadPath)) {
    require $autoloadPath;
}

$config = require __DIR__ . '/../config/app.php';

header('Access-Control-Allow-Origin: ' . $config['cors_allow_origin']);
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$request = new Request($config['base_path']);
$router = new Router();

require __DIR__ . '/../routes/api.php';

$router->dispatch($request);

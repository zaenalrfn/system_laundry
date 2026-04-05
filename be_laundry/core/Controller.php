<?php

declare(strict_types=1);

namespace Core;

class Controller
{
    protected function json(array $data, int $status = 200): void
    {
        Response::json($data, $status);
    }
}

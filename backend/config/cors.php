<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter([
        env('FRONTEND_URL', 'http://localhost:5173'),
    ])),

    // Dev-friendly: allow Vite to use an alternate port when 5173 is busy.
    // For production, tighten this to your real domains.
    'allowed_origins_patterns' => [
        '#^https?://localhost:\\d+$#',
        '#^https?://127\\.0\\.0\\.1:\\d+$#',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,
];

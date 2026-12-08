<?php
// Central configuration. Change these values for your own computer.
// Tip: keep real passwords out of source control in a production app.

return [
    'db' => [
        'host'    => '127.0.0.1',
        'port'    => 3306,
        'name'    => 'marketplace_saas',
        'user'    => 'root',
        'pass'    => '',
        'charset' => 'utf8mb4',
    ],
    'app' => [
        'name'          => 'Online Marketplace SaaS',
        'currency'      => 'PKR',
        'plan_price'    => 6000,      // PKR per month
        'plan_days'     => 30,        // subscription length
        'session_name'  => 'mkt_session',
    ],
];
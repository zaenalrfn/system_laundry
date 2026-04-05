<?php

declare(strict_types=1);

use App\Controllers\AuthController;
use App\Controllers\CustomersController;
use App\Controllers\DashboardController;
use App\Controllers\PaymentsController;
use App\Controllers\ReportsController;
use App\Controllers\RolesController;
use App\Controllers\ServicesController;
use App\Controllers\SettingsController;
use App\Controllers\StaffController;
use App\Controllers\TransactionDetailsController;
use App\Controllers\TransactionsController;
use App\Controllers\UsersController;

$authController = new AuthController();
$customersController = new CustomersController();
$dashboardController = new DashboardController();
$rolesController = new RolesController();
$usersController = new UsersController();
$servicesController = new ServicesController();
$settingsController = new SettingsController();
$staffController = new StaffController();
$transactionsController = new TransactionsController();
$transactionDetailsController = new TransactionDetailsController();
$paymentsController = new PaymentsController();
$reportsController = new ReportsController();

$router->add('POST', '/auth/login', [$authController, 'login']);

$router->add('GET', '/dashboard/summary', [$dashboardController, 'summary'], ['auth' => true]);
$router->add('GET', '/staff', [$staffController, 'index'], ['auth' => true]);
$router->add('GET', '/orders', [new \App\Controllers\OrdersController(), 'index'], ['auth' => true]);
$router->add('GET', '/customers', [$customersController, 'index'], ['auth' => true]);
$router->add('GET', '/settings', [$settingsController, 'show'], ['auth' => true]);
$router->add('PUT', '/settings', [$settingsController, 'update'], ['auth' => true]);

$router->add('GET', '/roles', [$rolesController, 'index'], ['auth' => true]);
$router->add('POST', '/roles', [$rolesController, 'store'], ['auth' => true]);
$router->add('GET', '/roles/{id}', [$rolesController, 'show'], ['auth' => true]);
$router->add('PUT', '/roles/{id}', [$rolesController, 'update'], ['auth' => true]);
$router->add('DELETE', '/roles/{id}', [$rolesController, 'destroy'], ['auth' => true]);

$router->add('GET', '/users', [$usersController, 'index'], ['auth' => true]);
$router->add('POST', '/users', [$usersController, 'store'], ['auth' => true]);
$router->add('GET', '/users/{id}', [$usersController, 'show'], ['auth' => true]);
$router->add('PUT', '/users/{id}', [$usersController, 'update'], ['auth' => true]);
$router->add('DELETE', '/users/{id}', [$usersController, 'destroy'], ['auth' => true]);

$router->add('GET', '/services', [$servicesController, 'index'], ['auth' => true]);
$router->add('POST', '/services', [$servicesController, 'store'], ['auth' => true]);
$router->add('GET', '/services/{id}', [$servicesController, 'show'], ['auth' => true]);
$router->add('PUT', '/services/{id}', [$servicesController, 'update'], ['auth' => true]);
$router->add('DELETE', '/services/{id}', [$servicesController, 'destroy'], ['auth' => true]);

$router->add('GET', '/transactions', [$transactionsController, 'index'], ['auth' => true]);
$router->add('POST', '/transactions', [$transactionsController, 'store'], ['auth' => true]);
$router->add('GET', '/transactions/{id}', [$transactionsController, 'show'], ['auth' => true]);
$router->add('PUT', '/transactions/{id}', [$transactionsController, 'update'], ['auth' => true]);
$router->add('DELETE', '/transactions/{id}', [$transactionsController, 'destroy'], ['auth' => true]);

$router->add('GET', '/transactions/{id}/details', [$transactionDetailsController, 'index'], ['auth' => true]);
$router->add('POST', '/transactions/{id}/details', [$transactionDetailsController, 'store'], ['auth' => true]);
$router->add('DELETE', '/transactions/{id}/details/{detailId}', [$transactionDetailsController, 'destroy'], ['auth' => true]);

$router->add('GET', '/payments', [$paymentsController, 'index'], ['auth' => true]);
$router->add('POST', '/payments', [$paymentsController, 'store'], ['auth' => true]);
$router->add('GET', '/payments/{id}', [$paymentsController, 'show'], ['auth' => true]);
$router->add('PUT', '/payments/{id}', [$paymentsController, 'update'], ['auth' => true]);
$router->add('DELETE', '/payments/{id}', [$paymentsController, 'destroy'], ['auth' => true]);

$router->add('GET', '/reports/summary', [$reportsController, 'summary'], ['auth' => true]);

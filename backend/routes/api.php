c<?php

use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\CostController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\WorkerController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public browsing (no auth)
    Route::get('/public/projects', [ProjectController::class, 'publicIndex']);
    Route::get('/public/projects/{project}', [ProjectController::class, 'publicShow']);

    // Auth (token based)
    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);

        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);

        // Bookings: any logged-in user can create & view their own.
        Route::get('/bookings/my', [BookingController::class, 'my']);
        Route::apiResource('bookings', BookingController::class)->only(['store', 'show']);

        // Management modules (admin/manager)
        Route::middleware('role:admin,manager')->group(function () {
            Route::apiResource('projects', ProjectController::class);
            Route::post('projects/{project}/assign-workers', [ProjectController::class, 'assignWorkers']);

            Route::apiResource('workers', WorkerController::class);
            Route::apiResource('attendance', AttendanceController::class)->only(['index', 'store']);

            Route::apiResource('costs', CostController::class)->only(['index', 'store']);
            Route::apiResource('reports', ReportController::class);

            Route::patch('bookings/{booking}/status', [BookingController::class, 'updateStatus']);
            Route::get('/bookings', [BookingController::class, 'index']);
        });

        // Worker role: allow reading assigned projects and attendance submission later (placeholder)
    });
});

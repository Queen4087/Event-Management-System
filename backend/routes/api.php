<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\QRController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\TicketController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// Rate Limiting is defined in RouteServiceProvider or natively in Laravel 11 bootstrap.
// We can apply specific middleware like 'throttle:60,1'

// --- Public Routes ---
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::get('/events', [EventController::class, 'index']);
Route::get('/events/{event}', [EventController::class, 'show']);
Route::get('/categories', [EventController::class, 'categories']);
Route::get('/organizers', [AuthController::class, 'publicOrganizers']);
Route::get('/organizers/{user}', [AuthController::class, 'organizerProfile']);

// --- Protected Routes ---
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);
    
    // User Order flow
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    Route::get('/tickets/{instance}/download', [TicketController::class, 'download']);

    // Organizer Only Routes
    Route::middleware([\App\Http\Middleware\CheckOrganizer::class])->group(function () {
        Route::post('/events', [EventController::class, 'store']);
        Route::put('/events/{event}', [EventController::class, 'update']);
        Route::delete('/events/{event}', [EventController::class, 'destroy']);
        
        // Analytics
        Route::get('/analytics', [AnalyticsController::class, 'dashboard']);
        Route::get('/my-events', [EventController::class, 'getOrganizerEvents']);

        // QR Scanning with its own strict rate limit
        Route::post('/scan-qr', [QRController::class, 'scan'])->middleware('throttle:30,1');
    });

    // Admin Only Routes
    Route::middleware([\App\Http\Middleware\CheckAdmin::class])->prefix('admin')->group(function () {
        Route::get('/users', [AuthController::class, 'allUsers']);
        Route::get('/events', [EventController::class, 'allEvents']);
        Route::patch('/events/{event}/status', [EventController::class, 'toggleStatus']);
        Route::get('/analytics', [AnalyticsController::class, 'getSystemAnalytics']);
    });
});

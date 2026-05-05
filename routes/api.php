<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HotelController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AdminBookingController;
use App\Http\Controllers\Api\AdminRoomController;
use App\Http\Controllers\Api\AdminCustomerController;

Route::get('/hotels', [HotelController::class, 'index']);
Route::get('/hotels/{id}', [HotelController::class, 'show']);

Route::get('/rooms/search', [RoomController::class, 'search']);
Route::get('/hotels/{id}/rooms/available', [RoomController::class, 'availableCount']);

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings/{reference}', [BookingController::class, 'show']);
    Route::post('/bookings/{reference}/cancel', [BookingController::class, 'cancel']);

    Route::post('/payments/{bookingReference}/process', [PaymentController::class, 'process']);
    Route::get('/payments/{bookingReference}/status', [PaymentController::class, 'status']);

    Route::prefix('admin')->group(function () {
        Route::middleware('role:admin,manager')->group(function () {
            Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
            Route::get('/dashboard/reports', [DashboardController::class, 'reports']);

            Route::get('/bookings', [AdminBookingController::class, 'index']);
            Route::get('/bookings/{id}', [AdminBookingController::class, 'show']);
            Route::put('/bookings/{id}/status', [AdminBookingController::class, 'updateStatus']);

            Route::get('/hotels', [AdminRoomController::class, 'hotels']);
            Route::post('/hotels', [AdminRoomController::class, 'storeHotel']);
            Route::get('/room-types', [AdminRoomController::class, 'roomTypes']);
            Route::post('/room-types', [AdminRoomController::class, 'storeRoomType']);
            Route::get('/rooms', [AdminRoomController::class, 'rooms']);
            Route::post('/rooms', [AdminRoomController::class, 'storeRoom']);
            Route::put('/rooms/{id}', [AdminRoomController::class, 'updateRoom']);
            Route::delete('/rooms/{id}', [AdminRoomController::class, 'deleteRoom']);

            Route::get('/customers', [AdminCustomerController::class, 'index']);
            Route::get('/customers/{id}', [AdminCustomerController::class, 'show']);
            Route::post('/staff', [AdminCustomerController::class, 'storeStaff']);
        });
    });
});

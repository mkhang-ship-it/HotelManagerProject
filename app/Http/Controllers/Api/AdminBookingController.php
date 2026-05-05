<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AdminBookingController extends Controller
{
    public function index(Request $request)
    {
        $query = Booking::with(['customer', 'room.hotel', 'room.roomType', 'payment'])
            ->orderBy('created_at', 'desc');

        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('booking_reference', 'like', "%{$search}%")
                  ->orWhereHas('customer', fn($cq) => $cq->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%"));
            });
        }

        $bookings = $query->paginate(15);

        return response()->json($bookings);
    }

    public function show(int $id)
    {
        $booking = Booking::with(['customer', 'room.hotel', 'room.roomType', 'payment'])
            ->findOrFail($id);

        return response()->json(['booking' => $booking]);
    }

    public function updateStatus(Request $request, int $id)
    {
        $booking = Booking::findOrFail($id);

        $newStatus = $request->status;

        if (!$booking->transitionTo($newStatus)) {
            return response()->json(['message' => 'Invalid status transition'], 422);
        }

        return response()->json([
            'message' => 'Booking status updated',
            'booking' => $booking->fresh(['customer', 'room.hotel', 'room.roomType', 'payment']),
        ]);
    }
}

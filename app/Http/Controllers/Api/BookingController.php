<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Notification;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class BookingController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'room_id' => 'required|integer|exists:rooms,id',
            'check_in_date' => 'required|date|after_or_equal:today',
            'check_out_date' => 'required|date|after:check_in_date',
            'num_guests' => 'nullable|integer|min:1|max:10',
            'special_requests' => 'nullable|string|max:1000',
            'payment_method' => 'required|in:credit_card,e_wallet,bank_transfer,cash',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $customer = $request->user();
        $room = Room::with('roomType')->findOrFail($request->room_id);

        $checkIn = Carbon::parse($request->check_in_date);
        $checkOut = Carbon::parse($request->check_out_date);
        $nights = $checkIn->diffInDays($checkOut);
        $totalAmount = $nights * $room->roomType->base_price;

        $conflict = Booking::where('room_id', $room->id)
            ->whereNotIn('status', ['cancelled'])
            ->where(function ($q) use ($checkIn, $checkOut) {
                $q->where('check_in_date', '<', $checkOut)
                  ->where('check_out_date', '>', $checkIn);
            })->exists();

        if ($conflict) {
            return response()->json(['message' => 'Room is not available for selected dates'], 409);
        }

        $booking = DB::transaction(function () use ($customer, $room, $request, $nights, $totalAmount) {
            $booking = Booking::create([
                'booking_reference' => Booking::generateReference(),
                'customer_id' => $customer->id,
                'room_id' => $room->id,
                'check_in_date' => $request->check_in_date,
                'check_out_date' => $request->check_out_date,
                'num_guests' => $request->num_guests ?? 1,
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'special_requests' => $request->special_requests,
            ]);

            $payment = Payment::create([
                'booking_id' => $booking->id,
                'payment_reference' => Payment::generateReference(),
                'amount' => $totalAmount,
                'method' => $request->payment_method,
                'status' => 'pending',
            ]);

            Notification::create([
                'customer_id' => $customer->id,
                'booking_id' => $booking->id,
                'type' => 'booking_created',
                'channel' => 'email',
                'status' => 'pending',
                'content' => "Booking {$booking->booking_reference} created. Total: {$totalAmount}",
            ]);

            return $booking;
        });

        $booking->load(['room.hotel', 'room.roomType', 'payment']);

        return response()->json([
            'message' => 'Booking created successfully',
            'booking' => $booking,
        ], 201);
    }

    public function show(Request $request, string $reference)
    {
        $booking = Booking::where('booking_reference', $reference)
            ->where('customer_id', $request->user()->id)
            ->with(['room.hotel', 'room.roomType', 'payment', 'customer'])
            ->firstOrFail();

        return response()->json(['booking' => $booking]);
    }

    public function index(Request $request)
    {
        $customer = $request->user();

        $query = Booking::where('customer_id', $customer->id)
            ->with(['room.hotel', 'room.roomType', 'payment'])
            ->orderBy('created_at', 'desc');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $bookings = $query->paginate(10);

        return response()->json($bookings);
    }

    public function cancel(Request $request, string $reference)
    {
        $booking = Booking::where('booking_reference', $reference)
            ->where('customer_id', $request->user()->id)
            ->firstOrFail();

        if (!$booking->transitionTo('cancelled')) {
            return response()->json(['message' => 'Booking cannot be cancelled in current state'], 422);
        }

        return response()->json(['message' => 'Booking cancelled', 'booking' => $booking]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    public function process(Request $request, string $bookingReference)
    {
        $booking = $request->user()->bookings()
            ->where('booking_reference', $bookingReference)
            ->with('payment')
            ->firstOrFail();

        $payment = $booking->payment;

        if ($payment->status === 'completed') {
            return response()->json(['message' => 'Payment already completed'], 400);
        }

        if ($payment->status === 'failed') {
            $payment->update(['status' => 'pending', 'transaction_id' => null]);
        }

        $payment->update([
            'status' => 'completed',
            'transaction_id' => 'TXN' . strtoupper(uniqid()),
            'gateway_response' => ['status' => 'success', 'message' => 'Payment processed'],
            'paid_at' => now(),
        ]);

        $booking->transitionTo('confirmed');

        return response()->json([
            'message' => 'Payment successful',
            'payment' => $payment->fresh(),
            'booking' => $booking->fresh(['room.hotel', 'room.roomType', 'payment']),
        ]);
    }

    public function status(string $bookingReference, Request $request)
    {
        $booking = $request->user()->bookings()
            ->where('booking_reference', $bookingReference)
            ->with('payment')
            ->firstOrFail();

        return response()->json([
            'booking_status' => $booking->status,
            'payment_status' => $booking->payment->status ?? null,
        ]);
    }
}

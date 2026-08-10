<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class RoomController extends Controller
{
    public function search(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'check_in' => 'nullable|date|after_or_equal:today',
            'check_out' => 'nullable|date|after:check_in',
            'hotel_id' => 'nullable|integer|exists:hotels,id',
            'room_type_id' => 'nullable|integer|exists:room_types,id',
            'guests' => 'nullable|integer|min:1|max:10',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $checkIn = $request->check_in ?? now()->toDateString();
        $checkOut = $request->check_out ?? now()->addDay()->toDateString();
        $hotelId = $request->hotel_id;
        $roomTypeId = $request->room_type_id;

        // If check_in and check_out are not provided, return all available rooms
        if (!$request->has('check_in') || !$request->has('check_out')) {
            $query = Room::where('status', 'available')
                ->with(['hotel', 'roomType']);
        } else {
            $query = Room::where('status', 'available')
                ->whereDoesntHave('bookings', function ($q) use ($checkIn, $checkOut) {
                    $q->where(function ($inner) use ($checkIn, $checkOut) {
                        $inner->where('check_in_date', '<', $checkOut)
                              ->where('check_out_date', '>', $checkIn);
                    })->whereNotIn('status', ['cancelled']);
                })
                ->with(['hotel', 'roomType']);
        }

        if ($hotelId) {
            $query->where('hotel_id', $hotelId);
        }

        if ($roomTypeId) {
            $query->where('room_type_id', $roomTypeId);
        }

        $rooms = $query->get();

        if ($request->has('guests') && $request->guests) {
            $rooms = $rooms->filter(function ($room) use ($request) {
                return $room->roomType && $room->roomType->max_occupancy >= $request->guests;
            });
        }

        $roomTypes = RoomType::all();

        return response()->json([
            'rooms' => $rooms->values(),
            'room_types' => $roomTypes,
            'search' => [
                'check_in' => $checkIn,
                'check_out' => $checkOut,
                'nights' => \Carbon\Carbon::parse($checkIn)->diffInDays($checkOut),
            ],
        ]);
    }

    public function availableCount(int $id, Request $request)
    {
        $checkIn = $request->check_in;
        $checkOut = $request->check_out;

        $count = Room::where('hotel_id', $id)
            ->where('status', 'available')
            ->whereDoesntHave('bookings', function ($q) use ($checkIn, $checkOut) {
                $q->where(function ($inner) use ($checkIn, $checkOut) {
                    $inner->where('check_in_date', '<', $checkOut)
                          ->where('check_out_date', '>', $checkIn)
                          ->whereNotIn('status', ['cancelled']);
                });
            })->count();

        return response()->json(['available' => $count]);
    }
}

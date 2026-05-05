<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use App\Models\Room;
use App\Models\RoomType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class AdminRoomController extends Controller
{
    public function hotels(Request $request)
    {
        $hotels = Hotel::withCount('rooms')->orderBy('name')->get();
        return response()->json(['hotels' => $hotels]);
    }

    public function storeHotel(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'city' => 'required|string|max:100',
            'star_rating' => 'nullable|string|max:10',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $hotel = Hotel::create($request->only(['name', 'address', 'city', 'star_rating', 'description']));

        return response()->json(['message' => 'Hotel created', 'hotel' => $hotel], 201);
    }

    public function roomTypes(Request $request)
    {
        $types = RoomType::orderBy('name')->get();
        return response()->json(['room_types' => $types]);
    }

    public function storeRoomType(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'base_price' => 'required|numeric|min:0',
            'max_occupancy' => 'required|integer|min:1',
            'amenities' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $type = RoomType::create([
            'name' => $request->name,
            'description' => $request->description,
            'base_price' => $request->base_price,
            'max_occupancy' => $request->max_occupancy,
            'amenities' => $request->amenities,
        ]);

        return response()->json(['message' => 'Room type created', 'room_type' => $type], 201);
    }

    public function rooms(Request $request)
    {
        $query = Room::with(['hotel', 'roomType']);

        if ($request->has('hotel_id')) {
            $query->where('hotel_id', $request->hotel_id);
        }

        $rooms = $query->orderBy('created_at', 'desc')->paginate(15);
        return response()->json($rooms);
    }

    public function storeRoom(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'hotel_id' => 'required|exists:hotels,id',
            'room_type_id' => 'required|exists:room_types,id',
            'room_number' => 'required|string|max:20',
            'floor' => 'nullable|string|max:10',
            'status' => 'nullable|in:available,maintenance,unavailable',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $room = Room::create($request->only(['hotel_id', 'room_type_id', 'room_number', 'floor', 'status']));

        return response()->json(['message' => 'Room created', 'room' => $room->load(['hotel', 'roomType'])], 201);
    }

    public function updateRoom(Request $request, int $id)
    {
        $room = Room::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'room_type_id' => 'nullable|exists:room_types,id',
            'room_number' => 'nullable|string|max:20',
            'floor' => 'nullable|string|max:10',
            'status' => 'nullable|in:available,maintenance,unavailable',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $room->update($request->only(['room_type_id', 'room_number', 'floor', 'status']));

        return response()->json(['message' => 'Room updated', 'room' => $room->load(['hotel', 'roomType'])]);
    }

    public function deleteRoom(int $id)
    {
        $room = Room::findOrFail($id);

        $hasActiveBookings = $room->bookings()
            ->whereNotIn('status', ['cancelled', 'checked_out'])
            ->exists();

        if ($hasActiveBookings) {
            return response()->json(['message' => 'Room has active bookings'], 422);
        }

        $room->delete();

        return response()->json(['message' => 'Room deleted']);
    }
}

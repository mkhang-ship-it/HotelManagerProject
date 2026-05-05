<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use App\Models\Room;
use App\Models\RoomType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class HotelController extends Controller
{
    public function index(Request $request)
    {
        $query = Hotel::where('is_active', true);

        if ($request->has('city')) {
            $query->where('city', 'like', '%' . $request->city . '%');
        }

        $hotels = $query->with(['rooms' => function ($q) {
            $q->where('status', 'available');
        }])->get();

        return response()->json(['hotels' => $hotels]);
    }

    public function show(int $id)
    {
        $hotel = Hotel::with(['rooms.roomType'])->findOrFail($id);

        return response()->json(['hotel' => $hotel]);
    }
}

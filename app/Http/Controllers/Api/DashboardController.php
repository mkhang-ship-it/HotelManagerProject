<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Room;
use App\Models\Hotel;
use App\Models\Payment;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function stats()
    {
        $today = Carbon::today();

        $totalBookings = Booking::count();
        $pendingBookings = Booking::where('status', 'pending')->count();
        $confirmedBookings = Booking::where('status', 'confirmed')->count();
        $checkedIn = Booking::where('status', 'checked_in')->count();
        $cancelled = Booking::where('status', 'cancelled')->count();

        $todayCheckIns = Booking::whereDate('check_in_date', $today)->where('status', 'confirmed')->count();
        $todayCheckOuts = Booking::whereDate('check_out_date', $today)->where('status', 'checked_in')->count();

        $totalRevenue = Payment::where('status', 'completed')->sum('amount');
        $monthlyRevenue = Payment::where('status', 'completed')
            ->whereMonth('paid_at', now()->month)
            ->sum('amount');

        $totalRooms = Room::count();
        $availableRooms = Room::where('status', 'available')->count();
        $totalCustomers = Customer::where('role', 'customer')->count();

        $recentBookings = Booking::with(['customer', 'room.hotel', 'room.roomType'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        return response()->json([
            'stats' => [
                'total_bookings' => $totalBookings,
                'pending_bookings' => $pendingBookings,
                'confirmed_bookings' => $confirmedBookings,
                'checked_in' => $checkedIn,
                'cancelled' => $cancelled,
                'today_check_ins' => $todayCheckIns,
                'today_check_outs' => $todayCheckOuts,
                'total_revenue' => round($totalRevenue, 2),
                'monthly_revenue' => round($monthlyRevenue, 2),
                'total_rooms' => $totalRooms,
                'available_rooms' => $availableRooms,
                'total_customers' => $totalCustomers,
            ],
            'recent_bookings' => $recentBookings,
        ]);
    }

    public function reports(Request $request)
    {
        $from = $request->from ?? now()->startOfMonth()->toDateString();
        $to = $request->to ?? now()->toDateString();

        $bookings = Booking::with(['customer', 'room.hotel'])
            ->whereBetween('created_at', [$from, $to])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        $revenueByDay = Payment::where('status', 'completed')
            ->whereBetween('paid_at', [$from, $to])
            ->selectRaw('DATE(paid_at) as date, SUM(amount) as total, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $statusBreakdown = Booking::whereBetween('created_at', [$from, $to])
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get();

        return response()->json([
            'bookings' => $bookings,
            'revenue_by_day' => $revenueByDay,
            'status_breakdown' => $statusBreakdown,
            'period' => ['from' => $from, 'to' => $to],
        ]);
    }
}

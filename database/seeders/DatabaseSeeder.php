<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $manager = DB::table('customers')->insertGetId([
            'name' => 'Admin Manager',
            'email' => 'admin@hotel.com',
            'phone' => '0123456789',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $customer1 = DB::table('customers')->insertGetId([
            'name' => 'Nguyen Van A',
            'email' => 'nguyenvana@email.com',
            'phone' => '0987654321',
            'password' => Hash::make('password'),
            'role' => 'customer',
            'is_active' => true,
            'created_at' => now()->subDays(10),
            'updated_at' => now(),
        ]);

        $customer2 = DB::table('customers')->insertGetId([
            'name' => 'Tran Thi B',
            'email' => 'tranthib@email.com',
            'phone' => '0912345678',
            'password' => Hash::make('password'),
            'role' => 'customer',
            'is_active' => true,
            'created_at' => now()->subDays(5),
            'updated_at' => now(),
        ]);

        $hotels = [];
        $hotelData = [
            ['name' => 'Grand Plaza Hotel', 'address' => '123 Nguyen Hue Blvd, District 1', 'city' => 'Ho Chi Minh City', 'star_rating' => '5-Star'],
            ['name' => 'Seaside Resort', 'address' => '45 Vo Nguyen Giap St, Nha Trang', 'city' => 'Khanh Hoa', 'star_rating' => '4-Star'],
            ['name' => 'Mountain View Inn', 'address' => '78 Ba Trieu St, Old Quarter', 'city' => 'Hanoi', 'star_rating' => '4-Star'],
        ];

        foreach ($hotelData as $h) {
            $hotels[] = DB::table('hotels')->insertGetId(array_merge($h, [
                'description' => 'Welcome to ' . $h['name'] . '. Experience world-class hospitality.',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }

        $roomTypes = [];
        $roomTypeData = [
            ['name' => 'Standard Room', 'description' => 'Comfortable room with essential amenities', 'base_price' => 150.00, 'max_occupancy' => 2, 'amenities' => json_encode(['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'])],
            ['name' => 'Deluxe Room', 'description' => 'Spacious room with city views and premium amenities', 'base_price' => 250.00, 'max_occupancy' => 3, 'amenities' => json_encode(['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'City View', 'Work Desk'])],
            ['name' => 'Suite', 'description' => 'Luxurious suite with separate living area', 'base_price' => 450.00, 'max_occupancy' => 4, 'amenities' => json_encode(['WiFi', 'Smart TV', 'Air Conditioning', 'Mini Bar', 'Ocean View', 'Jacuzzi', 'Living Area', 'Butler Service'])],
            ['name' => 'Family Room', 'description' => 'Large room perfect for families', 'base_price' => 350.00, 'max_occupancy' => 6, 'amenities' => json_encode(['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Extra Beds', 'Kids Corner'])],
        ];

        foreach ($roomTypeData as $rt) {
            $rt['created_at'] = now();
            $rt['updated_at'] = now();
            $roomTypes[] = DB::table('room_types')->insertGetId($rt);
        }

        foreach ($hotels as $hotelId) {
            foreach ($roomTypes as $typeIndex => $typeId) {
                $roomCount = rand(3, 8);
                for ($i = 1; $i <= $roomCount; $i++) {
                    $type = DB::table('room_types')->where('id', $typeId)->first();
                    $floor = rand(1, 10);
                    // Ensure room number uniqueness per hotel
                    $roomNumber = sprintf('%d%02d', $floor, ($typeIndex * 10) + $i);
                    DB::table('rooms')->insert([
                        'hotel_id' => $hotelId,
                        'room_type_id' => $typeId,
                        'room_number' => $roomNumber,
                        'floor' => (string) $floor,
                        'status' => 'available',
                        'image_url' => null,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        $rooms = DB::table('rooms')->get();
        $roomIds = $rooms->pluck('id')->toArray();

        $bookingsData = [];
        $booking1 = DB::table('bookings')->insertGetId([
            'booking_reference' => 'HBK' . strtoupper(uniqid()),
            'customer_id' => $customer1,
            'room_id' => $roomIds[0],
            'check_in_date' => Carbon::today()->addDays(1)->toDateString(),
            'check_out_date' => Carbon::today()->addDays(3)->toDateString(),
            'num_guests' => 2,
            'total_amount' => 300.00,
            'status' => 'confirmed',
            'confirmed_at' => now(),
            'created_at' => now()->subDays(2),
            'updated_at' => now(),
        ]);

        $booking2 = DB::table('bookings')->insertGetId([
            'booking_reference' => 'HBK' . strtoupper(uniqid()),
            'customer_id' => $customer2,
            'room_id' => $roomIds[3],
            'check_in_date' => Carbon::today()->toDateString(),
            'check_out_date' => Carbon::today()->addDays(2)->toDateString(),
            'num_guests' => 3,
            'total_amount' => 500.00,
            'status' => 'checked_in',
            'confirmed_at' => now()->subDays(3),
            'checked_in_at' => now()->subHours(2),
            'created_at' => now()->subDays(5),
            'updated_at' => now(),
        ]);

        $booking3 = DB::table('bookings')->insertGetId([
            'booking_reference' => 'HBK' . strtoupper(uniqid()),
            'customer_id' => $customer1,
            'room_id' => $roomIds[1],
            'check_in_date' => Carbon::today()->addDays(10)->toDateString(),
            'check_out_date' => Carbon::today()->addDays(12)->toDateString(),
            'num_guests' => 2,
            'total_amount' => 450.00,
            'status' => 'pending',
            'created_at' => now()->subDay(),
            'updated_at' => now(),
        ]);

        DB::table('payments')->insert([
            'booking_id' => $booking1,
            'payment_reference' => 'PAY' . strtoupper(uniqid()),
            'amount' => 300.00,
            'method' => 'credit_card',
            'status' => 'completed',
            'transaction_id' => 'TXN' . strtoupper(uniqid()),
            'paid_at' => now()->subDays(2),
            'created_at' => now()->subDays(2),
            'updated_at' => now(),
        ]);

        DB::table('payments')->insert([
            'booking_id' => $booking2,
            'payment_reference' => 'PAY' . strtoupper(uniqid()),
            'amount' => 500.00,
            'method' => 'e_wallet',
            'status' => 'completed',
            'transaction_id' => 'TXN' . strtoupper(uniqid()),
            'paid_at' => now()->subDays(3),
            'created_at' => now()->subDays(3),
            'updated_at' => now(),
        ]);

        DB::table('notifications')->insert([
            'customer_id' => $customer1,
            'booking_id' => $booking1,
            'type' => 'booking_created',
            'channel' => 'email',
            'status' => 'sent',
            'content' => 'Your booking HBK has been confirmed.',
            'sent_at' => now()->subDays(2),
            'created_at' => now()->subDays(2),
            'updated_at' => now(),
        ]);
    }
}

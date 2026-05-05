/**
 * Hotel Booking System - Shared Mock Data
 * Used by both app.js (customer) and admin-app.js (admin)
 * Data is deterministic to ensure consistency
 */

// Shared hotels
const SHARED_HOTELS = [
    {
        id: 1,
        name: 'Grand Plaza Hotel',
        address: '123 Nguyen Hue Blvd',
        city: 'Ho Chi Minh City',
        star_rating: '5-Star',
        description: 'Experience world-class luxury in the heart of Ho Chi Minh City'
    },
    {
        id: 2,
        name: 'Seaside Resort',
        address: '45 Vo Nguyen Giap St',
        city: 'Nha Trang',
        star_rating: '4-Star',
        description: 'Relax on pristine beaches with stunning ocean views'
    },
    {
        id: 3,
        name: 'Mountain View Inn',
        address: '78 Ba Trieu St',
        city: 'Hanoi',
        star_rating: '4-Star',
        description: 'Nestled in the historic Old Quarter with mountain panoramas'
    }
];

// Shared room types
const SHARED_ROOM_TYPES = [
    { id: 1, name: 'Standard Room', description: 'Comfortable room with essential amenities', base_price: 150, max_occupancy: 2, amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'] },
    { id: 2, name: 'Deluxe Room', description: 'Spacious room with city views and premium amenities', base_price: 250, max_occupancy: 3, amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'City View', 'Work Desk'] },
    { id: 3, name: 'Suite', description: 'Luxurious suite with separate living area', base_price: 450, max_occupancy: 4, amenities: ['WiFi', 'Smart TV', 'Air Conditioning', 'Mini Bar', 'Ocean View', 'Jacuzzi', 'Living Area', 'Butler Service'] },
    { id: 4, name: 'Family Room', description: 'Large room perfect for families', base_price: 350, max_occupancy: 6, amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Extra Beds', 'Kids Corner'] }
];

// Generate deterministic rooms (same every time)
function generateSharedRooms() {
    const rooms = [];
    let roomId = 1;

    SHARED_HOTELS.forEach(hotel => {
        SHARED_ROOM_TYPES.forEach(roomType => {
            // Each hotel has 4 rooms per room type
            for (let i = 1; i <= 4; i++) {
                const floor = (roomId % 10) + 1; // Floors 1-10
                rooms.push({
                    id: roomId,
                    hotel_id: hotel.id,
                    hotel: hotel,
                    room_type_id: roomType.id,
                    room_type: roomType,
                    room_number: `${floor}${String(i).padStart(2, '0')}`,
                    floor: floor,
                    status: 'available'
                });
                roomId++;
            }
        });
    });

    return rooms;
}

// Shared rooms (deterministic)
const SHARED_ROOMS = generateSharedRooms();

// Shared bookings
const SHARED_BOOKINGS = [
    {
        id: 1,
        booking_reference: 'HBK001',
        customer_id: 99,
        room_id: 1,
        room: SHARED_ROOMS[0],
        check_in_date: '2026-05-05',
        check_out_date: '2026-05-08',
        num_guests: 2,
        total_amount: 750,
        status: 'confirmed',
        payment_method: 'credit_card',
        special_requests: 'Late check-in'
    },
    {
        id: 2,
        booking_reference: 'HBK002',
        customer_id: 99,
        room_id: 5,
        room: SHARED_ROOMS[4],
        check_in_date: '2026-05-15',
        check_out_date: '2026-05-18',
        num_guests: 2,
        total_amount: 600,
        status: 'pending',
        payment_method: 'e_wallet',
        special_requests: ''
    },
    {
        id: 3,
        booking_reference: 'HBK003',
        customer_id: 99,
        room_id: 3,
        room: SHARED_ROOMS[2],
        check_in_date: '2026-04-10',
        check_out_date: '2026-04-12',
        num_guests: 3,
        total_amount: 450,
        status: 'checked_out',
        payment_method: 'bank_transfer',
        special_requests: 'Early check-in'
    }
];

// Shared customers
const SHARED_CUSTOMERS = [
    { id: 99, name: 'Demo User', email: 'demo@hotel.com', phone: '0123456789', role: 'customer', is_active: true, created_at: '2026-01-15' },
    { id: 100, name: 'Jane Smith', email: 'jane@example.com', phone: '0987654321', role: 'customer', is_active: true, created_at: '2026-02-20' },
    { id: 101, name: 'Alice Brown', email: 'alice@example.com', phone: '0987654320', role: 'customer', is_active: true, created_at: '2026-04-05' },
    { id: 102, name: 'Charlie Davis', email: 'charlie@example.com', phone: '0123456790', role: 'customer', is_active: false, created_at: '2026-04-15' },
    { id: 1, name: 'Admin Manager', email: 'admin@hotel.com', phone: '0912345678', role: 'admin', is_active: true, created_at: '2025-01-01' },
];

// Shared admin bookings (for admin dashboard)
const SHARED_ADMIN_BOOKINGS = [
    { id: 1, booking_reference: 'HBK001', customer: SHARED_CUSTOMERS[0], room: { room_number: '101', hotel: { name: 'Grand Plaza Hotel' }, room_type: { name: 'Standard Room', base_price: 150 } }, check_in_date: '2026-05-05', check_out_date: '2026-05-08', num_guests: 2, status: 'confirmed', total_amount: 450 },
    { id: 2, booking_reference: 'HBK002', customer: SHARED_CUSTOMERS[1], room: { room_number: '205', hotel: { name: 'Seaside Resort' }, room_type: { name: 'Deluxe Room', base_price: 250 } }, check_in_date: '2026-05-10', check_out_date: '2026-05-15', num_guests: 3, status: 'pending', total_amount: 1250 },
    { id: 3, booking_reference: 'HBK003', customer: SHARED_CUSTOMERS[2], room: { room_number: '309', hotel: { name: 'Mountain View Inn' }, room_type: { name: 'Family Room', base_price: 350 } }, check_in_date: '2026-04-20', check_out_date: '2026-04-22', num_guests: 2, status: 'checked_out', total_amount: 700 },
    { id: 4, booking_reference: 'HBK004', customer: SHARED_CUSTOMERS[0], room: { room_number: '401', hotel: { name: 'Grand Plaza Hotel' }, room_type: { name: 'Suite', base_price: 450 } }, check_in_date: '2026-05-01', check_out_date: '2026-05-03', num_guests: 2, status: 'checked_in', total_amount: 900 },
    { id: 5, booking_reference: 'HBK005', customer: SHARED_CUSTOMERS[3], room: { room_number: '102', hotel: { name: 'Grand Plaza Hotel' }, room_type: { name: 'Standard Room', base_price: 150 } }, check_in_date: '2026-05-20', check_out_date: '2026-05-25', num_guests: 4, status: 'cancelled', total_amount: 750 },
];

// Shared admin rooms (same as SHARED_ROOMS but with different structure)
const SHARED_ADMIN_ROOMS = SHARED_ROOMS.map((room, index) => ({
    id: room.id,
    room_number: room.room_number,
    floor: room.floor,
    hotel: { id: room.hotel_id, name: room.hotel.name },
    room_type: { id: room.room_type_id, name: room.room_type.name, base_price: room.room_type.base_price },
    status: index < 2 ? 'maintenance' : 'available'
}));

// Dashboard stats
const SHARED_STATS = {
    totalBookings: 156,
    pendingBookings: 12,
    confirmedBookings: 28,
    checkedIn: 8,
    cancelled: 15,
    totalRevenue: 45230,
    monthlyRevenue: 8750,
    totalRooms: SHARED_ROOMS.length,
    availableRooms: SHARED_ROOMS.length - 2,
    todayCheckIns: 5,
    todayCheckOuts: 3,
    totalCustomers: SHARED_CUSTOMERS.length
};

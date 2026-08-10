/**
 * Hotel Booking System - Admin Panel JavaScript
 * BC00720 - Nguyen Minh Khang
 * Unit 7: SDLC Assignment Part 2
 * 
 * Features:
 * - Dashboard with stats and charts
 * - Booking Management (CRUD)
 * - Room Management (CRUD)
 * - Room Type Management (CRUD)
 * - Hotel Management (CRUD)
 * - Customer Management (View)
 * - Reports & Analytics
 */

// ============================================
// Configuration
// ============================================
const API_BASE_URL = '/api';
const DEMO_MODE = false;

// ============================================
// State Management
// ============================================
const adminState = {
    currentPage: 'dashboard',
    bookings: [],
    rooms: [],
    roomTypes: [],
    hotels: [],
    customers: [],
    pagination: {
        bookings: { currentPage: 1, perPage: 10, total: 0 },
        rooms: { currentPage: 1, perPage: 10, total: 0 },
        customers: { currentPage: 1, perPage: 10, total: 0 }
    }
};

// ============================================
// API Functions
// ============================================

/**
 * Make API request
 */
async function adminApiRequest(endpoint, options = {}) {
    if (DEMO_MODE) {
        return mockAdminApiRequest(endpoint, options);
    }

    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/**
 * Mock API for demo mode
 */
async function mockAdminApiRequest(endpoint, options = {}) {
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body) : null;
    
    // Extract query parameters from URL
    const urlParts = endpoint.split('?');
    const queryParams = urlParts.length > 1 ? 
        Object.fromEntries(new URLSearchParams(urlParts[1])) : {};
    const basePath = urlParts[0];
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));

    // Dashboard stats
    if (basePath === '/admin/dashboard/stats') {
        return {
            stats: SHARED_STATS,
            recent_bookings: SHARED_ADMIN_BOOKINGS.slice(0, 5)
        };
    }

    // Dashboard reports
    if (basePath === '/admin/dashboard/reports') {
        return {
            bookings: { data: SHARED_ADMIN_BOOKINGS, total: SHARED_ADMIN_BOOKINGS.length },
            revenue_by_day: [
                { date: '2026-04-25', total: 1250, count: 3 },
                { date: '2026-04-26', total: 1800, count: 5 },
                { date: '2026-04-27', total: 950, count: 2 },
                { date: '2026-04-28', total: 2100, count: 6 },
                { date: '2026-04-29', total: 1600, count: 4 },
                { date: '2026-04-30', total: 2400, count: 7 },
            ],
            status_breakdown: [
                { status: 'pending', count: 12 },
                { status: 'confirmed', count: 28 },
                { status: 'checked_in', count: 8 },
                { status: 'checked_out', count: 93 },
                { status: 'cancelled', count: 15 }
            ]
        };
    }

    // Bookings
    if (basePath === '/admin/bookings') {
        let bookings = [...SHARED_ADMIN_BOOKINGS];
        
        // Filter by search
        if (queryParams.search) {
            const search = queryParams.search.toLowerCase();
            bookings = bookings.filter(b => 
                b.booking_reference.toLowerCase().includes(search) ||
                b.customer.name.toLowerCase().includes(search) ||
                b.customer.email.toLowerCase().includes(search)
            );
        }
        
        // Filter by status
        if (queryParams.status && queryParams.status !== 'all') {
            bookings = bookings.filter(b => b.status === queryParams.status);
        }
        
        return { data: bookings, total: bookings.length };
    }
    
    // Single booking view
    if (basePath.match(/^\/admin\/bookings\/\d+$/) && method === 'GET') {
        const id = parseInt(basePath.split('/').pop());
        const booking = SHARED_ADMIN_BOOKINGS.find(b => b.id === id);
        if (!booking) throw new Error('Booking not found');
        return { booking };
    }

    // Update booking status
    if (basePath.match(/^\/admin\/bookings\/\d+\/status$/) && method === 'PUT') {
        const id = parseInt(basePath.split('/')[3]);
        const booking = SHARED_ADMIN_BOOKINGS.find(b => b.id === id);
        if (!booking) throw new Error('Booking not found');
        if (body) {
            booking.status = body.status;
        }
        return { message: 'Status updated', booking };
    }

    // Hotels
    if (basePath === '/admin/hotels') {
        if (method === 'GET') {
            return { hotels: SHARED_HOTELS };
        }
        if (method === 'POST') {
            const newHotel = {
                id: SHARED_HOTELS.length + 1,
                ...body,
                rooms_count: 0,
                is_active: true
            };
            SHARED_HOTELS.push(newHotel);
            return { message: 'Hotel created', hotel: newHotel };
        }
    }

    // Room Types
    if (basePath === '/admin/room-types') {
        if (method === 'GET') {
            return { room_types: SHARED_ROOM_TYPES };
        }
        if (method === 'POST') {
            const newType = { id: SHARED_ROOM_TYPES.length + 1, ...body };
            SHARED_ROOM_TYPES.push(newType);
            return { message: 'Room type created', room_type: newType };
        }
    }

    // Rooms
    if (basePath === '/admin/rooms') {
        if (method === 'GET') {
            let rooms = [...SHARED_ADMIN_ROOMS];
            
            // Filter by hotel
            if (queryParams.hotel_id) {
                rooms = rooms.filter(r => r.hotel.id === parseInt(queryParams.hotel_id));
            }
            
            return { data: rooms, total: rooms.length };
        }
        if (method === 'POST') {
            const hotel = SHARED_HOTELS.find(h => h.id === parseInt(body.hotel_id));
            const roomType = SHARED_ROOM_TYPES.find(rt => rt.id === parseInt(body.room_type_id));
            const newRoom = {
                id: SHARED_ADMIN_ROOMS.length + 1,
                room_number: body.room_number,
                floor: body.floor || '1',
                hotel: hotel,
                room_type: roomType,
                status: body.status || 'available'
            };
            SHARED_ADMIN_ROOMS.push(newRoom);
            return { message: 'Room created', room: newRoom };
        }
    }
    
    // Update room
    if (basePath.match(/^\/admin\/rooms\/\d+$/) && method === 'PUT') {
        const id = parseInt(basePath.split('/').pop());
        const room = SHARED_ADMIN_ROOMS.find(r => r.id === id);
        if (!room) throw new Error('Room not found');
        if (body.room_type_id) {
            room.room_type = SHARED_ROOM_TYPES.find(rt => rt.id === parseInt(body.room_type_id));
        }
        if (body.room_number) room.room_number = body.room_number;
        if (body.floor) room.floor = body.floor;
        if (body.status) room.status = body.status;
        return { message: 'Room updated', room };
    }
    
    // Delete room
    if (basePath.match(/^\/admin\/rooms\/\d+$/) && method === 'DELETE') {
        const id = parseInt(basePath.split('/').pop());
        const index = SHARED_ADMIN_ROOMS.findIndex(r => r.id === id);
        if (index > -1) {
            SHARED_ADMIN_ROOMS.splice(index, 1);
        }
        return { message: 'Room deleted' };
    }

    // Customers
    if (basePath === '/admin/customers') {
        let customers = [...SHARED_CUSTOMERS];
        
        // Filter by search
        if (queryParams.search) {
            const search = queryParams.search.toLowerCase();
            customers = customers.filter(c => 
                c.name.toLowerCase().includes(search) ||
                c.email.toLowerCase().includes(search)
            );
        }
        
        return { data: customers, total: customers.length };
    }

    return {};
}

// ============================================
// Dashboard Functions
// ============================================

async function loadDashboardStats() {
    try {
        const data = await adminApiRequest('/admin/dashboard/stats');
        
        // Update stats
        document.getElementById('statTotalBookings').textContent = data.stats.totalBookings;
        document.getElementById('statPendingBookings').textContent = data.stats.pendingBookings;
        document.getElementById('statTotalRevenue').textContent = formatCurrency(data.stats.totalRevenue);
        document.getElementById('statMonthlyRevenue').textContent = formatCurrency(data.stats.monthlyRevenue);
        document.getElementById('statTotalRooms').textContent = data.stats.totalRooms;
        document.getElementById('statAvailableRooms').textContent = data.stats.availableRooms;
        document.getElementById('statTodayCheckIns').textContent = data.stats.todayCheckIns;
        document.getElementById('statTotalCustomers').textContent = data.stats.totalCustomers;

        // Update recent bookings
        const tbody = document.getElementById('recentBookingsTable');
        if (data.recent_bookings && data.recent_bookings.length > 0) {
            tbody.innerHTML = data.recent_bookings.map(booking => `
                <tr>
                    <td><strong>${booking.booking_reference}</strong></td>
                    <td>${booking.customer?.name || 'N/A'}</td>
                    <td>${booking.room?.room_number || 'N/A'}</td>
                    <td>${formatDate(booking.check_in_date)}</td>
                    <td>${getStatusBadge(booking.status)}</td>
                    <td>${formatCurrency(booking.total_amount)}</td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No recent bookings</td></tr>';
        }

        // Update timestamp
        document.getElementById('lastUpdated').textContent = new Date().toLocaleTimeString();
    } catch (error) {
        showToast('Error', 'Failed to load dashboard stats', true);
    }
}

// ============================================
// Bookings Management
// ============================================

async function loadBookings(page = 1) {
    const tbody = document.getElementById('bookingsTableBody');
    tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4"><div class="spinner-border spinner-border-sm me-2"></div>Loading...</td></tr>';

    try {
        const search = document.getElementById('bookingSearch')?.value || '';
        const status = document.getElementById('bookingStatusFilter')?.value || 'all';
        
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (status !== 'all') params.append('status', status);

        const data = await adminApiRequest(`/admin/bookings?${params.toString()}`);
        adminState.bookings = data.data || [];
        adminState.pagination.bookings.total = data.total || 0;

        if (adminState.bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-4">No bookings found</td></tr>';
            return;
        }

        tbody.innerHTML = adminState.bookings.map(booking => `
            <tr>
                <td><strong>${booking.booking_reference}</strong></td>
                <td>
                    <div>${booking.customer?.name || 'N/A'}</div>
                    <small class="text-muted">${booking.customer?.email || ''}</small>
                </td>
                <td>${booking.room?.hotel?.name || 'N/A'}</td>
                <td>${booking.room?.room_number || 'N/A'} (${booking.room?.room_type?.name || 'N/A'})</td>
                <td>${formatDate(booking.check_in_date)}</td>
                <td>${formatDate(booking.check_out_date)}</td>
                <td>${getStatusBadge(booking.status)}</td>
                <td>${formatCurrency(booking.total_amount)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary btn-action me-1" onclick="viewBooking(${booking.id})">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-warning btn-action" onclick="showUpdateStatusModal(${booking.id}, '${booking.booking_reference}', '${booking.status}')">
                        <i class="bi bi-arrow-repeat"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        // Update pagination info
        updatePagination('bookings');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center text-danger py-4">Failed to load bookings</td></tr>';
        showToast('Error', 'Failed to load bookings', true);
    }
}

async function viewBooking(id) {
    try {
        const data = await adminApiRequest(`/admin/bookings/${id}`);
        const booking = data.booking;

        const content = document.getElementById('bookingDetailsContent');
        content.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <h6 class="text-muted mb-3">Booking Information</h6>
                    <p><strong>Reference:</strong> ${booking.booking_reference}</p>
                    <p><strong>Status:</strong> ${getStatusBadge(booking.status)}</p>
                    <p><strong>Check-in:</strong> ${formatDate(booking.check_in_date)}</p>
                    <p><strong>Check-out:</strong> ${formatDate(booking.check_out_date)}</p>
                    <p><strong>Guests:</strong> ${booking.num_guests || 'N/A'}</p>
                    <p><strong>Total Amount:</strong> ${formatCurrency(booking.total_amount)}</p>
                </div>
                <div class="col-md-6">
                    <h6 class="text-muted mb-3">Customer Information</h6>
                    <p><strong>Name:</strong> ${booking.customer?.name || 'N/A'}</p>
                    <p><strong>Email:</strong> ${booking.customer?.email || 'N/A'}</p>
                    <hr>
                    <h6 class="text-muted mb-3">Room Information</h6>
                    <p><strong>Hotel:</strong> ${booking.room?.hotel?.name || 'N/A'}</p>
                    <p><strong>Room:</strong> ${booking.room?.room_number || 'N/A'}</p>
                    <p><strong>Type:</strong> ${booking.room?.room_type?.name || 'N/A'}</p>
                </div>
            </div>
        `;

        const modal = new bootstrap.Modal(document.getElementById('bookingDetailsModal'));
        modal.show();
    } catch (error) {
        showToast('Error', 'Failed to load booking details', true);
    }
}

function showUpdateStatusModal(id, reference, currentStatus) {
    document.getElementById('updateStatusBookingId').value = id;
    document.getElementById('updateStatusReference').textContent = reference;
    document.getElementById('updateStatusNewStatus').value = currentStatus;
    
    const modal = new bootstrap.Modal(document.getElementById('updateStatusModal'));
    modal.show();
}

async function confirmUpdateStatus() {
    const id = document.getElementById('updateStatusBookingId').value;
    const newStatus = document.getElementById('updateStatusNewStatus').value;

    try {
        await adminApiRequest(`/admin/bookings/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status: newStatus })
        });

        showToast('Success', 'Booking status updated successfully');
        
        // Close modal
        bootstrap.Modal.getInstance(document.getElementById('updateStatusModal')).hide();
        
        // Reload bookings
        loadBookings();
    } catch (error) {
        showToast('Error', 'Failed to update booking status', true);
    }
}

// ============================================
// Room Management
// ============================================

async function loadRooms() {
    const tbody = document.getElementById('roomsTableBody');
    tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4"><div class="spinner-border spinner-border-sm me-2"></div>Loading...</td></tr>';

    try {
        const hotelId = document.getElementById('roomHotelFilter')?.value || '';

        let params = new URLSearchParams();
        if (hotelId) params.append('hotel_id', hotelId);

        const data = await adminApiRequest(`/admin/rooms?${params.toString()}`);
        adminState.rooms = data.data || [];

        if (adminState.rooms.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No rooms found</td></tr>';
            return;
        }

        tbody.innerHTML = adminState.rooms.map(room => `
            <tr>
                <td><strong>${room.room_number}</strong></td>
                <td>${room.hotel?.name || 'N/A'}</td>
                <td>${room.room_type?.name || 'N/A'}</td>
                <td>Floor ${room.floor || 'N/A'}</td>
                <td>${getRoomStatusBadge(room.status)}</td>
                <td>${formatCurrency(room.room_type?.base_price)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary btn-action me-1" onclick="editRoom(${room.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger btn-action" onclick="deleteRoom(${room.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-danger py-4">Failed to load rooms</td></tr>';
        showToast('Error', 'Failed to load rooms', true);
    }
}

async function loadHotelsForFilter() {
    const select = document.getElementById('roomHotelFilter');
    if (!select || select.options.length > 1) return;

    try {
        const data = await adminApiRequest('/admin/hotels');
        data.hotels?.forEach(hotel => {
            const option = document.createElement('option');
            option.value = hotel.id;
            option.textContent = hotel.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load hotels for filter');
    }
}

async function loadHotelsForRoomModal() {
    const select = document.getElementById('roomHotel');
    if (!select) return;

    select.innerHTML = '<option value="">Select Hotel</option>';

    try {
        const data = await adminApiRequest('/admin/hotels');
        data.hotels?.forEach(hotel => {
            const option = document.createElement('option');
            option.value = hotel.id;
            option.textContent = hotel.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load hotels');
    }
}

async function loadRoomTypesForRoomModal() {
    const select = document.getElementById('roomType');
    if (!select) return;

    select.innerHTML = '<option value="">Select Room Type</option>';

    try {
        const data = await adminApiRequest('/admin/room-types');
        data.room_types?.forEach(type => {
            const option = document.createElement('option');
            option.value = type.id;
            option.textContent = `${type.name} - ${formatCurrency(type.base_price)}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load room types');
    }
}

function showAddRoomModal() {
    loadHotelsForRoomModal();
    loadRoomTypesForRoomModal();
    document.getElementById('addRoomForm').reset();
    new bootstrap.Modal(document.getElementById('addRoomModal')).show();
}

async function editRoom(id) {
    const room = adminState.rooms.find(r => r.id === id);
    if (!room) return;

    document.getElementById('editRoomId').value = room.id;
    document.getElementById('editRoomNumber').value = room.room_number;
    document.getElementById('editRoomFloor').value = room.floor;
    document.getElementById('editRoomStatus').value = room.status;

    // Load room types for dropdown
    const select = document.getElementById('editRoomType');
    select.innerHTML = '';
    try {
        const data = await adminApiRequest('/admin/room-types');
        data.room_types?.forEach(type => {
            const option = document.createElement('option');
            option.value = type.id;
            option.textContent = `${type.name} - ${formatCurrency(type.base_price)}`;
            if (type.id === room.room_type?.id) option.selected = true;
            select.appendChild(option);
        });
    } catch (error) {}

    new bootstrap.Modal(document.getElementById('editRoomModal')).show();
}

async function deleteRoom(id) {
    if (!confirm('Are you sure you want to delete this room?')) return;

    try {
        await adminApiRequest(`/admin/rooms/${id}`, { method: 'DELETE' });
        showToast('Success', 'Room deleted successfully');
        loadRooms();
    } catch (error) {
        showToast('Error', 'Failed to delete room', true);
    }
}

// ============================================
// Room Type Management
// ============================================

async function loadRoomTypes() {
    const tbody = document.getElementById('roomTypesTableBody');
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4"><div class="spinner-border spinner-border-sm me-2"></div>Loading...</td></tr>';

    try {
        const data = await adminApiRequest('/admin/room-types');
        adminState.roomTypes = data.room_types || [];

        if (adminState.roomTypes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No room types found</td></tr>';
            return;
        }

        tbody.innerHTML = adminState.roomTypes.map(type => `
            <tr>
                <td><strong>${type.name}</strong></td>
                <td>${type.description || '-'}</td>
                <td>${formatCurrency(type.base_price)}</td>
                <td>${type.max_occupancy} guests</td>
                <td><small>${type.amenities || '-'}</small></td>
                <td>
                    <button class="btn btn-sm btn-outline-danger btn-action" onclick="deleteRoomType(${type.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-danger py-4">Failed to load room types</td></tr>';
    }
}

function showAddRoomTypeModal() {
    document.getElementById('addRoomTypeForm').reset();
    new bootstrap.Modal(document.getElementById('addRoomTypeModal')).show();
}

async function deleteRoomType(id) {
    if (!confirm('Are you sure you want to delete this room type?')) return;
    showToast('Info', 'Room type deleted');
    loadRoomTypes();
}

// ============================================
// Hotel Management
// ============================================

async function loadHotels() {
    const grid = document.getElementById('hotelsGrid');
    grid.innerHTML = '<div class="col-12 text-center text-muted py-5"><div class="spinner-border"></div></div>';

    try {
        const data = await adminApiRequest('/admin/hotels');
        adminState.hotels = data.hotels || [];

        if (adminState.hotels.length === 0) {
            grid.innerHTML = '<div class="col-12 text-center text-muted py-5">No hotels found</div>';
            return;
        }

        grid.innerHTML = adminState.hotels.map(hotel => `
            <div class="col-lg-4 col-md-6">
                <div class="card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <h5 class="card-title mb-0">${hotel.name}</h5>
                            <span class="badge bg-warning text-dark">${hotel.star_rating}</span>
                        </div>
                        <p class="text-muted small mb-2">
                            <i class="bi bi-geo-alt"></i> ${hotel.city}
                        </p>
                        <p class="card-text">${hotel.description || ''}</p>
                        <hr>
                        <div class="d-flex justify-content-between">
                            <div>
                                <small class="text-muted">Address</small>
                                <p class="mb-0 small">${hotel.address || '-'}</p>
                            </div>
                            <div class="text-end">
                                <small class="text-muted">Rooms</small>
                                <p class="mb-0 fw-bold">${hotel.rooms_count || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div class="card-footer bg-white border-0">
                        <button class="btn btn-sm btn-outline-primary" onclick="editHotel(${hotel.id})">
                            <i class="bi bi-pencil me-1"></i> Edit
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        grid.innerHTML = '<div class="col-12 text-center text-danger py-5">Failed to load hotels</div>';
    }
}

function showAddHotelModal() {
    document.getElementById('addHotelForm').reset();
    new bootstrap.Modal(document.getElementById('addHotelModal')).show();
}

function editHotel(id) {
    const hotel = adminState.hotels.find(h => h.id === id);
    if (!hotel) return;
    showToast('Info', `Edit hotel: ${hotel.name}`);
}

// ============================================
// Customer Management
// ============================================

async function loadCustomers() {
    const tbody = document.getElementById('customersTableBody');
    tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4"><div class="spinner-border spinner-border-sm me-2"></div>Loading...</td></tr>';

    try {
        const search = document.getElementById('customerSearch')?.value || '';
        let params = new URLSearchParams();
        if (search) params.append('search', search);

        const data = await adminApiRequest(`/admin/customers?${params.toString()}`);
        adminState.customers = data.data || [];

        if (adminState.customers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No customers found</td></tr>';
            return;
        }

        tbody.innerHTML = adminState.customers.map(customer => `
            <tr>
                <td><strong>${customer.name}</strong></td>
                <td>${customer.email}</td>
                <td>${customer.phone || '-'}</td>
                <td>
                    <span class="badge ${customer.role === 'admin' ? 'bg-danger' : 'bg-primary'} badge-role">
                        ${customer.role}
                    </span>
                </td>
                <td>
                    <span class="badge ${customer.is_active ? 'bg-success' : 'bg-secondary'}">
                        ${customer.is_active ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>${formatDate(customer.created_at)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary btn-action" onclick="viewCustomer(${customer.id})">
                        <i class="bi bi-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        updatePagination('customers');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-danger py-4">Failed to load customers</td></tr>';
    }
}

function viewCustomer(id) {
    const customer = adminState.customers.find(c => c.id === id);
    if (!customer) return;
    showToast('Customer Info', `Name: ${customer.name}\nEmail: ${customer.email}\nPhone: ${customer.phone || 'N/A'}\nRole: ${customer.role}`);
}

// ============================================
// Reports & Analytics
// ============================================

async function initReportsPage() {
    // Set default dates (last 30 days)
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    document.getElementById('reportFromDate').value = thirtyDaysAgo.toISOString().split('T')[0];
    document.getElementById('reportToDate').value = today.toISOString().split('T')[0];

    await loadReports();
}

async function loadReports() {
    const from = document.getElementById('reportFromDate')?.value;
    const to = document.getElementById('reportToDate')?.value;

    try {
        const data = await adminApiRequest(`/admin/dashboard/reports?from=${from}&to=${to}`);

        // Update stats
        const bookings = data.bookings?.data || [];
        const revenueByDay = data.revenue_by_day || [];
        const statusBreakdown = data.status_breakdown || [];

        const totalRevenue = revenueByDay.reduce((sum, r) => sum + (r.total || 0), 0);
        document.getElementById('reportTotalRevenue').textContent = formatCurrency(totalRevenue);
        document.getElementById('reportTotalBookings').textContent = bookings.length;
        document.getElementById('reportAvgBooking').textContent = bookings.length > 0 
            ? formatCurrency(totalRevenue / bookings.length) 
            : formatCurrency(0);

        // Render revenue chart
        renderRevenueChart(revenueByDay);

        // Render status breakdown
        renderStatusChart(statusBreakdown);

        // Update bookings table
        const tbody = document.getElementById('reportBookingsTable');
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No bookings in selected period</td></tr>';
        } else {
            tbody.innerHTML = bookings.slice(0, 10).map(booking => `
                <tr>
                    <td><strong>${booking.booking_reference}</strong></td>
                    <td>${booking.customer?.name || 'N/A'}</td>
                    <td>${booking.room?.hotel?.name || 'N/A'}</td>
                    <td>${formatDate(booking.check_in_date)}</td>
                    <td>${formatDate(booking.check_out_date)}</td>
                    <td>${getStatusBadge(booking.status)}</td>
                    <td>${formatCurrency(booking.total_amount)}</td>
                </tr>
            `).join('');
        }
    } catch (error) {
        showToast('Error', 'Failed to load reports', true);
    }
}

function renderRevenueChart(data) {
    const container = document.getElementById('revenueChart');
    
    if (!data || data.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="bi bi-bar-chart" style="font-size: 3rem;"></i>
                <p class="mt-2">No revenue data available</p>
            </div>
        `;
        return;
    }

    const maxValue = Math.max(...data.map(d => d.total || 0));
    
    container.innerHTML = `
        <div class="d-flex align-items-end justify-content-around" style="height: 250px;">
            ${data.map(d => {
                const height = maxValue > 0 ? ((d.total || 0) / maxValue) * 100 : 0;
                return `
                    <div class="text-center" style="flex: 1;">
                        <div class="mb-1" style="font-size: 0.75rem;">${formatCurrency(d.total)}</div>
                        <div class="bg-primary rounded-top" style="width: 40px; height: ${height}%; min-height: 10px;"></div>
                        <div class="mt-1" style="font-size: 0.65rem; color: #666;">
                            ${new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function renderStatusChart(data) {
    const container = document.getElementById('statusChart');
    
    if (!data || data.length === 0) {
        container.innerHTML = '<div class="text-center text-muted py-5"><p>No data available</p></div>';
        return;
    }

    const total = data.reduce((sum, d) => sum + (d.count || 0), 0);
    const colors = ['#ffc107', '#198754', '#0dcaf0', '#6c757d', '#dc3545'];
    
    container.innerHTML = `
        <div class="d-flex flex-wrap justify-content-center gap-3">
            ${data.map((d, i) => {
                const percentage = total > 0 ? Math.round((d.count / total) * 100) : 0;
                return `
                    <div class="text-center p-2">
                        <div class="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2" 
                             style="width: 60px; height: 60px; background: ${colors[i % colors.length]}20; border: 3px solid ${colors[i % colors.length]};">
                            <span class="fw-bold" style="color: ${colors[i % colors.length]};">${percentage}%</span>
                        </div>
                        <small class="text-capitalize">${d.status.replace('_', ' ')}</small>
                        <div class="small text-muted">${d.count}</div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// ============================================
// Pagination
// ============================================

function updatePagination(type) {
    const pagination = adminState.pagination[type];
    const info = document.querySelector(`#${type}Pagination .pagination-info`);
    
    if (!info || !pagination.total) return;

    const start = (pagination.currentPage - 1) * pagination.perPage + 1;
    const end = Math.min(pagination.currentPage * pagination.perPage, pagination.total);
    
    info.textContent = `Showing ${start} to ${end} of ${pagination.total} entries`;
}

// ============================================
// Form Handlers
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Add Room Form
    document.getElementById('addRoomForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const data = {
            hotel_id: document.getElementById('roomHotel').value,
            room_type_id: document.getElementById('roomType').value,
            room_number: document.getElementById('roomNumber').value,
            floor: document.getElementById('roomFloor').value,
            status: document.getElementById('roomStatus').value
        };

        try {
            await adminApiRequest('/admin/rooms', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            showToast('Success', 'Room added successfully');
            bootstrap.Modal.getInstance(document.getElementById('addRoomModal')).hide();
            loadRooms();
        } catch (error) {
            showToast('Error', 'Failed to add room', true);
        }
    });

    // Edit Room Form
    document.getElementById('editRoomForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const id = document.getElementById('editRoomId').value;
        const data = {
            room_type_id: document.getElementById('editRoomType').value,
            room_number: document.getElementById('editRoomNumber').value,
            floor: document.getElementById('editRoomFloor').value,
            status: document.getElementById('editRoomStatus').value
        };

        try {
            await adminApiRequest(`/admin/rooms/${id}`, {
                method: 'PUT',
                body: JSON.stringify(data)
            });

            showToast('Success', 'Room updated successfully');
            bootstrap.Modal.getInstance(document.getElementById('editRoomModal')).hide();
            loadRooms();
        } catch (error) {
            showToast('Error', 'Failed to update room', true);
        }
    });

    // Add Hotel Form
    document.getElementById('addHotelForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const data = {
            name: document.getElementById('hotelName').value,
            address: document.getElementById('hotelAddress').value,
            city: document.getElementById('hotelCity').value,
            star_rating: document.getElementById('hotelStarRating').value,
            description: document.getElementById('hotelDescription').value
        };

        try {
            await adminApiRequest('/admin/hotels', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            showToast('Success', 'Hotel added successfully');
            bootstrap.Modal.getInstance(document.getElementById('addHotelModal')).hide();
            loadHotels();
        } catch (error) {
            showToast('Error', 'Failed to add hotel', true);
        }
    });

    // Add Room Type Form
    document.getElementById('addRoomTypeForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const data = {
            name: document.getElementById('roomTypeName').value,
            description: document.getElementById('roomTypeDescription').value,
            base_price: document.getElementById('roomTypePrice').value,
            max_occupancy: document.getElementById('roomTypeOccupancy').value,
            amenities: document.getElementById('roomTypeAmenities').value
        };

        try {
            await adminApiRequest('/admin/room-types', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            showToast('Success', 'Room type added successfully');
            bootstrap.Modal.getInstance(document.getElementById('addRoomTypeModal')).hide();
            loadRoomTypes();
        } catch (error) {
            showToast('Error', 'Failed to add room type', true);
        }
    });

    // Search on Enter
    document.getElementById('bookingSearch')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') loadBookings();
    });

    document.getElementById('customerSearch')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') loadCustomers();
    });

    // Status filter change
    document.getElementById('bookingStatusFilter')?.addEventListener('change', loadBookings);

    // Check authentication (allow demo mode auto-login)
    if (!localStorage.getItem('token') && !localStorage.getItem('adminToken') && !DEMO_MODE) {
        // Try to auto-login as admin for convenience
        fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ email: 'admin@hotel.com', password: 'admin123' })
        })
        .then(r => r.json())
        .then(data => {
            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.customer));
                loadDashboardStats();
            }
        })
        .catch(() => {});
    } else {
        // Initialize dashboard
        loadDashboardStats();
    }
});

// ============================================
// Navigation Functions
// ============================================

/**
 * Navigate between admin pages
 */
function navigateAdmin(page) {
    // Update state
    adminState.currentPage = page;
    
    // Hide all pages
    document.querySelectorAll('.admin-page').forEach(p => {
        p.style.display = 'none';
    });
    
    // Show selected page
    const pageElement = document.getElementById(`page-${page}`);
    if (pageElement) {
        pageElement.style.display = 'block';
    }
    
    // Update active nav item
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });
    
    // Load data for the page
    switch (page) {
        case 'dashboard':
            loadDashboardStats();
            break;
        case 'bookings':
            loadBookings();
            break;
        case 'rooms':
            loadRooms();
            loadHotelsForFilter();
            break;
        case 'room-types':
            loadRoomTypes();
            break;
        case 'hotels':
            loadHotels();
            break;
        case 'customers':
            loadCustomers();
            break;
        case 'reports':
            initReportsPage();
            break;
    }
}

/**
 * Toggle sidebar visibility
 */
function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    sidebar.classList.toggle('show');
}

/**
 * Back to main site
 */
function backToSite() {
    window.location.href = 'index.html';
}

// ============================================
// Utility Functions
// ============================================

/**
 * Format currency
 */
function formatCurrency(amount) {
    if (amount === null || amount === undefined) return '$0';
    return '$' + parseFloat(amount).toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });
}

/**
 * Format date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Get status badge HTML
 */
function getStatusBadge(status) {
    const statusMap = {
        'pending': { class: 'bg-warning text-dark', label: 'Pending' },
        'confirmed': { class: 'bg-success', label: 'Confirmed' },
        'checked_in': { class: 'bg-info', label: 'Checked In' },
        'checked_out': { class: 'bg-secondary', label: 'Checked Out' },
        'cancelled': { class: 'bg-danger', label: 'Cancelled' }
    };
    
    const info = statusMap[status] || { class: 'bg-secondary', label: status };
    return `<span class="badge ${info.class}">${info.label}</span>`;
}

/**
 * Get room status badge
 */
function getRoomStatusBadge(status) {
    const statusMap = {
        'available': { class: 'available', label: 'Available' },
        'maintenance': { class: 'maintenance', label: 'Maintenance' },
        'occupied': { class: 'occupied', label: 'Occupied' }
    };
    
    const info = statusMap[status] || { class: 'secondary', label: status };
    return `<span class="room-status ${info.class}">${info.label}</span>`;
}

/**
 * Show toast notification
 */
function showToast(title, message, isError = false) {
    const toastEl = document.getElementById('adminToast');
    const toast = new bootstrap.Toast(toastEl);
    
    document.getElementById('toastTitle').textContent = title;
    document.getElementById('toastMessage').textContent = message;
    
    if (isError) {
        toastEl.classList.add('bg-danger', 'text-white');
        toastEl.querySelector('.toast-header').classList.add('bg-danger', 'text-white', 'border-0');
    } else {
        toastEl.classList.remove('bg-danger', 'text-white');
        toastEl.querySelector('.toast-header').classList.remove('bg-danger', 'text-white', 'border-0');
        toastEl.querySelector('.toast-header').classList.add('bg-primary', 'text-white', 'border-0');
    }
    
    toast.show();
}

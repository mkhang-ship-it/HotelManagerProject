/**
 * Hotel Booking System - Prototype Application
 * BC00720 - Nguyen Minh Khang
 * Unit 7: SDLC Assignment Part 2
 * 
 * Module 1: Authentication (Login/Register)
 * Module 2: Room Booking
 */

// ============================================
// Configuration
// ============================================
// Use a mock API for demo purposes since Sanctum requires PHP 8.3+
// In production, this would point to your actual API
const API_BASE_URL = '/api';

// Demo mode flag - set to false to use real backend APIs
const DEMO_MODE = false;

// ============================================
// Mock Data for Demo Mode
// Uses shared data from shared-data.js
// ============================================
const mockData = {
    hotels: typeof SHARED_HOTELS !== 'undefined' ? SHARED_HOTELS : [],
    roomTypes: typeof SHARED_ROOM_TYPES !== 'undefined' ? SHARED_ROOM_TYPES : [],
    rooms: typeof SHARED_ROOMS !== 'undefined' ? [...SHARED_ROOMS] : [],
    bookings: typeof SHARED_BOOKINGS !== 'undefined' ? [...SHARED_BOOKINGS] : []
};

// Demo customers for login
const demoCustomers = [
    {
        id: 1,
        name: 'Admin Manager',
        email: 'admin@hotel.com',
        phone: '0912345678',
        role: 'admin',
        is_active: true
    },
    {
        id: 99,
        name: 'Demo User',
        email: 'demo@hotel.com',
        phone: '0123456789',
        role: 'customer',
        is_active: true
    }
];

// ============================================
// State Management
// ============================================
const state = {
    user: null,
    token: localStorage.getItem('token'),
    hotels: [],
    rooms: [],
    currentRoom: null,
    bookings: []
};

// ============================================
// Utility Functions
// ============================================

/**
 * Make API request with authentication (or mock in demo mode)
 */
async function apiRequest(endpoint, options = {}) {
    if (DEMO_MODE) {
        return mockApiRequest(endpoint, options);
    }
    
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers
    };

    if (state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || (data.errors ? JSON.stringify(data.errors) : 'Request failed'));
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/**
 * Mock API for demo purposes
 */
async function mockApiRequest(endpoint, options = {}) {
    const method = options.method || 'GET';
    let body = options.body ? JSON.parse(options.body) : null;
    
    // Extract query parameters from URL
    const urlParts = endpoint.split('?');
    const queryParams = urlParts.length > 1 ? 
        Object.fromEntries(new URLSearchParams(urlParts[1])) : {};
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    switch (urlParts[0]) {
        case '/hotels':
            return { hotels: mockData.hotels };
            
        case '/register':
            if (body) {
                const newUser = {
                    id: Date.now(),
                    name: body.name,
                    email: body.email,
                    phone: body.phone,
                    role: 'customer',
                    is_active: true
                };
                const token = 'demo_token_' + Date.now();
                state.user = newUser;
                state.token = token;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(newUser));
                return { message: 'Registration successful', customer: newUser, token };
            }
            break;
            
        case '/login':
            if (body) {
                // Find user from demo customers
                const user = demoCustomers.find(u => u.email === body.email);
                
                // Accept both 'demo123' and 'admin123' passwords
                if (user && (body.password === 'demo123' || body.password === 'admin123')) {
                    const token = 'demo_token_' + (user.role === 'admin' ? 'admin' : 'customer') + '_' + user.id;
                    state.user = user;
                    state.token = token;
                    localStorage.setItem('token', token);
                    localStorage.setItem('user', JSON.stringify(user));
                    return { message: 'Login successful', customer: user, token };
                } else {
                    throw new Error('Invalid credentials');
                }
            }
            break;
            
        case '/me':
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                return { customer: JSON.parse(storedUser) };
            }
            throw new Error('Not authenticated');
            
        case '/logout':
            state.user = null;
            state.token = null;
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            return { message: 'Logged out successfully' };
            
        case '/rooms/search':
            let rooms = [...mockData.rooms];
            // Filter by hotel
            if (queryParams.hotel_id) {
                rooms = rooms.filter(r => r.hotel_id === parseInt(queryParams.hotel_id));
            }
            // Filter by guests
            if (queryParams.guests) {
                rooms = rooms.filter(r => r.room_type.max_occupancy >= parseInt(queryParams.guests));
            }
            return { 
                rooms: rooms, 
                room_types: mockData.roomTypes,
                search: {
                    check_in: queryParams.check_in,
                    check_out: queryParams.check_out,
                    nights: queryParams.check_in && queryParams.check_out ? 
                        Math.ceil((new Date(queryParams.check_out) - new Date(queryParams.check_in)) / (1000 * 60 * 60 * 24)) : 1
                }
            };
            
        case '/bookings':
            if (method === 'POST') {
                if (!state.user) throw new Error('Please login first');
                const room = mockData.rooms.find(r => r.id === body.room_id);
                if (!room) throw new Error('Room not found');
                
                const checkIn = new Date(body.check_in_date);
                const checkOut = new Date(body.check_out_date);
                const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
                
                const booking = {
                    id: Date.now(),
                    booking_reference: 'HBK' + Date.now().toString(36).toUpperCase(),
                    customer_id: state.user.id,
                    room_id: body.room_id,
                    room: room,
                    check_in_date: body.check_in_date,
                    check_out_date: body.check_out_date,
                    num_guests: body.num_guests || 1,
                    total_amount: nights * room.room_type.base_price,
                    status: 'pending',
                    payment_method: body.payment_method,
                    special_requests: body.special_requests || ''
                };
                mockData.bookings.push(booking);
                return { message: 'Booking created successfully', booking };
            } else {
                if (!state.user) throw new Error('Please login first');
                return { 
                    data: mockData.bookings.filter(b => b.customer_id === state.user.id),
                    total: mockData.bookings.filter(b => b.customer_id === state.user.id).length
                };
            }

        case '/bookings/view':
            // Handle single booking view
            const bookingRef = queryParams.reference;
            if (!bookingRef) throw new Error('Booking reference is required');
            if (method === 'GET') {
                const booking = mockData.bookings.find(b => b.booking_reference === bookingRef);
                if (!booking) throw new Error('Booking not found');
                if (state.user && booking.customer_id !== state.user.id) throw new Error('Unauthorized');
                return { booking };
            }
            break;

        case '/bookings/cancel':
            // Handle cancel
            const cancelRef = queryParams.reference;
            if (!cancelRef) throw new Error('Booking reference is required');
            if (method === 'POST') {
                const booking = mockData.bookings.find(b => b.booking_reference === cancelRef);
                if (!booking) throw new Error('Booking not found');
                if (state.user && booking.customer_id !== state.user.id) throw new Error('Unauthorized');
                if (booking.status !== 'pending') throw new Error('Only pending bookings can be cancelled');
                booking.status = 'cancelled';
                return { message: 'Booking cancelled', booking };
            }
            break;

        case '/payments/process':
            const payRef = queryParams.reference;
            if (!payRef) throw new Error('Booking reference is required');
            if (method === 'POST') {
                const payBooking = mockData.bookings.find(b => b.booking_reference === payRef);
                if (!payBooking) throw new Error('Booking not found');
                if (payBooking.status !== 'pending') throw new Error('Booking is not pending payment');
                payBooking.status = 'confirmed';
                return { 
                    message: 'Payment successful', 
                    payment: {
                        id: Date.now(),
                        amount: payBooking.total_amount,
                        status: 'completed',
                        transaction_id: 'TXN' + Date.now().toString(36).toUpperCase()
                    },
                    booking: payBooking
                };
            }
            break;

        case '/payments/status':
            const statusRef = queryParams.reference;
            if (!statusRef) throw new Error('Booking reference is required');
            if (method === 'GET') {
                const statusBooking = mockData.bookings.find(b => b.booking_reference === statusRef);
                if (!statusBooking) throw new Error('Booking not found');
                return {
                    booking_status: statusBooking.status,
                    payment_status: statusBooking.status === 'confirmed' ? 'completed' : 'pending'
                };
            }
            break;
    }
    
    // Return empty object instead of throwing error for unimplemented endpoints in demo mode
    console.warn('Demo mode: Unknown endpoint - ' + endpoint);
    return { success: true, message: 'Demo mode - endpoint processed' };
}

/**
 * Calculate total amount for booking
 */
function calculateTotal(body) {
    const room = mockData.rooms.find(r => r.id === body.room_id);
    if (!room) return 0;
    const checkIn = new Date(body.check_in_date);
    const checkOut = new Date(body.check_out_date);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    return nights * room.room_type.base_price;
}

/**
 * Show toast notification
 */
function showToast(title, message, isError = false) {
    const toastEl = document.getElementById('toast');
    const toastTitle = document.getElementById('toastTitle');
    const toastMessage = document.getElementById('toastMessage');

    toastTitle.textContent = title;
    toastMessage.textContent = message;
    
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

/**
 * Navigate to page
 */
function navigateTo(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    
    // Show target page
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) {
        targetPage.style.display = 'block';
    }

    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });

    // Scroll to top
    window.scrollTo(0, 0);

    // Page-specific initialization
    switch (page) {
        case 'home':
            loadFeaturedHotels();
            break;
        case 'rooms':
            initRoomsPage();
            break;
        case 'bookings':
            loadUserBookings();
            break;
    }
}

/**
 * Format date for display
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

/**
 * Format currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

/**
 * Get status badge class
 */
function getStatusBadgeClass(status) {
    const classes = {
        'pending': 'status-pending',
        'confirmed': 'status-confirmed',
        'checked_in': 'status-checked_in',
        'checked_out': 'status-checked_out',
        'cancelled': 'status-cancelled'
    };
    return classes[status] || 'status-pending';
}

// ============================================
// Authentication Module
// ============================================

/**
 * Initialize authentication state
 */
function initAuth() {
    if (state.token) {
        validateToken();
    }
}

/**
 * Validate stored token
 */
async function validateToken() {
    if (DEMO_MODE) {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            state.user = JSON.parse(storedUser);
            updateAuthUI();
        } else {
            logout();
        }
        return;
    }
    
    try {
        const data = await apiRequest('/me');
        state.user = data.customer;
        updateAuthUI();
    } catch (error) {
        logout();
    }
}

/**
 * Update UI based on authentication state
 */
function updateAuthUI() {
    const authNavItem = document.getElementById('authNavItem');
    const userSection = document.getElementById('userSection');
    const userName = document.getElementById('userName');
    const adminNavItem = document.getElementById('adminNavItem');

    if (state.user) {
        authNavItem.style.display = 'none';
        userSection.style.display = 'block';
        userName.textContent = state.user.name;

        // Show admin link for admin/manager roles
        if (state.user.role === 'admin' || state.user.role === 'manager') {
            adminNavItem.style.display = 'block';
        } else {
            adminNavItem.style.display = 'none';
        }
    } else {
        authNavItem.style.display = 'block';
        userSection.style.display = 'none';
        adminNavItem.style.display = 'none';
    }
}

/**
 * Handle login form submission
 */
async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const data = await apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        state.token = data.token;
        state.user = data.customer;
        localStorage.setItem('token', state.token);

        updateAuthUI();
        showToast('Login Successful', `Welcome back, ${data.customer.name}!`);
        navigateTo('home');
    } catch (error) {
        showToast('Login Failed', error.message, true);
    }
}

/**
 * Handle register form submission
 */
async function handleRegister(event) {
    event.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const password_confirmation = document.getElementById('registerPasswordConfirm').value;

    if (password !== password_confirmation) {
        showToast('Registration Failed', 'Passwords do not match', true);
        return;
    }

    try {
        const data = await apiRequest('/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, phone, password, password_confirmation })
        });

        state.token = data.token;
        state.user = data.customer;
        localStorage.setItem('token', state.token);

        updateAuthUI();
        showToast('Registration Successful', 'Your account has been created!');
        navigateTo('home');
    } catch (error) {
        showToast('Registration Failed', error.message, true);
    }
}

/**
 * Handle logout
 */
function logout() {
    // Clear state
    state.token = null;
    state.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // Update UI properly
    updateAuthUI();

    // Close any open dropdown menus
    const dropdowns = document.querySelectorAll('.dropdown-menu.show');
    dropdowns.forEach(dropdown => dropdown.classList.remove('show'));

    // Also close any navbar dropdowns that might be open
    document.querySelectorAll('.navbar .dropdown.show').forEach(dropdown => {
        dropdown.classList.remove('show');
    });

    // Call API to logout (non-blocking)
    apiRequest('/logout', { method: 'POST' }).catch(() => {});

    showToast('Logged Out', 'You have been logged out successfully');

    // Refresh the page to ensure clean state
    location.reload();
}

// ============================================
// Hotel Module
// ============================================

/**
 * Load and display featured hotels
 */
async function loadFeaturedHotels() {
    const container = document.getElementById('featuredHotels');
    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
        const data = await apiRequest('/hotels');
        state.hotels = data.hotels || [];

        if (state.hotels.length === 0) {
            container.innerHTML = `
                <div class="col-12 empty-state">
                    <i class="bi bi-building"></i>
                    <h4>No Hotels Available</h4>
                    <p>Please check back later.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = state.hotels.map(hotel => `
            <div class="col-md-4 hotel-card">
                <div class="card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title mb-0">${hotel.name}</h5>
                            <span class="badge bg-warning text-dark">${hotel.star_rating}</span>
                        </div>
                        <p class="text-muted small mb-2">
                            <i class="bi bi-geo-alt"></i> ${hotel.city}
                        </p>
                        <p class="card-text">${hotel.description || 'Experience world-class hospitality.'}</p>
                        <button class="btn btn-outline-primary btn-sm" onclick="selectHotel(${hotel.id})">
                            View Rooms <i class="bi bi-arrow-right"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = `
            <div class="col-12 empty-state">
                <i class="bi bi-exclamation-triangle"></i>
                <h4>Error Loading Hotels</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

/**
 * Select a hotel and navigate to rooms
 */
async function selectHotel(hotelId) {
    // Navigate to rooms page
    navigateTo('rooms');
    
    // Wait for page to load and set hotel filter
    setTimeout(async () => {
        const filterHotel = document.getElementById('filterHotel');
        if (filterHotel) {
            filterHotel.value = hotelId;
        }
        
        // Also update hotel dropdown if not loaded
        await loadHotelFilters();
        if (filterHotel) {
            filterHotel.value = hotelId;
        }
        
        // Trigger search
        await searchRooms();
    }, 100);
}

// ============================================
// Room Module
// ============================================

/**
 * Initialize rooms page
 */
async function initRoomsPage() {
    // Set default dates
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const checkInInput = document.getElementById('filterCheckIn');
    const checkOutInput = document.getElementById('filterCheckOut');

    if (checkInInput) {
        checkInInput.value = today.toISOString().split('T')[0];
        checkInInput.min = today.toISOString().split('T')[0];
    }
    
    if (checkOutInput) {
        checkOutInput.value = tomorrow.toISOString().split('T')[0];
        checkOutInput.min = tomorrow.toISOString().split('T')[0];
    }

    // Load hotels for filter dropdown FIRST
    await loadHotelFilters();
    
    // THEN load rooms (after hotels are loaded)
    await searchRooms();
}

/**
 * Load hotels into filter dropdown
 */
async function loadHotelFilters() {
    const filterHotel = document.getElementById('filterHotel');
    if (!filterHotel) return;

    try {
        // Always fetch hotels fresh for the dropdown
        const data = await apiRequest('/hotels');
        const hotels = data.hotels || [];

        // Build dropdown options
        filterHotel.innerHTML = '<option value="">All Hotels</option>' + 
            hotels.map(hotel => 
                `<option value="${hotel.id}">${hotel.name}</option>`
            ).join('');

        // Also update state for consistency
        state.hotels = hotels;
    } catch (error) {
        console.error('Error loading hotels:', error);
    }
}

/**
 * Search and display available rooms
 */
async function searchRooms() {
    const container = document.getElementById('roomsList');
    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
        const checkIn = document.getElementById('filterCheckIn')?.value;
        const checkOut = document.getElementById('filterCheckOut')?.value;
        const guests = document.getElementById('filterGuests')?.value || 1;
        const hotelId = document.getElementById('filterHotel')?.value;

        // Build query parameters
        const params = new URLSearchParams();
        if (checkIn) params.append('check_in', checkIn);
        if (checkOut) params.append('check_out', checkOut);
        if (guests) params.append('guests', guests);
        if (hotelId) params.append('hotel_id', hotelId);

        const data = await apiRequest(`/rooms/search?${params.toString()}`);
        state.rooms = data.rooms || [];

        displayRooms();
    } catch (error) {
        container.innerHTML = `
            <div class="col-12 empty-state">
                <i class="bi bi-exclamation-triangle"></i>
                <h4>Error Loading Rooms</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

/**
 * Display rooms in the container
 */
function displayRooms() {
    const container = document.getElementById('roomsList');

    if (state.rooms.length === 0) {
        container.innerHTML = `
            <div class="col-12 empty-state">
                <i class="bi bi-door-closed"></i>
                <h4>No Available Rooms</h4>
                <p>No rooms match your search criteria. Please try different dates or filters.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = state.rooms.map(room => {
        const amenities = room.room_type?.amenities ? 
            (typeof room.room_type.amenities === 'string' ? 
                JSON.parse(room.room_type.amenities) : room.room_type.amenities) : [];
        
        return `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card room-card h-100">
                    <div class="card-header">
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="room-number">Room ${room.room_number}</span>
                            <span class="badge room-type-badge bg-light text-dark">${room.room_type?.name || 'Standard'}</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="mb-3">
                            <span class="badge bg-info me-2">
                                <i class="bi bi-building"></i> ${room.hotel?.name || 'Hotel'}
                            </span>
                            <span class="badge bg-secondary">
                                <i class="bi bi-layers"></i> Floor ${room.floor}
                            </span>
                        </div>
                        <p class="card-text text-muted">${room.room_type?.description || 'Comfortable room with essential amenities.'}</p>
                        
                        <div class="room-amenities">
                            ${amenities.slice(0, 4).map(a => 
                                `<span class="amenity-tag"><i class="bi bi-check-circle"></i> ${a}</span>`
                            ).join('')}
                            ${amenities.length > 4 ? `<span class="amenity-tag">+${amenities.length - 4} more</span>` : ''}
                        </div>

                        <div class="d-flex justify-content-between align-items-center mt-3">
                            <div>
                                <span class="room-price">${formatCurrency(room.room_type?.base_price || 0)}</span>
                                <span class="price-per-night">/night</span>
                            </div>
                            <span class="text-muted small">
                                <i class="bi bi-people"></i> Max ${room.room_type?.max_occupancy || 2} guests
                            </span>
                        </div>
                    </div>
                    <div class="card-footer bg-white border-0">
                        <button class="btn btn-primary w-100" onclick="${state.user ? `selectRoom(${room.id})` : `promptLogin()`}">
                            <i class="bi bi-calendar-plus"></i> Book Now
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Prompt user to login
 */
function promptLogin() {
    showToast('Login Required', 'Please login to book a room', true);
    navigateTo('login');
}

/**
 * Select room for booking
 */
async function selectRoom(roomId) {
    const room = state.rooms.find(r => r.id === roomId);
    if (!room) {
        showToast('Error', 'Room not found', true);
        return;
    }

    state.currentRoom = room;
    
    // Set default dates
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    document.getElementById('bookingCheckIn').value = today.toISOString().split('T')[0];
    document.getElementById('bookingCheckOut').value = tomorrow.toISOString().split('T')[0];
    document.getElementById('bookingGuests').value = 1;

    // Display room details
    const detailsContainer = document.getElementById('bookingRoomDetails');
    detailsContainer.innerHTML = `
        <div class="col-md-4">
            <div class="card">
                <div class="card-body text-center">
                    <i class="bi bi-door-open" style="font-size: 4rem; color: var(--primary-color);"></i>
                    <h4 class="mt-2">Room ${room.room_number}</h4>
                    <p class="text-muted">${room.room_type?.name || 'Standard Room'}</p>
                </div>
            </div>
        </div>
        <div class="col-md-8">
            <h5>${room.hotel?.name || 'Hotel'}</h5>
            <p class="text-muted">
                <i class="bi bi-geo-alt"></i> ${room.hotel?.address || ''}, ${room.hotel?.city || ''}
            </p>
            <p class="text-success fw-bold">
                Price: ${formatCurrency(room.room_type?.base_price || 0)} / night
            </p>
        </div>
    `;

    // Update price calculation
    updatePriceCalculation();
    
    navigateTo('booking');
}

/**
 * Update price calculation
 */
function updatePriceCalculation() {
    if (!state.currentRoom) return;

    const checkIn = new Date(document.getElementById('bookingCheckIn').value);
    const checkOut = new Date(document.getElementById('bookingCheckOut').value);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const pricePerNight = state.currentRoom.room_type?.base_price || 0;
    const total = nights * pricePerNight;

    document.getElementById('pricePerNight').textContent = formatCurrency(pricePerNight);
    document.getElementById('numNights').textContent = nights;
    document.getElementById('totalAmount').textContent = formatCurrency(total);
}

// ============================================
// Booking Module
// ============================================

/**
 * Handle booking form submission
 */
async function handleBooking(event) {
    event.preventDefault();

    if (!state.token) {
        showToast('Login Required', 'Please login to complete booking', true);
        navigateTo('login');
        return;
    }

    const confirmBtn = document.getElementById('confirmBookingBtn');
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Processing...';

    try {
        const bookingData = {
            room_id: state.currentRoom.id,
            check_in_date: document.getElementById('bookingCheckIn').value,
            check_out_date: document.getElementById('bookingCheckOut').value,
            num_guests: parseInt(document.getElementById('bookingGuests').value),
            special_requests: document.getElementById('bookingRequests').value,
            payment_method: document.querySelector('input[name="paymentMethod"]:checked').value
        };

        const data = await apiRequest('/bookings', {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });

        // Show confirmation modal
        const modalBody = document.getElementById('bookingConfirmationDetails');
        modalBody.innerHTML = `
            <div class="text-center mb-4">
                <i class="bi bi-check-circle-fill text-success" style="font-size: 4rem;"></i>
                <h4 class="mt-3">Booking Created Successfully!</h4>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Booking Reference:</strong></p>
                    <p class="booking-reference">${data.booking.booking_reference}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Status:</strong></p>
                    <span class="status-badge ${getStatusBadgeClass(data.booking.status)}">
                        ${data.booking.status.toUpperCase()}
                    </span>
                </div>
            </div>
            <hr>
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Check-in:</strong></p>
                    <p>${formatDate(data.booking.check_in_date)}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Check-out:</strong></p>
                    <p>${formatDate(data.booking.check_out_date)}</p>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Room:</strong></p>
                    <p>${state.currentRoom.room_number} - ${state.currentRoom.room_type?.name}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Total Amount:</strong></p>
                    <p class="text-success fw-bold">${formatCurrency(data.booking.total_amount)}</p>
                </div>
            </div>
            <div class="alert alert-info mt-3">
                <i class="bi bi-info-circle"></i>
                Please complete the payment within 24 hours to confirm your booking.
            </div>
        `;

        const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
        modal.show();

        // Reset button
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="bi bi-check-circle"></i> Confirm Booking';

    } catch (error) {
        showToast('Booking Failed', error.message, true);
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="bi bi-check-circle"></i> Confirm Booking';
    }
}

/**
 * Load user's bookings
 */
async function loadUserBookings() {
    if (!state.token) {
        navigateTo('login');
        return;
    }

    const container = document.getElementById('bookingsList');
    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

    try {
        const data = await apiRequest('/bookings');
        state.bookings = data.data || [];

        if (state.bookings.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="bi bi-calendar-x"></i>
                    <h4>No Bookings Yet</h4>
                    <p>You haven't made any bookings yet.</p>
                    <button class="btn btn-primary" onclick="navigateTo('rooms')">
                        Browse Rooms
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = state.bookings.map(booking => `
            <div class="card mb-3 booking-detail-card">
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-3">
                            <h5 class="booking-reference">${booking.booking_reference}</h5>
                            <span class="status-badge ${getStatusBadgeClass(booking.status)}">
                                ${booking.status.replace('_', ' ').toUpperCase()}
                            </span>
                        </div>
                        <div class="col-md-4">
                            <p class="mb-1"><strong>Hotel:</strong> ${booking.room?.hotel?.name || 'N/A'}</p>
                            <p class="mb-1"><strong>Room:</strong> ${booking.room?.room_number || 'N/A'} (${booking.room?.room_type?.name || 'Standard'})</p>
                            <p class="mb-1"><strong>Guests:</strong> ${booking.num_guests}</p>
                        </div>
                        <div class="col-md-3">
                            <p class="mb-1"><strong>Check-in:</strong><br>${formatDate(booking.check_in_date)}</p>
                            <p class="mb-1"><strong>Check-out:</strong><br>${formatDate(booking.check_out_date)}</p>
                        </div>
                        <div class="col-md-2 text-end">
                            <h5 class="text-success">${formatCurrency(booking.total_amount)}</h5>
                            ${booking.status === 'pending' ? `
                                <button class="btn btn-sm btn-success mt-2 w-100" onclick="showPaymentModal('${booking.booking_reference}')">
                                    <i class="bi bi-credit-card"></i> Pay Now
                                </button>
                                <button class="btn btn-sm btn-outline-danger mt-2 w-100" onclick="cancelBooking('${booking.booking_reference}')">
                                    Cancel
                                </button>
                            ` : ''}
                            ${booking.status === 'confirmed' || booking.status === 'checked_in' ? `
                                <button class="btn btn-sm btn-outline-primary mt-2 w-100" onclick="viewBookingDetails('${booking.booking_reference}')">
                                    <i class="bi bi-eye"></i> View
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-exclamation-triangle"></i>
                <h4>Error Loading Bookings</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

/**
 * Cancel a booking
 */
async function cancelBooking(reference) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }

    try {
        await apiRequest(`/bookings/${reference}/cancel`, { method: 'POST' });
        showToast('Booking Cancelled', 'Your booking has been cancelled successfully');
        loadUserBookings();
    } catch (error) {
        showToast('Cancellation Failed', error.message, true);
    }
}

/**
 * View booking details
 */
async function viewBookingDetails(reference) {
    try {
        const data = await apiRequest(`/bookings/${reference}`);
        const booking = data.booking;

        const modalBody = document.getElementById('bookingConfirmationDetails');
        modalBody.innerHTML = `
            <div class="text-center mb-4">
                <i class="bi bi-calendar-check" style="font-size: 4rem; color: var(--primary-color);"></i>
                <h4 class="mt-3">Booking Details</h4>
                <p class="text-muted">Reference: <strong>${booking.booking_reference}</strong></p>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <p><strong>Status:</strong></p>
                    <span class="status-badge ${getStatusBadgeClass(booking.status)}">
                        ${booking.status.replace('_', ' ').toUpperCase()}
                    </span>
                </div>
                <div class="col-md-6">
                    <p><strong>Total Amount:</strong></p>
                    <p class="text-success fw-bold">${formatCurrency(booking.total_amount)}</p>
                </div>
            </div>
            <hr>
            <div class="row mb-3">
                <div class="col-md-6">
                    <p><strong>Hotel:</strong></p>
                    <p>${booking.room?.hotel?.name || 'N/A'}</p>
                    <p class="text-muted small">${booking.room?.hotel?.address || ''}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Room:</strong></p>
                    <p>${booking.room?.room_number || 'N/A'} (${booking.room?.room_type?.name || 'Standard'})</p>
                </div>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <p><strong>Check-in:</strong></p>
                    <p>${formatDate(booking.check_in_date)}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Check-out:</strong></p>
                    <p>${formatDate(booking.check_out_date)}</p>
                </div>
            </div>
            ${booking.special_requests ? `
                <div class="mb-3">
                    <p><strong>Special Requests:</strong></p>
                    <p class="text-muted">${booking.special_requests}</p>
                </div>
            ` : ''}
        `;

        const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
        modal.show();
    } catch (error) {
        showToast('Error', 'Failed to load booking details', true);
    }
}

// ============================================
// Payment Processing Module
// ============================================

/**
 * Show payment modal for a booking
 */
async function showPaymentModal(reference) {
    try {
        const data = await apiRequest(`/bookings/${reference}`);
        const booking = data.booking;

        if (booking.status === 'confirmed') {
            showToast('Info', 'This booking is already confirmed');
            return;
        }

        const modalBody = document.getElementById('bookingConfirmationDetails');
        modalBody.innerHTML = `
            <div class="text-center mb-4">
                <i class="bi bi-credit-card" style="font-size: 4rem; color: var(--primary-color);"></i>
                <h4 class="mt-3">Complete Your Payment</h4>
                <p class="text-muted">Booking Reference: <strong>${booking.booking_reference}</strong></p>
            </div>
            <div class="row mb-4">
                <div class="col-md-6">
                    <p><strong>Room:</strong></p>
                    <p>${booking.room?.room_number || 'N/A'} - ${booking.room?.room_type?.name || 'Standard'}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Hotel:</strong></p>
                    <p>${booking.room?.hotel?.name || 'N/A'}</p>
                </div>
            </div>
            <div class="row mb-4">
                <div class="col-md-6">
                    <p><strong>Check-in:</strong></p>
                    <p>${formatDate(booking.check_in_date)}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Check-out:</strong></p>
                    <p>${formatDate(booking.check_out_date)}</p>
                </div>
            </div>
            <hr>
            <div class="text-center mb-4">
                <h3 class="text-success fw-bold">Total: ${formatCurrency(booking.total_amount)}</h3>
            </div>
            
            <form id="paymentForm">
                <h5 class="mb-3">Select Payment Method</h5>
                <div class="mb-3">
                    <div class="btn-group w-100" role="group">
                        <input type="radio" class="btn-check" name="paymentMethod" id="payCard" value="credit_card" checked>
                        <label class="btn btn-outline-primary" for="payCard">
                            <i class="bi bi-credit-card d-block mb-1"></i>
                            Credit Card
                        </label>
                        <input type="radio" class="btn-check" name="paymentMethod" id="payWallet" value="e_wallet">
                        <label class="btn btn-outline-primary" for="payWallet">
                            <i class="bi bi-wallet2 d-block mb-1"></i>
                            E-Wallet
                        </label>
                        <input type="radio" class="btn-check" name="paymentMethod" id="payBank" value="bank_transfer">
                        <label class="btn btn-outline-primary" for="payBank">
                            <i class="bi bi-bank d-block mb-1"></i>
                            Bank Transfer
                        </label>
                    </div>
                </div>
                
                <div class="alert alert-info mt-3">
                    <i class="bi bi-info-circle"></i>
                    Click "Pay Now" to process your payment securely.
                </div>
                
                <button type="submit" class="btn btn-success btn-lg w-100" id="processPaymentBtn">
                    <i class="bi bi-lock"></i> Pay Now - ${formatCurrency(booking.total_amount)}
                </button>
            </form>
        `;

        const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
        modal.show();

        // Setup payment form handler
        document.getElementById('paymentForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            await processPayment(reference);
        });

    } catch (error) {
        showToast('Error', 'Failed to load booking details', true);
    }
}

/**
 * Process payment for a booking
 */
async function processPayment(reference) {
    const btn = document.getElementById('processPaymentBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Processing Payment...';

    try {
        const data = await apiRequest(`/payments/${reference}/process`, {
            method: 'POST'
        });

        // Update modal content
        const modalBody = document.getElementById('bookingConfirmationDetails');
        modalBody.innerHTML = `
            <div class="text-center mb-4">
                <i class="bi bi-check-circle-fill text-success" style="font-size: 4rem;"></i>
                <h4 class="mt-3 text-success">Payment Successful!</h4>
                <p class="text-muted">Your booking has been confirmed</p>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <p><strong>Booking Reference:</strong></p>
                    <p class="booking-reference">${data.booking.booking_reference}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Payment Status:</strong></p>
                    <span class="badge bg-success">PAID</span>
                </div>
            </div>
            <hr>
            <div class="row mb-3">
                <div class="col-md-6">
                    <p><strong>Transaction ID:</strong></p>
                    <p class="text-muted">${data.payment?.transaction_id || 'N/A'}</p>
                </div>
                <div class="col-md-6">
                    <p><strong>Amount Paid:</strong></p>
                    <p class="text-success fw-bold">${formatCurrency(data.payment?.amount || data.booking.total_amount)}</p>
                </div>
            </div>
            <div class="alert alert-success mt-3">
                <i class="bi bi-envelope-check"></i>
                A confirmation email has been sent to your registered email address.
            </div>
        `;

        showToast('Payment Successful', 'Your booking has been confirmed!');

    } catch (error) {
        showToast('Payment Failed', error.message, true);
        btn.disabled = false;
        btn.innerHTML = '<i class="bi bi-lock"></i> Pay Now';
    }
}

/**
 * Check payment status
 */
async function checkPaymentStatus(reference) {
    try {
        const data = await apiRequest(`/payments/${reference}/status`);
        return data;
    } catch (error) {
        return null;
    }
}

// ============================================
// Event Listeners
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Initialize authentication
    initAuth();

    // Set up form handlers
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('bookingForm').addEventListener('submit', handleBooking);

    // Set up logout handler
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Set up navigation
    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navigateTo(this.dataset.page);
        });
    });

    // Set up dropdown navigation (My Bookings, Profile, etc.)
    document.querySelectorAll('.dropdown-item[data-page]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navigateTo(this.dataset.page);
        });
    });

    // Set up date change handlers for price calculation
    document.getElementById('bookingCheckIn')?.addEventListener('change', updatePriceCalculation);
    document.getElementById('bookingCheckOut')?.addEventListener('change', updatePriceCalculation);

    // Initialize home page
    loadFeaturedHotels();
});

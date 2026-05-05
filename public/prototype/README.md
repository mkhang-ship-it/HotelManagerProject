# Hotel Room Booking System - Prototype

## Project Overview

A full-stack Hotel Room Booking System built with Laravel (PHP) backend and vanilla JavaScript frontend. This prototype demonstrates core booking system functionalities including authentication, room search, booking management, and payment processing.

## Features

### Customer Features
- **User Authentication**: Registration and login with secure password hashing
- **Room Search**: Filter by date range, hotel, and guest capacity
- **Booking Management**: Create, view, and cancel bookings
- **Payment Processing**: Complete payments for pending bookings
- **Booking History**: View all past and current bookings

### Admin Features
- **Dashboard**: Real-time statistics and key metrics
- **Booking Management**: View, filter, and update booking statuses
- **Room Management**: CRUD operations for rooms
- **Room Type Management**: Configure room types and pricing
- **Hotel Management**: Manage hotel information
- **Customer Management**: View customer accounts
- **Reports & Analytics**: Revenue charts and booking statistics

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hotel.com | admin123 |
| Customer | demo@hotel.com | demo123 |

## Installation

### Prerequisites
- PHP 8.4+ (required)
- Composer
- MySQL/MariaDB
- Web server (Apache/Nginx) or Laravel Valet

### Setup Steps

1. **Clone the repository**
   ```bash
   cd c:\xampp\htdocs\Hotel
   ```

2. **Install dependencies**
   ```bash
   composer install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Create database**
   - Create a MySQL database named `hotel_booking`
   - Update `.env` with your database credentials

5. **Run migrations and seeders**
   ```bash
   php artisan migrate:fresh --seed
   ```

6. **Start the development server**
   ```bash
   php artisan serve
   ```

7. **Access the application**
   - Frontend: http://localhost:8000/prototype/
   - Admin Panel: http://localhost:8000/prototype/admin.html

## Project Structure

```
Hotel/
├── app/
│   ├── Http/Controllers/Api/     # API Controllers
│   │   ├── AuthController.php
│   │   ├── BookingController.php
│   │   ├── PaymentController.php
│   │   ├── RoomController.php
│   │   ├── HotelController.php
│   │   ├── DashboardController.php
│   │   ├── AdminBookingController.php
│   │   ├── AdminRoomController.php
│   │   └── AdminCustomerController.php
│   └── Models/                    # Eloquent Models
│       ├── Customer.php
│       ├── Booking.php
│       ├── Room.php
│       ├── Hotel.php
│       ├── RoomType.php
│       └── Payment.php
├── database/
│   └── migrations/               # Database migrations
├── public/prototype/
│   ├── index.html               # Customer frontend
│   ├── admin.html               # Admin panel
│   ├── app.js                   # Customer JavaScript
│   ├── admin-app.js             # Admin JavaScript
│   └── styles.css               # Shared styles
├── routes/
│   └── api.php                  # API routes
└── documentation/
    └── System_Implementation_Report.md
```

## API Endpoints

### Public Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hotels` | List all hotels |
| GET | `/api/hotels/{id}` | Get hotel details |
| GET | `/api/rooms/search` | Search available rooms |
| POST | `/api/register` | User registration |
| POST | `/api/login` | User login |

### Authenticated Endpoints (User)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/me` | Get current user |
| POST | `/api/logout` | User logout |
| GET | `/api/bookings` | List user bookings |
| POST | `/api/bookings` | Create new booking |
| GET | `/api/bookings/{ref}` | Get booking details |
| POST | `/api/bookings/{ref}/cancel` | Cancel booking |
| POST | `/api/payments/{ref}/process` | Process payment |
| GET | `/api/payments/{ref}/status` | Check payment status |

### Admin Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard/stats` | Dashboard statistics |
| GET | `/api/admin/dashboard/reports` | Revenue reports |
| GET | `/api/admin/bookings` | List all bookings |
| PUT | `/api/admin/bookings/{id}/status` | Update booking status |
| GET | `/api/admin/rooms` | List all rooms |
| POST | `/api/admin/rooms` | Create new room |
| PUT | `/api/admin/rooms/{id}` | Update room |
| DELETE | `/api/admin/rooms/{id}` | Delete room |
| GET | `/api/admin/room-types` | List room types |
| POST | `/api/admin/room-types` | Create room type |
| GET | `/api/admin/hotels` | List hotels |
| POST | `/api/admin/hotels` | Create hotel |
| GET | `/api/admin/customers` | List customers |

## Database Schema

### Tables
- **customers**: User accounts with roles (customer/admin/manager)
- **hotels**: Hotel information
- **room_types**: Room type definitions with pricing
- **rooms**: Individual room instances
- **bookings**: Booking records with status tracking
- **payments**: Payment transaction records
- **notifications**: System notifications

### Booking Status Flow
```
PENDING → CONFIRMED → CHECKED_IN → CHECKED_OUT
    ↓         ↓
CANCELLED  CANCELLED
```

## Technology Stack

| Component | Technology |
|-----------|------------|
| Backend | Laravel 13 (PHP 8.3+) |
| Frontend | HTML5, CSS3, JavaScript ES6+ |
| UI Framework | Bootstrap 5.3 |
| Icons | Bootstrap Icons |
| Database | MySQL 8.0 |
| Authentication | Laravel Sanctum |
| API Format | RESTful JSON |

## Authors

**BC00720 - Nguyen Minh Khang**
- Unit 7: SDLC Part 2
- System Implementation and Evaluation Report

## License

MIT License

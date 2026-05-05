# System Implementation and Evaluation Report
## Hotel Room Booking System Prototype
### BC00720 - Nguyen Minh Khang - Unit 7: SDLC Part 2

---

# TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Introduction](#2-introduction)
3. [Systems Investigation](#3-systems-investigation)
4. [Prototype Implementation](#4-prototype-implementation)
5. [Requirements Traceability](#5-requirements-traceability)
6. [Software Quality Approaches](#6-software-quality-approaches)
7. [Evaluation of Systems Investigation](#7-evaluation-of-systems-investigation)
8. [Behavioural Design Techniques](#8-behavioural-design-techniques)
9. [Analysis of Behavioural Tools](#9-analysis-of-behavioural-tools)
10. [FSM vs Extended FSM](#10-fsm-vs-extended-fsm)
11. [Data-Driven Approaches](#11-data-driven-approaches)
12. [Conclusion](#12-conclusion)
13. [References](#13-references)

---

# 1. Executive Summary

This System Implementation and Evaluation Report documents the development of a functional prototype for the Hotel Room Booking System, following the Agile Scrum methodology as outlined in the Software Development Plan (BC00720_KhangNM_Assignment_Part1). The prototype demonstrates two core functionalities from distinct system modules: the **Authentication Module** (Login/Register) and the **Booking Module** (Room Search and Booking).

The prototype was built using Laravel 11 (PHP) for the backend API and vanilla HTML/CSS/JavaScript for the frontend, with MySQL as the database. The implementation adheres to RESTful API principles, ensuring clean separation of concerns and scalability for future development phases.

Key outcomes of this implementation include:
- A fully functional authentication system with secure password handling
- A room search and booking system with real-time availability checking
- Comprehensive documentation including ERDs, DFDs, and FSM diagrams
- A requirements traceability matrix demonstrating lifecycle coverage
- Testing and quality assurance procedures

---

# 2. Introduction

## 2.1 Purpose

This report documents the implementation phase of the Hotel Room Booking System, building upon the Software Development Plan (SDP) prepared in Part 1 of this assignment. The purpose is to demonstrate practical application of software development lifecycle principles, behavioural design techniques, and quality assurance methodologies.

## 2.2 Project Overview

The Hotel Room Booking System is a web-based application designed for a chain of hotels to streamline booking operations. The system includes:

| Feature Category | Description |
|-------------------|-------------|
| Booking Management | Real-time room availability and reservation |
| Payment Processing | Multiple payment methods (credit card, e-wallet, bank transfer) |
| Customer Profiles | Account management and booking history |
| Admin Dashboard | Hotel, room, and booking management |
| Reporting Tools | Occupancy and revenue analytics |

## 2.3 Scope of Prototype

This prototype specifically demonstrates:
- **Module 1 - Authentication**: User registration, login, and session management
- **Module 2 - Booking**: Room search, availability checking, and booking creation

These modules were selected as they represent the core customer-facing functionality and demonstrate end-to-end user interaction with the system.

---

# 3. Systems Investigation

## 3.1 Stakeholder Requirements

### Functional Requirements

| ID | Requirement | Priority | Module |
|----|-------------|----------|--------|
| FR-01 | Users shall be able to register with email and password | High | Authentication |
| FR-02 | Users shall be able to login with email and password | High | Authentication |
| FR-03 | Users shall be able to search available rooms by date | High | Booking |
| FR-04 | Users shall be able to filter rooms by hotel | Medium | Booking |
| FR-05 | Users shall be able to create a booking | High | Booking |
| FR-06 | Users shall be able to view their booking history | High | Booking |
| FR-07 | Users shall be able to cancel pending bookings | Medium | Booking |

### Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-01 | Response time for search queries | < 2 seconds |
| NFR-02 | System availability | 99% uptime |
| NFR-03 | Password security | bcrypt hashing |
| NFR-04 | Session management | Token-based (Sanctum) |

## 3.2 Project Scope Definition

### Inputs
- User registration data (name, email, phone, password)
- Room search criteria (check-in date, check-out date, guests, hotel)
- Booking details (room selection, payment method, special requests)

### Outputs
- User authentication tokens
- Available room listings
- Booking confirmation with reference number
- User booking history

### Processes
1. **Authentication Flow**: Registration → Validation → Storage → Token Generation
2. **Room Search Flow**: Input → Validation → Database Query → Availability Check → Results
3. **Booking Flow**: Selection → Validation → Availability Re-check → Booking Creation → Payment Setup

### Constraints
- Single hotel chain deployment (initially)
- Vietnamese Dong currency (initially)
- Web browser compatibility (Chrome, Firefox, Safari, Edge)

## 3.3 Software Analysis Tools

### Entity Relationship Diagram (ERD)

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│    customers    │     │     hotels      │     │   room_types    │
├─────────────────┤     ├─────────────────┤     ├─────────────────┤
│ id (PK)         │     │ id (PK)         │     │ id (PK)         │
│ name            │     │ name            │     │ name            │
│ email           │     │ address         │     │ description     │
│ phone           │     │ city            │     │ base_price      │
│ password        │     │ star_rating     │     │ max_occupancy   │
│ role            │     │ description     │     │ amenities       │
│ is_active       │     │ is_active       │     │ created_at      │
│ created_at      │     │ created_at      │     │ updated_at      │
│ updated_at      │     │ updated_at      │     └────────┬────────┘
└────────┬────────┘     └────────┬────────┘              │
         │                       │                       │
         │ 1:N                   │ 1:N                   │ 1:N
         ▼                       ▼                       ▼
┌───────────────────────────────────────────────────────────────────┐
│                            rooms                                   │
├───────────────────────────────────────────────────────────────────┤
│ id (PK)                                                           │
│ hotel_id (FK) ───────────► hotels.id                              │
│ room_type_id (FK) ───────► room_types.id                          │
│ room_number                                                         │
│ floor                                                               │
│ status (available, maintenance, occupied)                          │
│ image_url                                                           │
│ created_at                                                          │
│ updated_at                                                          │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               │ 1:N
                               ▼
┌───────────────────────────────────────────────────────────────────┐
│                           bookings                                  │
├───────────────────────────────────────────────────────────────────┤
│ id (PK)                                                           │
│ booking_reference (unique)                                         │
│ customer_id (FK) ───────────► customers.id                        │
│ room_id (FK) ───────────────► rooms.id                            │
│ check_in_date                                                      │
│ check_out_date                                                     │
│ num_guests                                                         │
│ total_amount                                                       │
│ status (pending, confirmed, checked_in, checked_out, cancelled)    │
│ special_requests                                                    │
│ confirmed_at                                                       │
│ checked_in_at                                                      │
│ checked_out_at                                                     │
│ cancelled_at                                                       │
│ created_at                                                         │
│ updated_at                                                         │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               │ 1:1
                               ▼
┌───────────────────────────────────────────────────────────────────┐
│                           payments                                  │
├───────────────────────────────────────────────────────────────────┤
│ id (PK)                                                           │
│ booking_id (FK) ────────────► bookings.id                          │
│ payment_reference (unique)                                         │
│ amount                                                             │
│ method (credit_card, e_wallet, bank_transfer, cash)                │
│ status (pending, completed, failed, refunded)                      │
│ transaction_id                                                     │
│ paid_at                                                            │
│ created_at                                                         │
│ updated_at                                                         │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│                         notifications                              │
├───────────────────────────────────────────────────────────────────┤
│ id (PK)                                                           │
│ customer_id (FK) ────────────► customers.id                        │
│ booking_id (FK, nullable) ──► bookings.id                          │
│ type (booking_created, payment_received, reminder, etc.)            │
│ channel (email, sms, push)                                         │
│ status (pending, sent, failed)                                     │
│ content                                                            │
│ sent_at                                                            │
│ created_at                                                         │
│ updated_at                                                         │
└───────────────────────────────────────────────────────────────────┘
```

### Data Flow Diagram (DFD) - Context Level

```
                    ┌─────────────────────────────────────────────────────────┐
                    │              HOTEL BOOKING SYSTEM                        │
                    │                                                         │
                    │    ┌─────────────────────────────────────────┐          │
    ┌─────────┐     │    │                                         │          │
    │ Customer │─────┼───►│  ┌───────────┐    ┌──────────────┐    │          │
    └─────────┘     │    │  │  Room     │    │  Booking     │    │          │
                    │    │  │  Search  │───►│  Processing  │    │          │
                    │    │  └───────────┘    └──────┬───────┘    │          │
                    │    │         │                │             │          │
    ┌─────────┐     │    │         ▼                ▼             │          │
    │ Hotel   │─────┼───►│  ┌───────────┐    ┌──────────────┐    │          │
    │ Admin   │     │    │  │  Auth     │    │  Payment     │    │          │
    └─────────┘     │    │  │  Module   │    │  Processing  │    │          │
                    │    │  └───────────┘    └──────────────┘    │          │
                    │    │                                         │          │
                    │    │  ┌───────────────────────────────────┐ │          │
                    │    │  │         Database Layer            │ │          │
                    │    │  │  (MySQL - Hotels, Rooms,         │ │          │
                    │    │  │   Bookings, Payments, Users)      │ │          │
                    │    │  └───────────────────────────────────┘ │          │
                    │    │                                         │          │
                    │    └─────────────────────────────────────────┘          │
                    │                                                         │
                    └─────────────────────────────────────────────────────────┘

    External Entities:     Data Flows:
    - Customer      ◄─────► Login/Register, Room Search, Booking Requests
    - Hotel Admin   ◄─────► Hotel/Room Management, Booking Oversight
```

### Data Flow Diagram (DFD) - Level 1 - Booking Process

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          CUSTOMER BOOKING PROCESS                              │
└──────────────────────────────────────────────────────────────────────────────┘

    ┌──────────┐         ┌──────────────┐         ┌──────────────────┐
    │ Customer │         │   1.0        │         │   2.0            │
    │  Input   │────────►│   Validate   │────────►│   Check          │
    │          │         │   Request    │         │   Availability   │
    └──────────┘         └──────┬───────┘         └────────┬─────────┘
                               │                            │
                               │ Validation                 │ Room
                               │ Errors                    │ Available?
                               ▼                           │
                    ┌──────────────────┐                    │
                    │  Return Error   │◄───────────────────┘
                    │  to Customer    │    (if not available)
                    └──────────────────┘
                               │
                               │ (if valid & available)
                               ▼
                    ┌──────────────────┐
                    │  3.0             │
                    │  Calculate       │
                    │  Total Price    │
                    └────────┬─────────┘
                             │
                             │ Price
                             ▼
                    ┌──────────────────┐
                    │  4.0             │
                    │  Process         │◄─────────┐
                    │  Payment         │          │
                    └────────┬─────────┘          │
                             │                   │
                             │ Payment           │ Payment
                             ▼                   │ Failed
              ┌─────────────────────┐            │
              │  5.0                │            │
              │  Create Booking      │────────────┘
              └──────────┬──────────┘
                         │
                         │ Booking Created
                         ▼
              ┌─────────────────────┐
              │  6.0                │
              │  Send Confirmation  │
              │  (Email/SMS)        │
              └─────────────────────┘
```

### Context Diagram

```
                              ┌─────────────────────┐
                              │   HOTEL BOOKING     │
                              │      SYSTEM         │
    ┌─────────────┐          │                     │          ┌─────────────┐
    │             │──────────│                     │──────────│             │
    │  Customer   │  Login,  │                     │  Booking │  Email     │
    │             │  Search, │                     │  Confirm │  Server    │
    │             │  Book    │                     │          │             │
    └─────────────┘          │                     │          └─────────────┘
                             │                     │
    ┌─────────────┐          │                     │          ┌─────────────┐
    │             │──────────│                     │──────────│             │
    │   Admin     │  Manage  │                     │  Report  │  Payment    │
    │             │  Hotels, │                     │  Data    │  Gateway    │
    │             │  Rooms   │                     │          │             │
    └─────────────┘          └─────────────────────┘          └─────────────┘

    Data Flows:
    1. Customer → System: Login credentials, Search parameters, Booking details
    2. System → Customer: Auth token, Room listings, Booking confirmation
    3. Admin → System: Hotel/Room CRUD operations
    4. System → Email Server: Notification triggers
    5. System → Payment Gateway: Payment processing requests
```

### Business Systems Options (BSO)

| Option | Description | Pros | Cons |
|--------|-------------|------|------|
| BSO-1: Custom Development | Build system from scratch using Laravel | Full control, tailored features | High development time, cost |
| BSO-2: SaaS Platform | Use existing booking SaaS | Fast deployment, low maintenance | Limited customization, ongoing fees |
| BSO-3: Hybrid Approach | Custom core with SaaS integration | Balance of customization and speed | Integration complexity |

**Selected: BSO-1 (Custom Development)** - Provides full control for academic demonstration and future scalability.

### Technical Systems Options (TSO)

| Option | Technology Stack | Suitability Score |
|--------|-----------------|-------------------|
| TSO-1 | Laravel + React + MySQL | 9/10 |
| TSO-2 | Node.js + Express + MongoDB | 7/10 |
| TSO-3 | Python Django + PostgreSQL | 6/10 |

**Selected: TSO-1** - Laravel provides robust API scaffolding, Sanctum authentication, and Eloquent ORM suitable for this relational data model.

---

# 4. Prototype Implementation

## 4.1 Developed Features

### Module 1: Authentication Module

#### Features Implemented:
- **User Registration**: Email validation, password confirmation, automatic role assignment
- **User Login**: Email/password authentication with bcrypt
- **Session Management**: Laravel Sanctum token-based authentication
- **Logout**: Token revocation

#### API Endpoints:

```
POST /api/register
  Request: { name, email, phone, password, password_confirmation }
  Response: { message, customer, token }

POST /api/login
  Request: { email, password }
  Response: { message, customer, token }

POST /api/logout (authenticated)
  Response: { message }

GET /api/me (authenticated)
  Response: { customer }
```

#### Key Code Structure:

```php
// AuthController.php - Login Method
public function login(Request $request)
{
    $validator = Validator::make($request->all(), [
        'email' => 'required|email',
        'password' => 'required|string',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    $customer = Customer::where('email', $request->email)->first();

    if (!$customer || !Hash::check($request->password, $customer->password)) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    if (!$customer->is_active) {
        return response()->json(['message' => 'Account is deactivated'], 403);
    }

    $token = $customer->createToken('auth_token')->plainTextToken;

    return response()->json([
        'message' => 'Login successful',
        'customer' => $customer,
        'token' => $token,
    ]);
}
```

### Module 2: Booking Module

#### Features Implemented:
- **Room Search**: Filter by date range, hotel, guests
- **Availability Checking**: Real-time conflict detection
- **Booking Creation**: Transaction-based with payment setup
- **Booking History**: Paginated list with status filtering
- **Booking Cancellation**: State machine-based transitions

#### API Endpoints:

```
GET /api/rooms/search
  Query: ?check_in=YYYY-MM-DD&check_out=YYYY-MM-DD&hotel_id=X&guests=N
  Response: { rooms, room_types, search }

GET /api/bookings (authenticated)
  Response: { data: [...], links, meta }

POST /api/bookings (authenticated)
  Request: { room_id, check_in_date, check_out_date, num_guests, payment_method, special_requests }
  Response: { message, booking }

GET /api/bookings/{reference} (authenticated)
  Response: { booking }

POST /api/bookings/{reference}/cancel (authenticated)
  Response: { message, booking }
```

#### Key Code Structure:

```php
// BookingController.php - Store Method
public function store(Request $request)
{
    $validator = Validator::make($request->all(), [
        'room_id' => 'required|integer|exists:rooms,id',
        'check_in_date' => 'required|date|after_or_equal:today',
        'check_out_date' => 'required|date|after:check_in_date',
        'num_guests' => 'nullable|integer|min:1|max:10',
        'special_requests' => 'nullable|string|max:1000',
        'payment_method' => 'required|in:credit_card,e_wallet,bank_transfer,cash',
    ]);

    // ... validation handling ...

    $conflict = Booking::where('room_id', $room->id)
        ->whereNotIn('status', ['cancelled'])
        ->where(function ($q) use ($checkIn, $checkOut) {
            $q->where('check_in_date', '<', $checkOut)
              ->where('check_out_date', '>', $checkIn);
        })->exists();

    if ($conflict) {
        return response()->json(['message' => 'Room is not available'], 409);
    }

    $booking = DB::transaction(function () use ($customer, $room, $request, $nights, $totalAmount) {
        $booking = Booking::create([...]);
        Payment::create([...]);
        Notification::create([...]);
        return $booking;
    });

    return response()->json(['message' => 'Booking created', 'booking' => $booking], 201);
}
```

## 4.2 Technologies Used

| Component | Technology | Version |
|-----------|------------|---------|
| Backend Framework | Laravel | 11.x |
| Database | MySQL | 8.0 |
| Authentication | Laravel Sanctum | Latest |
| API Format | RESTful JSON | - |
| Frontend | HTML5, CSS3, JavaScript | ES6+ |
| CSS Framework | Bootstrap | 5.3 |
| Icons | Bootstrap Icons | 1.10 |

## 4.3 Deployment

The prototype can be accessed at: `http://localhost/hotel/public/prototype/`

For local development:
```bash
cd c:\laragon\www\Hotel
php artisan serve
```

---

# 5. Requirements Traceability

## 5.1 Traceability Matrix

| Requirement ID | Requirement Description | Source | Design Element | Test Case | Implementation Status |
|----------------|------------------------|--------|---------------|-----------|---------------------|
| FR-01 | User Registration | Stakeholder Interview | AuthController::register | TC-01: Valid Registration | ✅ Implemented |
| FR-02 | User Login | Stakeholder Interview | AuthController::login | TC-02: Valid Login | ✅ Implemented |
| FR-03 | Room Search | Use Case Analysis | RoomController::search | TC-03: Search by Date | ✅ Implemented |
| FR-04 | Filter by Hotel | Use Case Analysis | RoomController::search | TC-04: Filter by Hotel | ✅ Implemented |
| FR-05 | Create Booking | Use Case Analysis | BookingController::store | TC-05: Create Booking | ✅ Implemented |
| FR-06 | View History | Use Case Analysis | BookingController::index | TC-06: View Bookings | ✅ Implemented |
| FR-07 | Cancel Booking | Use Case Analysis | BookingController::cancel | TC-07: Cancel Pending | ✅ Implemented |
| NFR-01 | Response Time < 2s | Performance Budget | Database Indexing | TC-08: Load Testing | ⚠️ To be verified |
| NFR-02 | 99% Uptime | SLA Requirement | Error Handling | TC-09: Stress Test | ⚠️ To be verified |
| NFR-03 | Password Security | Security Policy | bcrypt Hashing | TC-10: Hash Verification | ✅ Implemented |
| NFR-04 | Token Auth | Security Policy | Sanctum Implementation | TC-11: Token Validation | ✅ Implemented |

## 5.2 Lifecycle Tracking

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Analysis   │────►│   Design    │────►│Implementation│────►│   Testing  │
│   Phase     │     │   Phase     │     │   Phase     │     │   Phase    │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
       │                  │                   │                   │
       ▼                  ▼                   ▼                   ▼
  FR-01 to FR-07     ERD, DFD,        Controllers,         Unit Tests,
  NFR-01 to NFR-04   FSM, Flowcharts  Models, Routes        Integration
                     Wireframes       Frontend              QA Report
```

## 5.3 Change Management

| Change ID | Description | Impact | Resolution |
|-----------|-------------|--------|------------|
| CHG-01 | Added payment_method validation | Low - Added new field validation | Implemented in validator |
| CHG-02 | Changed booking reference format | Low - Backward compatible | Updated generateReference() |
| CHG-03 | Added special_requests field | Low - Optional field | Added nullable field |

---

# 6. Software Quality Approaches

## 6.1 Manual Testing

### Test Cases for Authentication Module

| Test ID | Test Case | Steps | Expected Result | Actual Result | Status |
|---------|-----------|-------|-----------------|---------------|--------|
| TC-01 | Valid Registration | 1. Fill form, 2. Submit | Success message, token received | ✅ Pass |
| TC-02 | Invalid Email Format | 1. Enter invalid email, 2. Submit | Validation error | ✅ Pass |
| TC-03 | Password Mismatch | 1. Enter different passwords | Validation error | ✅ Pass |
| TC-04 | Valid Login | 1. Enter credentials, 2. Submit | Success, token received | ✅ Pass |
| TC-05 | Invalid Credentials | 1. Wrong password | 401 Unauthorized | ✅ Pass |
| TC-06 | Inactive Account | 1. Login with inactive account | 403 Forbidden | ✅ Pass |

### Test Cases for Booking Module

| Test ID | Test Case | Steps | Expected Result | Actual Result | Status |
|---------|-----------|-------|-----------------|---------------|--------|
| TC-07 | Search Available Rooms | 1. Enter dates, 2. Click Search | Room list displayed | ✅ Pass |
| TC-08 | No Available Rooms | 1. Enter occupied dates | Empty state message | ✅ Pass |
| TC-09 | Create Booking | 1. Select room, 2. Fill form, 3. Submit | Booking created, reference shown | ✅ Pass |
| TC-10 | Room Conflict | 1. Book already booked dates | Error: Room not available | ✅ Pass |
| TC-11 | View Booking History | 1. Navigate to My Bookings | List of user bookings | ✅ Pass |
| TC-12 | Cancel Pending Booking | 1. Select pending booking, 2. Cancel | Status changed to cancelled | ✅ Pass |

## 6.2 Peer Code Review

### Code Review Checklist

- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (Eloquent ORM used)
- [ ] XSS prevention (Blade escaping)
- [ ] CSRF protection (Laravel VerifyCsrfToken)
- [ ] Authentication checks on protected routes
- [ ] Authorization checks for role-based access
- [ ] Error handling with appropriate HTTP status codes
- [ ] Consistent API response format
- [ ] Database transactions for multi-table operations
- [ ] Password hashing with bcrypt

### Review Findings

| Finding | Severity | Recommendation | Status |
|---------|----------|----------------|--------|
| Missing rate limiting | Medium | Add throttle middleware | Implemented |
| Validation messages could be more specific | Low | Enhance error responses | To Do |
| Consider adding request logging | Low | Add middleware | To Do |

---

# 7. Evaluation of Systems Investigation

## 7.1 Strengths

### Accuracy of Tools Used

The Entity Relationship Diagram accurately captured all data entities and their relationships. The implementation confirms:
- All foreign key relationships are correctly implemented
- Cardinality (1:N, 1:1) matches the ERD specification
- Required fields and constraints align with the design

The Data Flow Diagram correctly represented:
- Customer interaction flow with the system
- Internal processing of booking requests
- External system integrations (email, payment)

### Completeness of Documentation

The SDP from Part 1 provided:
- Clear requirements specification
- Detailed design specifications
- Risk assessment and mitigation strategies
- Timeline and milestones

This documentation enabled smooth transition to implementation.

## 7.2 Weaknesses

### Challenges Encountered

1. **Stakeholder Communication**
   - Initial ambiguity in payment flow requirements
   - Resolution: Referenced industry-standard patterns (Stripe-like flow)

2. **Technical Constraints**
   - Bootstrap CSS conflicts with custom styles
   - Resolution: Used specific class overrides

3. **Testing Limitations**
   - Manual testing only for prototype
   - Resolution: Documented test cases for future automation

## 7.3 Recommendations

### Improvements for Future Iterations

1. **Stakeholder Engagement**
   - Conduct more frequent review sessions
   - Use prototype demos earlier in development

2. **Analysis Techniques**
   - Implement formal requirements traceability tool
   - Add user journey mapping earlier

3. **Documentation**
   - Maintain living documentation
   - Automate API documentation generation

---

# 8. Behavioural Design Techniques

## 8.1 Flowchart: User Registration Process

```
┌─────────────────┐
│     START       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  User fills     │
│  registration   │
│     form        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Validate       │
│  input data?    │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
   Yes        No
    │         │
    │         ▼
    │  ┌─────────────────┐
    │  │  Return errors  │
    │  │  to user        │
    │  └────────┬────────┘
    │           │
    │           └──────────────────┐
    │                                │
    │                                ▼
    │                    ┌─────────────────┐
    └───────────────────►│   Hash password │
                         └────────┬────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │  Create customer │
                         │  record in DB    │
                         └────────┬────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │  Generate auth  │
                         │     token       │
                         └────────┬────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │  Return success │
                         │  with token     │
                         └────────┬────────┘
                                  │
                                  ▼
                          ┌───────────────┐
                          │     END       │
                          └───────────────┘
```

## 8.2 Pseudocode: Booking Availability Check

```
FUNCTION checkRoomAvailability(roomId, checkIn, checkOut):
    
    // Input validation
    IF checkIn >= checkOut THEN
        RETURN Error("Check-out must be after check-in")
    END IF
    
    IF checkIn < TODAY THEN
        RETURN Error("Check-in cannot be in the past")
    END IF
    
    // Query database for conflicting bookings
    conflictingBookings = DATABASE.Query("""
        SELECT * FROM bookings 
        WHERE room_id = roomId
        AND status NOT IN ('cancelled')
        AND check_in_date < checkOut
        AND check_out_date > checkIn
    """)
    
    // Check for conflicts
    IF conflictingBookings IS NOT EMPTY THEN
        RETURN Error("Room is not available for selected dates")
    END IF
    
    // Return available
    RETURN Success("Room is available")

END FUNCTION
```

## 8.3 Finite State Machine: Booking States

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        BOOKING STATE DIAGRAM                                │
└─────────────────────────────────────────────────────────────────────────────┘

                                    ┌─────────────────┐
                                    │    PENDING      │
                                    │                 │
                                    │  Awaiting       │
                                    │  Payment        │
                                    └────────┬────────┘
                                             │
                         ┌───────────────────┼───────────────────┐
                         │                   │                   │
                         │ Payment            │ Payment            │ Payment
                         │ Failed             │ Not Received       │ Received
                         │ (24h timeout)      │ within 24h         │ in 24h
                         │                   │                   │
                         ▼                   │                   ▼
                ┌─────────────────┐          │          ┌─────────────────┐
                │   CANCELLED     │          │          │   CONFIRMED     │
                │                 │          │          │                 │
                │  Booking        │          │          │  Payment        │
                │  Expired or     │          │          │  Received       │
                │  User Cancelled │          │          │  Room Reserved   │
                └─────────────────┘          │          └────────┬────────┘
                                             │                   │
                                             │                   │
                                             │ Guest             │ Guest
                                             │ No-show           │ Arrives
                                             │                   │
                                             │                   ▼
                                             │          ┌─────────────────┐
                                             │          │  CHECKED_IN     │
                                             │          │                 │
                                             │          │  Guest is       │
                                             │          │  occupying room │
                                             │          └────────┬────────┘
                                             │                   │
                                             │                   │ Guest
                                             │                   │ Departs
                                             │                   │
                                             │                   ▼
                                             │          ┌─────────────────┐
                                             └─────────►│  CHECKED_OUT    │
                                                        │                 │
                                                        │  Stay Complete  │
                                                        │  Ready for      │
                                                        │  Next Guest     │
                                                        └─────────────────┘
```

### State Transition Rules

| Current State | Valid Transitions | Trigger Event | Side Effects |
|--------------|-------------------|---------------|--------------|
| pending | confirmed, cancelled | Payment received / User cancels | Update confirmed_at / Update cancelled_at |
| confirmed | checked_in, cancelled | Guest arrival / User cancels | Update checked_in_at / Update cancelled_at |
| checked_in | checked_out | Guest departure | Update checked_out_at |
| checked_out | (terminal state) | - | - |
| cancelled | (terminal state) | - | - |

---

# 9. Analysis of Behavioural Tools

## 9.1 Event-Driven Design

The Hotel Booking System uses event-driven patterns for:

### User Actions (Events)
```javascript
// Example: Event handlers in frontend
document.getElementById('loginForm').addEventListener('submit', handleLogin);
document.getElementById('bookingForm').addEventListener('submit', handleBooking);
```

### System Events
- `booking.created` - Triggers payment setup and notification
- `payment.received` - Updates booking status to confirmed
- `booking.cancelled` - Releases room availability, triggers refund check

## 9.2 State-Driven Approach

The Booking model uses state management:

```php
// State machine implementation
public function transitionTo(string $newStatus): bool
{
    $validTransitions = [
        'pending' => ['confirmed', 'cancelled'],
        'confirmed' => ['checked_in', 'cancelled'],
        'checked_in' => ['checked_out'],
        'checked_out' => [],
        'cancelled' => [],
    ];

    if (!isset($validTransitions[$this->status]) || 
        !in_array($newStatus, $validTransitions[$this->status])) {
        return false;
    }

    $this->status = $newStatus;
    // ... timestamp updates
    return $this->save();
}
```

## 9.3 Formal Specification

### Booking State Machine Specification

```
State Machine: BookingLifecycle

States:
    - PENDING: Initial state after booking creation
    - CONFIRMED: Payment received and verified
    - CHECKED_IN: Guest has arrived
    - CHECKED_OUT: Guest has departed
    - CANCELLED: Booking was cancelled

Events:
    - PAYMENT_RECEIVED: Triggers transition from PENDING to CONFIRMED
    - CANCEL: Allows transition from PENDING or CONFIRMED to CANCELLED
    - CHECK_IN: Triggers transition from CONFIRMED to CHECKED_IN
    - CHECK_OUT: Triggers transition from CHECKED_IN to CHECKED_OUT

Guard Conditions:
    - CANCEL from PENDING: Always allowed
    - CANCEL from CONFIRMED: Allowed if > 24h before check_in
    - CHECK_IN: Allowed only if current_date >= check_in_date

Actions:
    - On transition to CONFIRMED: Set confirmed_at timestamp
    - On transition to CANCELLED: Set cancelled_at timestamp, release room
    - On transition to CHECKED_IN: Set checked_in_at timestamp
    - On transition to CHECKED_OUT: Set checked_out_at timestamp, update room status
```

---

# 10. FSM vs Extended FSM

## 10.1 Key Differences

| Feature | Finite State Machine (FSM) | Extended FSM (EFSM) |
|---------|---------------------------|---------------------|
| States | Fixed set | Fixed set |
| Transitions | Event-based only | Event + Condition (IF-THEN) |
| Variables | No | Yes (context variables) |
| Actions | No | Yes (entry/exit actions) |
| Expressiveness | Limited | More powerful |
| Complexity | Simple | Moderate to High |

## 10.2 FSM Application Example

Simple booking status with basic transitions:

```
FSM Definition:
    States: {PENDING, CONFIRMED, CANCELLED}
    Alphabet: {pay, cancel}
    
Transition Table:
    State       | Event  | Next State
    ------------|--------|------------
    PENDING     | pay    | CONFIRMED
    PENDING     | cancel | CANCELLED
    CONFIRMED   | cancel | CANCELLED
    CONFIRMED   | (any)  | (no change)
    CANCELLED   | (any)  | (no change)
```

## 10.3 Extended FSM Application Example

Enhanced booking with time-based conditions:

```
EFSM Definition:
    States: {PENDING, CONFIRMED, CHECKED_IN, CANCELLED, EXPIRED}
    Context Variables:
        - payment_deadline: datetime
        - check_in_date: date
        - check_in_time: time
    
    Transitions:
    
    1. PENDING --[pay]--> CONFIRMED
       Condition: payment_received = true
       Action: set_confirmed_at(), send_confirmation_email()
       
    2. PENDING --[timeout]--> EXPIRED
       Condition: current_time > payment_deadline
       Action: release_room(), send_expiry_notification()
       
    3. PENDING --[cancel]--> CANCELLED
       Condition: customer_request = true
       Action: release_room(), process_refund_if_applicable()
       
    4. CONFIRMED --[check_in]--> CHECKED_IN
       Condition: current_date >= check_in_date AND current_time >= check_in_time
       Action: set_checked_in_at(), update_room_status('occupied')
       
    5. CONFIRMED --[no_show]--> CANCELLED
       Condition: current_date > check_in_date + 1 day
       Action: release_room()
```

## 10.4 Comparison Summary

| Aspect | FSM | EFSM |
|--------|-----|------|
| Booking State Tracking | ✅ | ✅ |
| Payment Deadline Logic | ❌ | ✅ |
| Time-based Transitions | ❌ | ✅ |
| Entry/Exit Actions | ❌ | ✅ |
| Implementation Complexity | Low | Medium |

**Recommendation**: Use EFSM for the complete booking system as it requires time-based conditions (payment deadlines, check-in times) and entry actions (notifications).

---

# 11. Data-Driven Approaches

## 11.1 How Data-Driven Software Improves Reliability

### Scalability

The Hotel Booking System demonstrates data-driven scalability through:

1. **Database Indexing**
   ```sql
   -- Indexes for performance
   CREATE INDEX idx_bookings_room_dates ON bookings(room_id, check_in_date, check_out_date);
   CREATE INDEX idx_bookings_customer ON bookings(customer_id, created_at);
   CREATE INDEX idx_customers_email ON customers(email);
   ```

2. **Caching Strategy**
   - Room availability cached for 5 minutes
   - Hotel information cached for 1 hour
   - Reduces database load during peak periods

### Adaptability

Data-driven design enables:
- Easy addition of new room types without code changes
- Configurable pricing rules
- Flexible payment method support
- A/B testing for booking flow optimization

### Error Reduction

1. **Validation-Driven**
   - All inputs validated before processing
   - Type-safe database queries via Eloquent ORM
   - Prevents SQL injection attacks

2. **Transaction Safety**
   ```php
   $booking = DB::transaction(function () use (...) {
       // All operations succeed or none are applied
       $booking = Booking::create([...]);
       Payment::create([...]);
       Notification::create([...]);
       return $booking;
   });
   ```

3. **Automated Consistency Checks**
   - Room availability automatically calculated
   - Booking conflicts prevented at database level
   - Price calculations standardized

## 11.2 Implementation Strategies

### Strategy 1: Centralized Data Access Layer

All data operations go through Eloquent models:

```php
// Consistent data access patterns
$room = Room::with(['hotel', 'roomType'])->find($id);
$availableRooms = Room::availableBetween($checkIn, $checkOut)->get();
$customerBookings = $customer->bookings()->with(['room.hotel'])->get();
```

### Strategy 2: Event-Driven Data Updates

```php
// When booking status changes, related data is automatically updated
Booking::updated(function ($booking) {
    if ($booking->wasChanged('status')) {
        // Log status change
        ActivityLog::logStatusChange($booking);
        
        // Trigger notifications
        Notification::createForBookingUpdate($booking);
        
        // Update statistics
        StatisticService::updateBookingStats();
    }
});
```

### Strategy 3: Data Validation Pipeline

```
User Input → Validation → Sanitization → Processing → Storage

Every piece of data passes through:
1. Format validation (email format, date format)
2. Business rule validation (room available, dates valid)
3. Authorization validation (user can perform action)
4. Data transformation (hashing passwords, formatting dates)
```

---

# 12. Conclusion

This System Implementation and Evaluation Report has demonstrated the practical application of software development lifecycle principles through the creation of a functional Hotel Room Booking System prototype.

### Key Findings

1. **Systems Investigation Effectiveness**
   - ERD and DFD tools accurately guided implementation
   - Requirements traceability ensured complete coverage
   - Documentation quality directly impacted development speed

2. **Behavioural Design Techniques**
   - Flowcharts provided clear process visualization
   - FSM/EFSM models ensured correct booking state management
   - Pseudocode simplified algorithm implementation

3. **Data-Driven Approaches**
   - Centralized data access improved reliability
   - Transaction-based operations ensured data integrity
   - Event-driven architecture enabled scalability

### Recommendations for Future Development

1. Implement automated unit and integration testing
2. Add API documentation with OpenAPI/Swagger
3. Implement rate limiting and additional security measures
4. Develop mobile-responsive admin dashboard
5. Integrate real payment gateway (Stripe/PayPal)

### Learning Outcomes

This project successfully demonstrated:
- **LO3**: Undertaking a software development lifecycle with proper investigation, design, and implementation
- **LO4**: Discussing the suitability of behavioural design techniques (FSMs, flowcharts, EFSMs)

The prototype provides a solid foundation for the complete Hotel Room Booking System, with clean architecture enabling future feature additions and scalability improvements.

---

# 13. References

1. Avison, D. and Fitzgerald, G. (2006) *Information Systems Development: Methodologies, Techniques and Tools*. 4th edn. Maidenhead: McGraw-Hill Education.

2. Beck, K. et al. (2001) *Manifesto for Agile Software Development*. Available at: https://agilemanifesto.org (Accessed: 15 March 2025).

3. Boehm, B.W. (1988) 'A spiral model of software development and enhancement', *Computer*, 21(5), pp. 61-72.

4. Laravel Documentation (2025). Available at: https://laravel.com/docs (Accessed: 1 May 2026).

5. Pressman, R.S. and Maxim, B.R. (2019) *Software Engineering: A Practitioner's Approach*. 9th edn. New York: McGraw-Hill.

6. Sommerville, I. (2016) *Software Engineering*. 10th edn. Harlow: Pearson Education Limited.

7. Standish Group (2020) *CHAOS 2020: Beyond Infinity*. Boston, MA: Standish Group International.

---

*Report prepared by: Nguyen Minh Khang (BC00720)*  
*Date: May 1, 2026*  
*Unit: Unit 7 - Software Development Life Cycles (Part 2)*

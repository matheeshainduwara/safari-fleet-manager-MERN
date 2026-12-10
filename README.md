# Yala WildTrail Safaris — MERN Management & Booking Portal

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application for **Yala WildTrail Safaris**, featuring a modern wildlife showcase, an interactive safari jeep reservation portal, and a complete admin management dashboard.

---

## Screenshots

> Add your screenshots to a `screenshots/` folder in the project root with the filenames below (or update the paths).

### Public Website
![Hero & Wildlife Showcase](screenshots/hero.png)
![Safari Packages & Reservation Form](screenshots/booking.png)
![Wildlife Gallery](screenshots/gallery.png)

### Admin Dashboard
![Admin Dashboard Overview](screenshots/admin-dashboard.png)
![Admin Bookings Management](screenshots/admin-bookings.png)
![Admin Gallery Management](screenshots/admin-gallery.png)

---

## Key Features

### Customer Portal
- **Dynamic Hero Slideshow:** Automatically cycles through admin-selected favorite photos from MongoDB & Cloudinary.
- **Safari Package & Jeep Booking:** Browse live packages, pick a date, guest count, and pickup area (**Tissamaharama**, **Kirinda**, **Kataragama**) with an embedded Google Maps preview and live total calculation.
- **My Reservations:** Registered users can view their booking status (**Pending**, **Approved**, **Rejected** with reason) and receive unread status update notifications in the navbar.
- **Wildlife Gallery:** Filterable gallery with WebP-optimized images served via Cloudinary.
- **Contact Form:** Sends inquiries directly to MongoDB (`POST /api/messages`).
- **Light / Dark Theme:** Smooth theme switching with `localStorage` persistence.

### Admin Dashboard (`/admin`)
- **Live Overview:** Real-time counts for Bookings, Gallery Images, Jeep Packages, Unread Messages, and Registered Users.
- **Bookings Management:** Filter by status or date, view full booking details, **Confirm** reservations, or **Reject** with a custom reason.
- **Packages Management:** Add, edit, toggle active status, or delete safari packages synced with the booking form.
- **Gallery Management:** Direct browser-to-Cloudinary uploads with automatic client-side WebP conversion, upload progress bar, and unlimited Hero slideshow favorites selection.
- **Messages & Users:** Read customer inquiries (auto-marks as read) and search all registered users.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, React Router v7, React Icons
- **Backend:** Node.js, Express.js, Mongoose
- **Database & Media:** MongoDB Atlas, Cloudinary (Direct Unsigned Upload + Canvas WebP Conversion)
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs`
- **Hosting:** Vercel (Frontend SPA + Serverless Express API via `api/index.js` & `vercel.json`)

---


<div align="center">

# Yala WildTrail Safaris

### Safari Management & Booking Portal

A full-stack MERN web application featuring a modern wildlife showcase, an interactive safari jeep reservation portal, and a complete admin management dashboard.

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## 📸 Screenshots

### Public Website

| Hero & Wildlife Showcase | Packages & Reservation Form | Wildlife Gallery |
|:---:|:---:|:---:|
| ![Hero](screenshots/hero.png) | ![Booking](screenshots/booking.png) | ![Gallery](screenshots/gallery.png) |

### Admin Dashboard

| Overview | Bookings Management | Gallery Management |
|:---:|:---:|:---:|
| ![Dashboard](screenshots/admin-dashboard.png) | ![Bookings](screenshots/admin-bookings.png) | ![Gallery](screenshots/admin-gallery.png) |

---

## ✨ Key Features

### Customer Portal

- **Dynamic Hero Slideshow:** Cycles automatically through admin-selected favorite photos from MongoDB and Cloudinary.
- **Safari Package & Jeep Booking:** Browse live packages, pick a date, guest count and pickup area (**Tissamaharama**, **Kirinda**, **Kataragama**), with an embedded Google Maps preview and live total calculation.
- **My Reservations:** Registered users can track booking status (**Pending**, **Approved**, **Rejected** with reason) and get unread status notifications in the navbar.
- **Wildlife Gallery:** Filterable gallery with WebP-optimized images served via Cloudinary.
- **Contact Form:** Sends inquiries straight to MongoDB (`POST /api/messages`).
- **Light / Dark Theme:** Smooth theme switching, saved with `localStorage`.

### Admin Dashboard (`/admin`)

- **Live Overview:** Real-time counts for bookings, gallery images, jeep packages, unread messages and registered users.
- **Bookings Management:** Filter by status or date, view full details, **confirm** reservations or **reject** them with a custom reason.
- **Packages Management:** Add, edit, activate/deactivate or delete safari packages, synced with the booking form.
- **Gallery Management:** Direct browser-to-Cloudinary uploads with client-side WebP conversion, a progress bar, and unlimited Hero slideshow favorites.
- **Messages & Users:** Read customer inquiries (auto-marked as read) and search all registered users.

> **Demo admin login**
> Username: `admin@yalasafari.lk`  |  Password: `admin123`
---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 18, Vite 6, Tailwind CSS v4, React Router v7, React Icons |
| **Backend** | Node.js, Express.js, Mongoose |
| **Database & Media** | MongoDB Atlas, Cloudinary (unsigned direct upload + Canvas WebP conversion) |
| **Authentication** | JWT (`jsonwebtoken`) + `bcryptjs` |
| **Hosting** | Vercel (frontend SPA + serverless Express API via `api/index.js` and `vercel.json`) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A [Cloudinary](https://cloudinary.com) account with an **unsigned upload preset**

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/matheeshainduwara/yala-wildtrail-safaris.git
cd yala-wildtrail-safaris

# 2. Install dependencies
npm install

# 3. Create your environment file (see below)
cp .env.example .env

# 4. Start the development server
npm run dev
```

### Environment Variables

Create a `.env` file in the project root:

```env
# Database
MONGODB_URI=your_mongodb_atlas_connection_string

# Auth
JWT_SECRET=your_long_random_secret

# Cloudinary (used by the browser for direct uploads)
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
```

> Variable names above are examples. Match them to the ones used in your code.

---

⭐ If you like this project, give it a star!

</div>

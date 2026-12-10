const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

// PATCH /api/bookings/user/mark-read?email=... — mark user's booking updates as read
router.patch('/user/mark-read', async (req, res) => {
  try {
    const email = (req.query.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    await Booking.updateMany({ email, userNotified: false }, { userNotified: true });
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
});

// GET /api/bookings/user?email=... — customer fetches their own reservations
router.get('/user', async (req, res) => {
  try {
    const email = (req.query.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    const bookings = await Booking.find({ email }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user bookings' });
  }
});

// PATCH /api/bookings/user/mark-read?email=... — mark user's booking updates as read
router.patch('/user/mark-read', async (req, res) => {
  try {
    const email = (req.query.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    await Booking.updateMany({ email, userNotified: false }, { userNotified: true });
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
});

// GET /api/bookings
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// POST /api/bookings — called from frontend Booking form
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, package: pkg, jeep, timeSlot, date, guests, hotel, message, totalAmount } = req.body;
    if (!name || !email || !date || !guests) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const booking = await Booking.create({
      name,
      email,
      phone,
      package: pkg || 'Full Day Safari',
      jeep: jeep || 'Toyota Land Cruiser 70-Series Prado',
      timeSlot: timeSlot || 'Morning Game Drive',
      date,
      guests,
      hotel,
      message,
      totalAmount: Number(totalAmount) || 0,
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// PATCH /api/bookings/:id/status — admin confirms or cancels (with optional rejectionReason)
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const update = {
      status,
      rejectionReason: status === 'Cancelled' ? (rejectionReason || '').trim() : '',
      userNotified: status === 'Pending' ? true : false,
    };
    const booking = await Booking.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// DELETE /api/bookings/:id
router.delete('/:id', async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

module.exports = router;

const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, trim: true, lowercase: true },
  phone:    { type: String, default: '' },
  package:  { type: String, required: true },
  jeep:     { type: String, default: '' },
  timeSlot: { type: String, default: '' },
  date:     { type: String, required: true },
  guests:   { type: Number, required: true, min: 1 },
  hotel:       { type: String, default: '' },
  message:     { type: String, default: '' },
  totalAmount:     { type: Number, default: 0 },
  status:          { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' },
  rejectionReason: { type: String, default: '' },
  userNotified:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);

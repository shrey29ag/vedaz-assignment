const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    expert: { type: mongoose.Schema.Types.ObjectId, ref: 'Expert', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    date: { type: String, required: true }, 
    timeSlot: { type: String, required: true }, 
    notes: { type: String },
    status: { 
        type: String, 
        enum: ['Pending', 'Confirmed', 'Completed'], 
        default: 'Confirmed' 
    }
}, { timestamps: true });

bookingSchema.index({ expert: 1, date: 1, timeSlot: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);

const Booking = require('../models/Booking');

const setSocketIo = (io) => {
    global.io = io;
};

const createBooking = async (req, res) => {
    try {
        const { expert, name, email, phone, date, timeSlot, notes } = req.body;

        if (!expert || !name || !email || !phone || !date || !timeSlot) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const booking = new Booking({
            expert, name, email, phone, date, timeSlot, notes, status: 'Confirmed'
        });

        await booking.save();

        if (global.io) {
            global.io.emit('slot_updated', {
                expertId: expert,
                date: date,
                timeSlot: timeSlot,
                status: 'Confirmed'
            });
        }

        res.status(201).json({ message: 'Booking successful', booking });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: 'This slot is already taken' });
        }
        res.status(500).json({ error: 'Server error creating booking' });
    }
};

const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        booking.status = status;
        await booking.save();
        
        if (global.io) {
            global.io.emit('booking_status_updated', {
                bookingId: booking._id,
                status: booking.status
            });
        }

        res.json({ message: 'Status updated', booking });
    } catch (error) {
        res.status(500).json({ error: 'Server error updating status' });
    }
};

const getBookings = async (req, res) => {
    try {
        const { email } = req.query;
        if (!email) {
            return res.status(400).json({ error: 'Email query parameter is required' });
        }

        const bookings = await Booking.find({ email }).populate('expert', 'name category').sort({ createdAt: -1 });
        res.json({ bookings });
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching bookings' });
    }
};

module.exports = { createBooking, updateBookingStatus, getBookings, setSocketIo };

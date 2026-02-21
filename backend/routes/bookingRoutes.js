const express = require('express');
const { createBooking, updateBookingStatus, getBookings } = require('../controllers/bookingController');
const { check, validationResult } = require('express-validator');

const router = express.Router();

router.route('/')
    .get(getBookings)
    .post([
        check('expert', 'Expert is required').not().isEmpty(),
        check('name', 'Name is required').not().isEmpty(),
        check('email', 'Please include a valid email').isEmail(),
        check('phone', 'Phone number is required').not().isEmpty(),
        check('date', 'Date is required').not().isEmpty(),
        check('timeSlot', 'Time slot is required').not().isEmpty()
    ], (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: errors.array()[0].msg });
        }
        next();
    }, createBooking);

router.route('/:id/status').patch(updateBookingStatus);

module.exports = router;

const Expert = require('../models/Expert');
const Booking = require('../models/Booking');

const getExperts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const { category, search } = req.query;
        let query = {};
        
        if (category && category !== 'All') {
            query.category = { $regex: category, $options: 'i' };
        }
        
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const experts = await Expert.find(query).skip(skip).limit(limit);
        const total = await Expert.countDocuments(query);

        res.json({
            experts,
            page,
            pages: Math.ceil(total / limit),
            total
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching experts' });
    }
};

const getExpertById = async (req, res) => {
    try {
        const expert = await Expert.findById(req.params.id);
        if (!expert) {
            return res.status(404).json({ error: 'Expert not found' });
        }
        
        const bookings = await Booking.find({ 
            expert: req.params.id,
            status: { $ne: 'Cancelled' }
        }).select('date timeSlot status');

        res.json({ expert, bookings });
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching expert details' });
    }
};

module.exports = { getExperts, getExpertById };

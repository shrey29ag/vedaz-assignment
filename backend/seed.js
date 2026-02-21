const mongoose = require('mongoose');
const Expert = require('./models/Expert');
const dotenv = require('dotenv');

dotenv.config();

const experts = [
    {
        name: 'John Doe',
        category: 'Technology',
        experience: 5,
        rating: 4.8,
        availableSlots: ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00']
    },
    {
        name: 'Jane Smith',
        category: 'Health',
        experience: 10,
        rating: 4.9,
        availableSlots: ['10:00', '11:00', '12:00', '14:00', '15:00', '17:00']
    },
    {
        name: 'Alice Johnson',
        category: 'Finance',
        experience: 8,
        rating: 4.7,
        availableSlots: ['09:00', '10:30', '13:00', '14:30', '16:00']
    },
    {
        name: 'Bob Brown',
        category: 'Technology',
        experience: 3,
        rating: 4.5,
        availableSlots: ['09:00', '12:00', '15:00', '18:00']
    },
    {
        name: 'Charlie Davis',
        category: 'Education',
        experience: 12,
        rating: 5.0,
        availableSlots: ['08:00', '09:00', '10:00', '11:00', '12:00']
    },
    {
        name: 'Emma Wilson',
        category: 'Health',
        experience: 6,
        rating: 4.6,
        availableSlots: ['09:00', '11:00', '13:00', '15:00']
    },
    {
        name: 'David Lee',
        category: 'Finance',
        experience: 15,
        rating: 4.8,
        availableSlots: ['10:00', '14:00', '16:00']
    }
];

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('Connected to DB for seeding');
        await Expert.deleteMany();
        await Expert.insertMany(experts);
        console.log('Experts seeded');
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });

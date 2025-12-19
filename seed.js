import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { User, Event } from './Model/model.js';

dotenv.config();

const generateSeats = (rows, cols) => {
    const seats = [];
    const rowLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    for (let r = 0; r < rows; r++) {
        for (let c = 1; c <= cols; c++) {
            seats.push({
                seatNumber: `${rowLabels[r]}${c}`,
                status: 'available'
            });
        }
    }
    return seats;
};

const movies = [
    {
        title: "Dhurandhar",
        description: "An exhilarating spy thriller featuring high-octane action sequences. Starring Ranveer Singh.",
        date: new Date('2025-10-02'), // Estimated
        location: "Chennai, Phoenix Marketcity",
        price: 300,
        image: "/src/assets/Dhurandhar.jpg",
        seats: 100,
        availableSeats: 100,
        seatLayout: generateSeats(10, 10)
    },
    {
        title: "Stephen",
        description: "A gripping drama exploring human resilience. Directed by a debutant filmmaker.",
        date: new Date('2025-12-10'),
        location: "Coimbatore, Brookefields",
        price: 200,
        image: "/src/assets/stephen.jpg",
        seats: 100,
        availableSeats: 100,
        seatLayout: generateSeats(10, 10)
    },
    {
        title: "Bison",
        description: "A raw and intense sports drama based on the life of a Kabaddi player.",
        date: new Date('2025-10-17'),
        location: "Madurai, Vishaal de Mal",
        price: 250,
        image: "/src/assets/bison.jpg",
        seats: 120,
        availableSeats: 120,
        seatLayout: generateSeats(10, 12)
    },
    {
        title: "Dude",
        description: "A hilarious comedy-drama about friendship and life's unexpected adventures.",
        date: new Date('2025-11-20'),
        location: "Salem, ARRS Multiplex",
        price: 220,
        image: "/src/assets/Dude.jpeg",
        seats: 100,
        availableSeats: 100,
        seatLayout: generateSeats(10, 10)
    },
    {
        title: "Kaantha",
        description: "A period crime drama set in the 1950s Madras, starring Dulquer Salmaan and Rana Daggubati.",
        date: new Date('2025-11-14'),
        location: "Trichy, LA Cinema",
        price: 280,
        image: "/src/assets/kaantha.jpg", // Placeholder/Generic
        seats: 150,
        availableSeats: 150,
        seatLayout: generateSeats(10, 15)
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        // Clear existing events to apply new schema
        await Event.deleteMany({});
        console.log('Cleared existing events');

        // Find or create admin
        let admin = await User.findOne({ email: 'admin@goticketz.com' });
        if (!admin) {
            console.log('Creating admin user...');
            const hashedPassword = await bcrypt.hash('admin123', 10);
            admin = new User({
                name: 'Admin User',
                email: 'admin@goticketz.com',
                password: hashedPassword,
                role: 'admin'
            });
            await admin.save();
        } else {
            console.log('Admin user found');
            if (admin.role !== 'admin') {
                admin.role = 'admin';
                await admin.save();
            }
        }

        console.log('Seeding movies...');
        for (const movie of movies) {
            await Event.create({ ...movie, createdBy: admin._id });
            console.log(`Added: ${movie.title}`);
        }

        console.log('Seeding complete');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedDB();

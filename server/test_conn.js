const mongoose = require('mongoose');
require('dotenv').config();

const testConnection = async () => {
    console.log('Attempting to connect to:', process.env.MONGODB_URI.split('@')[1]); // Log host only for safety
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000 // 5 seconds timeout
        });
        console.log('✅ Success: Connected to MongoDB Atlas');
        process.exit(0);
    } catch (err) {
        console.error('❌ Failure: Could not connect to MongoDB Atlas');
        console.error(err.message);
        process.exit(1);
    }
};

testConnection();

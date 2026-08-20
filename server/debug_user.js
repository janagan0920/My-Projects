const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const verifyUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const email = 'giri@gmail.com';
        const user = await User.findOne({ email });

        if (user) {
            console.log(`✅ User found: ${user.email}`);
            console.log(`🔑 Hashed password in DB: ${user.password}`);
        } else {
            console.log(`❌ User NOT found: ${email}`);
        }

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

verifyUser();

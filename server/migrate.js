const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const User = require('./models/User');
require('dotenv').config();

const migrateData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB for migration');

        const usersPath = path.join(__dirname, 'data', 'users.json');

        if (fs.existsSync(usersPath)) {
            const usersData = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
            console.log(`📂 Found ${usersData.length} users to migrate`);

            for (const userData of usersData) {
                const exists = await User.findOne({ email: userData.email });
                if (!exists) {
                    const newUser = new User({
                        name: userData.name,
                        email: userData.email,
                        password: userData.password,
                        age: userData.age,
                        gender: userData.gender,
                        bloodGroup: userData.bloodGroup,
                        phone: userData.phone
                    });
                    await newUser.save();
                    console.log(`✅ Migrated user: ${userData.email}`);
                } else {
                    console.log(`⏩ User already exists: ${userData.email}`);
                }
            }
        } else {
            console.log('❌ No users.json found in data folder');
        }

        console.log('🎉 Migration completed!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Migration Error:', err);
        process.exit(1);
    }
};

migrateData();

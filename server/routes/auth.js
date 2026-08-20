const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { checkConnection } = require('../utils/db');
const { readData, writeData } = require('../utils/storage');

const JWT_SECRET = process.env.JWT_SECRET || 'medasist_secret_key_123';

// Middleware to verify token
const auth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// Signup Route
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password, loginId } = req.body;

        if (checkConnection()) {
            // Check if user exists
            let user = await User.findOne({ $or: [{ email }, { loginId }] });
            if (user) {
                return res.status(400).json({ message: 'User or Login ID already exists' });
            }

            user = new User({
                name,
                email,
                password,
                loginId
            });

            // Hash Password
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);

            await user.save();

            // Create Token
            const payload = {
                user: {
                    id: user.id
                }
            };

            jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
                if (err) {
                    console.error('JWT Sign Error (Mongo Signup):', err);
                    return res.status(500).json({ message: 'Token generation failed' });
                }
                const userData = user.toObject();
                delete userData.password;
                res.json({ token, user: userData });
            });
        } else {
            // Fallback to JSON
            const users = readData('users.json');
            if (users.find(u => u.email === email || u.loginId === loginId)) {
                return res.status(400).json({ message: 'User or Login ID already exists' });
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const newUser = {
                id: Date.now().toString(),
                name,
                email,
                password: hashedPassword,
                loginId,
                age: "",
                gender: "",
                bloodGroup: "",
                phone: ""
            };

            users.push(newUser);
            writeData('users.json', users);

            const payload = {
                user: {
                    id: newUser.id
                }
            };

            jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
                if (err) {
                    console.error('JWT Sign Error (JSON Signup):', err);
                    return res.status(500).json({ message: 'Token generation failed' });
                }
                const userData = { ...newUser };
                delete userData.password;
                res.json({ token, user: userData });
            });
        }

    } catch (err) {
        console.error('SIGNUP ERROR:', err);
        res.status(500).json({ message: 'Server Error', detail: err.message });
    }
});

// Login Route
router.post('/login', async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({ message: 'Both Login ID / Email and Password are required' });
        }

        if (checkConnection()) {
            // Check User by Email or Login ID
            let user = await User.findOne({
                $or: [{ email: identifier.trim() }, { loginId: identifier.trim() }]
            });
            if (!user) {
                return res.status(404).json({ message: 'Account not found. Please verify your Login ID or Email.' });
            }

            // Check Password Match
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Incorrect password. Please enter the correct password.' });
            }

            // Return Token
            const payload = {
                user: {
                    id: user.id
                }
            };

            jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
                if (err) {
                    console.error('JWT Sign Error (Mongo Login):', err);
                    return res.status(500).json({ message: 'Token generation failed' });
                }
                const userData = user.toObject();
                delete userData.password;
                res.json({ token, user: userData });
            });
        } else {
            // Fallback to JSON file storage
            const users = readData('users.json');
            const cleanId = identifier.trim().toLowerCase();
            const user = users.find(u => 
                (u.email && u.email.toLowerCase() === cleanId) || 
                (u.loginId && u.loginId.toLowerCase() === cleanId)
            );

            if (!user) {
                return res.status(404).json({ message: 'Account not found. Please verify your Login ID or Email.' });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Incorrect password. Please enter the correct password.' });
            }

            const payload = {
                user: {
                    id: user.id
                }
            };

            jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
                if (err) {
                    console.error('JWT Sign Error (JSON Login):', err);
                    return res.status(500).json({ message: 'Token generation failed' });
                }
                const userData = { ...user };
                delete userData.password;
                res.json({ token, user: userData });
            });
        }

    } catch (err) {
        console.error('LOGIN ERROR:', err);
        res.status(500).json({ message: 'Server Error', detail: err.message });
    }
});

// @route   GET /api/auth/me
router.get('/me', auth, async (req, res) => {
    try {
        if (checkConnection()) {
            const user = await User.findById(req.user.id).select('-password');
            if (!user) return res.status(404).json({ message: 'User not found' });
            res.json(user);
        } else {
            const users = readData('users.json');
            const user = users.find(u => u.id === req.user.id);
            if (!user) return res.status(404).json({ message: 'User not found' });
            const userData = { ...user };
            delete userData.password;
            res.json(userData);
        }
    } catch (err) {
        console.error('AUTH ME ERROR:', err);
        res.status(500).json({ message: 'Server Error', detail: err.message });
    }
});

// Update Profile Route
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, age, gender, bloodGroup, phone } = req.body;

        if (checkConnection()) {
            const user = await User.findById(req.user.id);
            if (!user) return res.status(404).json({ message: 'User not found' });

            if (name) user.name = name;
            if (age) user.age = age;
            if (gender) user.gender = gender;
            if (bloodGroup) user.bloodGroup = bloodGroup;
            if (phone) user.phone = phone;

            await user.save();

            const userData = user.toObject();
            delete userData.password;

            res.json(userData);
        } else {
            const users = readData('users.json');
            const userIndex = users.findIndex(u => u.id === req.user.id);
            if (userIndex === -1) return res.status(404).json({ message: 'User not found' });

            if (name) users[userIndex].name = name;
            if (age) users[userIndex].age = age;
            if (gender) users[userIndex].gender = gender;
            if (bloodGroup) users[userIndex].bloodGroup = bloodGroup;
            if (phone) users[userIndex].phone = phone;

            writeData('users.json', users);

            const userData = { ...users[userIndex] };
            delete userData.password;

            res.json(userData);
        }

    } catch (err) {
        console.error('UPDATE PROFILE ERROR:', err);
        res.status(500).json({ message: 'Server Error', detail: err.message });
    }
});

module.exports = router;

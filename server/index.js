require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const { startScheduler } = require('./jobs/reminderScheduler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes (Mounted with and without /api prefix for Vercel Serverless compatibility)
const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');
const aiRoutes = require('./routes/ai');
const notificationRoutes = require('./routes/notifications');
const reminderRoutes = require('./routes/reminders');

app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

app.use('/api/appointments', appointmentRoutes);
app.use('/appointments', appointmentRoutes);

app.use('/api/ai', aiRoutes);
app.use('/ai', aiRoutes);

app.use('/api/notifications', notificationRoutes);
app.use('/notifications', notificationRoutes);

app.use('/api/reminders', reminderRoutes);
app.use('/reminders', reminderRoutes);

// Database Connection
if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 3000
    }).then(() => {
        console.log('✅ Connected to MongoDB Atlas');
    }).catch(err => {
        console.warn('MongoDB connection notice:', err.message);
    });
}

const path = require('path');

// Serve frontend static build in production
if (process.env.NODE_ENV === 'production' || process.env.SERVE_STATIC === 'true') {
    app.use(express.static(path.join(__dirname, '../client/dist')));
    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api')) {
            res.sendFile(path.resolve(__dirname, '../client', 'dist', 'index.html'));
        }
    });
} else {
    app.get('/', (req, res) => {
        res.send('MedAsist API Server is Running & Ready for Deployment');
    });
}

// Start Server
if (require.main === module) {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 Server running on http://127.0.0.1:${PORT}`);
    });
}

module.exports = app;

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Import route modules
const authRoutes = require('../server/routes/auth');
const appointmentRoutes = require('../server/routes/appointments');
const aiRoutes = require('../server/routes/ai');
const notificationRoutes = require('../server/routes/notifications');
const reminderRoutes = require('../server/routes/reminders');

// Dual mount routes for Vercel Serverless Function execution (/api/* and /*)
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

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'MedAsist Serverless API active' });
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'MedAsist Serverless API active' });
});

module.exports = app;

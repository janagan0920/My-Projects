const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Appointment = require('../models/Appointment');
const { checkConnection } = require('../utils/db');
const { readData, writeData } = require('../utils/storage');
const axios = require('axios');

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

// @route   POST /api/appointments
// @desc    Create a new appointment
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { date, reason, doctor, doctorRole, doctorImg, doctorColor, hospital, phone } = req.body;

        const smsContent = `[SIMULATED SMS] To: ${phone || 'User'}: Your appointment with ${doctor} is confirmed for ${date}. Tracking ID: ${Date.now().toString().slice(-6)}`;
        console.log('\x1b[36m%s\x1b[0m', '--------------------------------------------------');
        console.log('\x1b[36m%s\x1b[0m', '🔔 NOTIFICATION SERVICE');
        console.log('\x1b[36m%s\x1b[0m', smsContent);
        console.log('\x1b[36m%s\x1b[0m', '--------------------------------------------------');

        // Trigger Make.com Webhook if URL is present
        if (process.env.MAKE_WEBHOOK_URL) {
            axios.post(process.env.MAKE_WEBHOOK_URL, {
                event: 'appointment_booked',
                appointment: { date, reason, doctor, phone },
                user: req.user,
                timestamp: new Date().toISOString()
            }).catch(e => console.error('Make.com Webhook Error:', e.message));
        }

        if (checkConnection()) {
            const newAppointment = new Appointment({
                user: req.user.id,
                date,
                reason,
                doctor,
                doctorRole,
                doctorImg,
                doctorColor,
                hospital,
                phone,
                status: 'Upcoming'
            });

            const appointment = await newAppointment.save();
            res.json(appointment);
        } else {
            const appointments = readData('appointments.json');
            const newAppointment = {
                _id: Date.now().toString(),
                user: req.user.id,
                date,
                reason,
                doctor,
                doctorRole,
                doctorImg,
                doctorColor,
                hospital,
                phone,
                status: 'Upcoming',
                createdAt: new Date().toISOString()
            };
            appointments.push(newAppointment);
            writeData('appointments.json', appointments);
            res.json(newAppointment);
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error', error: err.toString() });
    }
});

// @route   GET /api/appointments
// @desc    Get all appointments for the user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        if (checkConnection()) {
            const appointments = await Appointment.find({ user: req.user.id });
            res.json(appointments);
        } else {
            const appointments = readData('appointments.json');
            const userAppointments = appointments.filter(a => a.user === req.user.id);
            res.json(userAppointments);
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error', error: err.toString() });
    }
});

// @route   PUT /api/appointments/:id
// @desc    Update appointment
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        const { date, reason, status } = req.body;

        if (checkConnection()) {
            let appointment = await Appointment.findById(req.params.id);
            if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

            // Make sure user owns appointment
            if (appointment.user.toString() !== req.user.id) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            if (date) appointment.date = date;
            if (reason) appointment.reason = reason;
            if (status) appointment.status = status;

            await appointment.save();
            res.json(appointment);
        } else {
            const appointments = readData('appointments.json');
            const appointmentIndex = appointments.findIndex(a => a._id === req.params.id);
            if (appointmentIndex === -1) return res.status(404).json({ message: 'Appointment not found' });

            if (appointments[appointmentIndex].user !== req.user.id) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            if (date) appointments[appointmentIndex].date = date;
            if (reason) appointments[appointmentIndex].reason = reason;
            if (status) appointments[appointmentIndex].status = status;

            writeData('appointments.json', appointments);
            res.json(appointments[appointmentIndex]);
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error', error: err.toString() });
    }
});

// @route   DELETE /api/appointments/:id
// @desc    Delete appointment
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        if (checkConnection()) {
            let appointment = await Appointment.findById(req.params.id);
            if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

            // Make sure user owns appointment
            if (appointment.user.toString() !== req.user.id) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            await Appointment.findByIdAndDelete(req.params.id);
            res.json({ message: 'Appointment removed' });
        } else {
            const appointments = readData('appointments.json');
            const appointmentIndex = appointments.findIndex(a => a._id === req.params.id);
            if (appointmentIndex === -1) return res.status(404).json({ message: 'Appointment not found' });

            if (appointments[appointmentIndex].user !== req.user.id) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            appointments.splice(appointmentIndex, 1);
            writeData('appointments.json', appointments);
            res.json({ message: 'Appointment removed' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error', error: err.toString() });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Reminder = require('../models/Reminder');
const { isValidE164 } = require('../services/smsService');

// @route   GET /api/reminders
// @desc    Get all medication reminders
// @access  Public
router.get('/', async (req, res) => {
    try {
        const reminders = await Reminder.find().sort({ createdAt: -1 });
        res.json(reminders);
    } catch (err) {
        console.error('Error fetching reminders:', err);
        res.status(500).json({ message: 'Failed to fetch reminders', error: err.message });
    }
});

// @route   POST /api/reminders
// @desc    Create a new medication reminder
// @access  Public
router.post('/', async (req, res) => {
    try {
        const { medicineName, dosage, reminderTime, phoneNumber, smsEnabled, foodNotes, instructions, status, color } = req.body;

        if (!medicineName || !dosage || !reminderTime) {
            return res.status(400).json({ message: 'Medicine name, dosage, and reminder time are required.' });
        }

        const phone = phoneNumber ? phoneNumber.replace(/\s+/g, '') : '+919876543210';

        const newReminder = new Reminder({
            medicineName,
            dosage,
            reminderTime,
            phoneNumber: phone,
            smsEnabled: smsEnabled !== undefined ? smsEnabled : true,
            foodNotes: foodNotes || instructions || 'Take after food',
            status: status || 'pending',
            color: color || '#06b6d4',
            timezone: 'Asia/Kolkata'
        });

        const saved = await newReminder.save();
        res.status(201).json(saved);
    } catch (err) {
        console.error('Error creating reminder:', err);
        res.status(500).json({ message: 'Failed to create reminder', error: err.message });
    }
});

// @route   PUT /api/reminders/:id
// @desc    Update a medication reminder
// @access  Public
router.put('/:id', async (req, res) => {
    try {
        const updated = await Reminder.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        if (!updated) {
            return res.status(404).json({ message: 'Reminder not found' });
        }
        res.json(updated);
    } catch (err) {
        console.error('Error updating reminder:', err);
        res.status(500).json({ message: 'Failed to update reminder', error: err.message });
    }
});

// @route   DELETE /api/reminders/:id
// @desc    Delete a medication reminder
// @access  Public
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Reminder.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Reminder not found' });
        }
        res.json({ success: true, message: 'Reminder deleted successfully', id: req.params.id });
    } catch (err) {
        console.error('Error deleting reminder:', err);
        res.status(500).json({ message: 'Failed to delete reminder', error: err.message });
    }
});

module.exports = router;

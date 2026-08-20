const mongoose = require('mongoose');

const ReminderSchema = new mongoose.Schema({
    userId: {
        type: String,
        default: 'guest'
    },
    patientName: {
        type: String,
        default: 'Patient'
    },
    medicineName: {
        type: String,
        required: true,
        trim: true
    },
    dosage: {
        type: String,
        required: true,
        trim: true
    },
    reminderTime: {
        type: String,
        required: true,
        trim: true
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true
    },
    smsEnabled: {
        type: Boolean,
        default: true
    },
    foodNotes: {
        type: String,
        default: 'Take after food'
    },
    status: {
        type: String,
        enum: ['pending', 'taken'],
        default: 'pending'
    },
    color: {
        type: String,
        default: '#06b6d4'
    },
    timezone: {
        type: String,
        default: 'Asia/Kolkata'
    },
    lastSentAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Reminder', ReminderSchema);

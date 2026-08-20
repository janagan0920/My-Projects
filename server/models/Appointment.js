const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    },
    doctor: {
        type: String,
        required: true
    },
    doctorRole: { type: String },
    doctorImg: { type: String },
    doctorColor: { type: String },
    hospital: { type: String },
    date: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    phone: {
        type: String
    },
    status: {
        type: String,
        default: 'Upcoming'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Appointment', AppointmentSchema);

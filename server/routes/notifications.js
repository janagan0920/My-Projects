const express = require('express');
const router = express.Router();
const smsService = require('../services/smsService');

// @route   GET /api/notifications/sms-status
// @desc    Diagnostic endpoint safely reporting SMS Gateway configuration status
// @access  Public
router.get('/sms-status', (req, res) => {
    try {
        const statusInfo = smsService.getSmsStatus();
        return res.json(statusInfo);
    } catch (err) {
        return res.status(500).json({
            configured: false,
            error: err.message
        });
    }
});

// @route   POST /api/notifications/send-sms
// @desc    Send an SMS medication reminder to a registered Indian profile mobile number
// @access  Public
router.post('/send-sms', async (req, res) => {
    try {
        const { phoneNumber, phone, patientName, medicineName, dosage, instructions, body } = req.body;
        const targetPhone = phoneNumber || phone;

        if (!targetPhone) {
            return res.status(400).json({
                success: false,
                message: 'phoneNumber is required. Example: "8667524331" or "+918667524331"'
            });
        }

        if (!medicineName && !body) {
            return res.status(400).json({
                success: false,
                message: 'medicineName is required. Example: "Paracetamol"'
            });
        }

        if (!smsService.isValidIndianMobile(targetPhone)) {
            return res.status(400).json({
                success: false,
                message: `Invalid Indian mobile number: "${targetPhone}". Must be a 10-digit mobile number (e.g. 8667524331 or +918667524331).`
            });
        }

        const patient = patientName || 'Patient';
        const medName = medicineName || 'Paracetamol';
        const medDosage = dosage || '500mg';
        const medNotes = instructions || body || 'Take after food';

        const result = await smsService.sendMedicationSMS({
            phoneNumber: targetPhone,
            patientName: patient,
            medicineName: medName,
            dosage: medDosage,
            instructions: medNotes
        });

        return res.status(200).json({
            success: true,
            message: result.message || 'SMS notification sent successfully',
            provider: result.provider || 'Fast2SMS Quick Gateway',
            recipient: result.recipient
        });

    } catch (err) {
        const httpStatus = err.status || 500;
        return res.status(httpStatus).json({
            success: false,
            message: err.message || 'Failed to send SMS medication reminder',
            advice: err.advice || null
        });
    }
});

module.exports = router;

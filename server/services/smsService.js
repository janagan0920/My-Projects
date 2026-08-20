const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env'), override: true });
const axios = require('axios');

/**
 * Fast2SMS & Webhook Gateway Service for MedAsist
 * Simple, Instant Indian SMS Dispatch for Registered Profile Numbers (+91)
 * No DLT Registration or Complex Entity Setup Required!
 */

/**
 * Normalizes 10-digit Indian phone numbers (e.g. "+918667524331" -> "8667524331")
 */
const format10DigitPhone = (phone) => {
    if (!phone) return '';
    let clean = phone.trim().replace(/[\s\-\(\)\+]/g, '');
    if (clean.length === 12 && clean.startsWith('91')) {
        clean = clean.slice(2);
    }
    return clean;
};

/**
 * Validates Indian 10-digit mobile number format
 */
const isValidIndianMobile = (phone) => {
    if (!phone) return false;
    const clean = format10DigitPhone(phone);
    return /^[6-9]\d{9}$/.test(clean);
};

/**
 * Formats a clean medicine reminder message string
 */
const formatReminderMessage = (patientName, medicineName, dosage, instructions) => {
    const patient = patientName || 'Patient';
    const med = medicineName || 'Paracetamol';
    const dose = dosage || '500mg';
    const notes = instructions || 'Take after food';
    return `💊 MedAsist Medicine Reminder\n\nHello ${patient},\nTime to take your medicine:\n${med} - ${dose}\nInstructions: ${notes}\n\nPlease mark your dose as taken in MedAsist.`;
};

/**
 * Diagnostic Helper: Returns simple status without exposing secrets
 */
const getSmsStatus = () => {
    const fast2smsKey = (process.env.FAST2SMS_API_KEY || '').trim();
    const webhookUrl = (process.env.MAKE_WEBHOOK_URL || '').trim();

    const hasFast2SMS = fast2smsKey.length > 0;
    const hasWebhook = webhookUrl.length > 0;

    let maskedFastKey = 'Not Configured';
    if (hasFast2SMS) {
        maskedFastKey = fast2smsKey.length > 6 ? `${fast2smsKey.substring(0, 4)}******${fast2smsKey.substring(fast2smsKey.length - 2)}` : 'Configured';
    }

    return {
        configured: hasFast2SMS || hasWebhook,
        provider: hasFast2SMS ? 'Fast2SMS Quick Gateway (India)' : (hasWebhook ? 'MedAsist Webhook Gateway' : 'None'),
        hasFast2SMS,
        hasWebhook,
        maskedFastKey,
        status: (hasFast2SMS || hasWebhook)
            ? 'Simple SMS Gateway ready'
            : 'SMS Gateway unconfigured. Please add FAST2SMS_API_KEY to server/.env'
    };
};

/**
 * Core Send Medication SMS Function
 * @param {Object} params - { phoneNumber, patientName, medicineName, dosage, instructions, body }
 */
const sendMedicationSMS = async ({ phoneNumber, patientName, medicineName, dosage, instructions, body }) => {
    const mobile10Digit = format10DigitPhone(phoneNumber);

    if (!mobile10Digit || !isValidIndianMobile(mobile10Digit)) {
        throw {
            status: 400,
            code: 'INVALID_PHONE_FORMAT',
            message: `Invalid mobile number: "${phoneNumber}". Please enter a valid 10-digit Indian mobile number (e.g., 8667524331 or +918667524331).`
        };
    }

    const messageText = body || formatReminderMessage(patientName, medicineName, dosage, instructions);
    const fast2smsKey = (process.env.FAST2SMS_API_KEY || '').trim();
    const webhookUrl = (process.env.MAKE_WEBHOOK_URL || '').trim();

    console.log(`📱 [SMS DISPATCH INITIATED] To: +91${mobile10Digit} | Message: ${medicineName || 'Reminder'}`);

    // METHOD 1: Fast2SMS Quick SMS Route (If FAST2SMS_API_KEY is configured in server/.env)
    if (fast2smsKey) {
        try {
            const response = await axios.post(
                'https://www.fast2sms.com/dev/bulkV2',
                {
                    route: 'q',
                    message: messageText,
                    language: 'english',
                    flash: 0,
                    numbers: mobile10Digit
                },
                {
                    headers: {
                        'authorization': fast2smsKey,
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }
            );

            console.log(`✅ [FAST2SMS SUCCESS] Sent to +91${mobile10Digit}:`, response.data);

            return {
                success: true,
                provider: 'Fast2SMS Quick Gateway',
                message: 'SMS notification sent successfully to your mobile number',
                data: response.data,
                recipient: '+91' + mobile10Digit
            };
        } catch (fErr) {
            console.error('⚠️ [FAST2SMS API ERROR]:', fErr.response ? fErr.response.data : fErr.message);
            // Fallthrough to Method 2 (Webhook)
        }
    }

    // METHOD 2: Webhook Gateway Fallback (Make.com or Custom Gateway)
    if (webhookUrl) {
        try {
            const response = await axios.post(webhookUrl, {
                phone: '+91' + mobile10Digit,
                patientName: patientName || 'Patient',
                medicineName: medicineName || 'Paracetamol',
                dosage: dosage || '500mg',
                instructions: instructions || 'Take after food',
                message: messageText
            }, { timeout: 10000 });

            console.log(`✅ [WEBHOOK SMS SUCCESS] Sent to +91${mobile10Digit}:`, response.status);

            return {
                success: true,
                provider: 'MedAsist Webhook Gateway',
                message: 'SMS notification dispatched successfully to your profile number',
                recipient: '+91' + mobile10Digit
            };
        } catch (wErr) {
            console.error('❌ [WEBHOOK SMS ERROR]:', wErr.message);
        }
    }

    // If neither key is configured
    throw {
        status: 400,
        code: 'CONFIG_MISSING',
        message: 'No SMS Gateway configuration found in server/.env.',
        advice: 'Add FAST2SMS_API_KEY to server/.env to send free Quick SMS to your phone instantly.'
    };
};

module.exports = {
    sendMedicationSMS,
    getSmsStatus,
    format10DigitPhone,
    isValidIndianMobile
};

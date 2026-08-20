const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const smsService = require('../services/smsService');

/**
 * Helper: Get current time formatted in Asia/Kolkata timezone
 */
const getKolkataTimeComponents = () => {
    const now = new Date();
    const kolkataString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
    const kolkataDate = new Date(kolkataString);

    const hours24 = kolkataDate.getHours();
    const minutes = kolkataDate.getMinutes();

    const strMinutes = minutes < 10 ? '0' + minutes : '' + minutes;

    // 24h format "14:30"
    const strHours24 = hours24 < 10 ? '0' + hours24 : '' + hours24;
    const time24 = `${strHours24}:${strMinutes}`;

    // 12h format "02:30 PM"
    const ampm = hours24 >= 12 ? 'PM' : 'AM';
    let hours12 = hours24 % 12;
    hours12 = hours12 ? hours12 : 12;
    const strHours12 = hours12 < 10 ? '0' + hours12 : '' + hours12;
    const time12 = `${strHours12}:${strMinutes} ${ampm}`;

    return { time24, time12, kolkataDate };
};

/**
 * Checks if a reminder was already sent within the last 2 minutes
 */
const wasSentRecently = (lastSentAt) => {
    if (!lastSentAt) return false;
    const nowMs = Date.now();
    const lastMs = new Date(lastSentAt).getTime();
    const diffSeconds = (nowMs - lastMs) / 1000;
    return diffSeconds < 120; // 2 minutes threshold
};

/**
 * Starts the Node-Cron background scheduler
 */
const startScheduler = () => {
    console.log('⏰ [SCHEDULER] Initializing MedAsist Reminder Scheduler (Asia/Kolkata timezone)...');

    // Cron pattern: Every minute
    cron.schedule('* * * * *', async () => {
        const { time24, time12, kolkataDate } = getKolkataTimeComponents();

        try {
            // Find all enabled reminders from MongoDB database
            const activeReminders = await Reminder.find({ smsEnabled: true });

            if (!activeReminders || activeReminders.length === 0) {
                return;
            }

            for (const reminder of activeReminders) {
                const remTime = (reminder.reminderTime || '').trim().toUpperCase();
                const match24 = remTime === time24.toUpperCase();
                const match12 = remTime === time12.toUpperCase();

                // Check if current minute matches reminder time
                if (match24 || match12) {
                    // Duplicate Protection: check lastSentAt timestamp
                    if (wasSentRecently(reminder.lastSentAt)) {
                        continue;
                    }

                    console.log(`⏰ [DUE REMINDER FOUND] "${reminder.medicineName}" scheduled for ${reminder.reminderTime} | Recipient: ${reminder.phoneNumber}`);

                    try {
                        // Send SMS alert via MSG91 SMS Gateway
                        await smsService.sendMedicationSMS({
                            phoneNumber: reminder.phoneNumber,
                            patientName: reminder.patientName || 'Patient',
                            medicineName: reminder.medicineName,
                            dosage: reminder.dosage,
                            instructions: reminder.foodNotes || 'Take after food'
                        });

                        // Update lastSentAt in database to prevent duplicate sending
                        reminder.lastSentAt = new Date();
                        await reminder.save();

                        console.log(`✅ [SCHEDULER SUCCESS] Processed reminder ID ${reminder._id} for ${reminder.medicineName}`);
                    } catch (smsErr) {
                        console.error(`❌ [SCHEDULER SMS ERROR] Failed sending SMS for reminder ID ${reminder._id}:`, smsErr.message);
                    }
                }
            }
        } catch (dbErr) {
            console.error('❌ [SCHEDULER DB ERROR] Query failed:', dbErr.message);
        }
    });
};

module.exports = {
    startScheduler,
    getKolkataTimeComponents
};

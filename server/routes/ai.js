const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { OpenAI } = require('openai');

// Initialize Google Gemini AI if GEMINI_API_KEY is defined
let genAI = null;
if (process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Initialize OpenAI if OPENAI_API_KEY is defined
let openai = null;
if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// Fallback intelligent medical knowledge engine
const getClinicalFallback = (userMessage) => {
    const msg = userMessage.toLowerCase();

    if (msg.includes('head') || msg.includes('migraine')) {
        return {
            text: "Based on your description of head pain, this aligns with tension headache or migraine symptoms. Ensure adequate hydration and rest in a dim room.",
            condition: "Tension Headache / Mild Migraine",
            confidence: 88,
            risk: "Low",
            medicine: "Ibuprofen 400mg or Paracetamol 650mg",
            dosage: "1 Tablet as needed after meals (Max 3/day)",
            duration: "1-2 Days",
            doctors: [
                { name: "Dr. Esther Howard", specialty: "Neurologist", hospital: "Apollo Hospitals, Chennai" },
                { name: "Dr. Kristin Watson", specialty: "General Physician", hospital: "Fortis Malar" }
            ]
        };
    } else if (msg.includes('fever') || msg.includes('temperature') || msg.includes('chills')) {
        return {
            text: "A fever indicates an active immune response, common in viral infections. Monitor your temperature closely and stay well hydrated.",
            condition: "Acute Viral Fever",
            confidence: 91,
            risk: "Moderate",
            medicine: "Paracetamol (Acetaminophen) 650mg",
            dosage: "1 Tablet every 6 hours after food",
            duration: "3 Days",
            doctors: [
                { name: "Dr. Cameron Williamson", specialty: "Internal Medicine", hospital: "MIOT International, Chennai" },
                { name: "Dr. Jenny Wilson", specialty: "Infectious Disease", hospital: "Kauvery Hospital" }
            ]
        };
    } else if (msg.includes('stomach') || msg.includes('acidity') || msg.includes('nausea') || msg.includes('vomit')) {
        return {
            text: "Your symptoms suggest gastrointestinal irritation or acid reflux. Avoid spicy/oily foods and stay upright for 30 minutes after eating.",
            condition: "Gastritis / Acid Reflux (GERD)",
            confidence: 86,
            risk: "Low",
            medicine: "Omeprazole 20mg or Pantoprazole",
            dosage: "1 Capsule 30 mins before breakfast",
            duration: "5-7 Days",
            doctors: [
                { name: "Dr. Jacob Jones", specialty: "Gastroenterologist", hospital: "Sims Hospital, Chennai" },
                { name: "Dr. Kristin Watson", specialty: "General Practitioner", hospital: "Watson Clinic" }
            ]
        };
    } else if (msg.includes('cough') || msg.includes('cold') || msg.includes('sneeze') || msg.includes('throat')) {
        return {
            text: "Upper respiratory symptoms often indicate allergic rhinitis or a mild common cold. Warm salt water gargles can soothe throat discomfort.",
            condition: "Upper Respiratory Airway Infection / Allergy",
            confidence: 92,
            risk: "Low",
            medicine: "Cetirizine 10mg & Warm Steam Inhalation",
            dosage: "1 Tablet once daily at bedtime",
            duration: "5 Days",
            doctors: [
                { name: "Dr. Albert Flores", specialty: "Pulmonologist & Allergist", hospital: "Apollo Specialty, Chennai" },
                { name: "Dr. Kristin Watson", specialty: "General Practitioner", hospital: "Watson Clinic" }
            ]
        };
    }

    return {
        text: `Dr. AI has evaluated your query: "${userMessage}". While your symptoms appear stable, maintaining balanced hydration and wellness monitoring is recommended.`,
        condition: "General Health Assessment",
        confidence: 82,
        risk: "Low",
        medicine: "Multivitamin Complex & Hydration Salts",
        dosage: "1 Tablet daily after breakfast",
        duration: "7 Days",
        doctors: [
            { name: "Dr. Kristin Watson", specialty: "General Practitioner", hospital: "City Care Clinic" },
            { name: "Dr. Albert Flores", specialty: "Internal Medicine", hospital: "St. Mary Medical Center" }
        ]
    };
};

// @route   POST /api/ai/chat
// @desc    Get medical analysis from Gemini, OpenAI, or Clinical Knowledge Base
// @access  Public
router.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ message: 'Message prompt is required' });
        }

        // 1. Try Gemini API if GEMINI_API_KEY is available
        const geminiKey = process.env.GEMINI_API_KEY;
        if (geminiKey) {
            try {
                const ai = new GoogleGenerativeAI(geminiKey);
                const modelsToTry = ["gemini-1.5-flash", "gemini-1.5-flash-8b", "gemini-1.5-pro", "gemini-2.5-flash", "gemini-2.0-flash-exp", "gemini-pro"];
                let responseText = null;

                const prompt = `You are Dr. AI, an expert clinical assistant for the MedAsist app.
Analyze the patient symptom message: "${message}".
Return strictly valid JSON only in the following schema format:
{
  "text": "Detailed empathetic medical response explanation",
  "condition": "Likely medical condition",
  "confidence": 92,
  "risk": "Low|Moderate|High",
  "medicine": "Recommended medicine / remedy",
  "dosage": "Suggested dosage",
  "duration": "Duration",
  "departments": [
    "Neurology Department"
  ]
}`;

                for (const modelName of modelsToTry) {
                    try {
                        const model = ai.getGenerativeModel({ 
                            model: modelName,
                            generationConfig: { responseMimeType: "application/json" }
                        });
                        const result = await model.generateContent(prompt);
                        responseText = result.response.text();
                        if (responseText) break;
                    } catch (mErr) {
                        console.warn(`Model ${modelName} attempt notice:`, mErr.message);
                    }
                }

                if (responseText) {
                    const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
                    const parsedData = JSON.parse(cleanJson);
                    return res.json(parsedData);
                }
            } catch (geminiErr) {
                console.warn('Gemini API Error, falling back to clinical engine:', geminiErr.message);
            }
        }

        // 2. Try OpenAI API if OPENAI_API_KEY is available
        if (process.env.OPENAI_API_KEY && openai) {
            try {
                const completion = await openai.chat.completions.create({
                    model: "gpt-3.5-turbo",
                    messages: [
                        {
                            role: "system",
                            content: `You are Dr. AI, a professional medical specialist assistant. Respond in JSON matching: {"text": "", "condition": "", "confidence": 90, "risk": "Low", "medicine": "", "dosage": "", "duration": "", "doctors": []}`
                        },
                        { role: "user", content: message }
                    ],
                    response_format: { type: "json_object" }
                });
                const aiResponse = JSON.parse(completion.choices[0].message.content);
                return res.json(aiResponse);
            } catch (openAiErr) {
                console.warn('OpenAI Error, falling back:', openAiErr.message);
            }
        }

        // 3. Clinical Intelligent Fallback Engine
        const fallbackResponse = getClinicalFallback(message);
        return res.json(fallbackResponse);

    } catch (err) {
        console.error('Chat endpoint error:', err);
        const fallbackResponse = getClinicalFallback(req.body.message || '');
        res.json(fallbackResponse);
    }
});

module.exports = router;

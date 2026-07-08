const express = require('express');
const { GoogleGenAI } = require('@google/genai'); // ה-SDK הרשמי והמהיר
const fs = require('fs');

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/gemini-chat', async (req, res) => {
    try {
        // 1. קבלת קובץ השמע שנשלח מימות המשיח
        const audioPath = req.files.audio.path; 
        const audioBuffer = fs.readFileSync(audioPath);

        // 2. שליחה ישירה של קובץ השמע ל-Gemini Flash (הדגם המהיר ביותר)
        const response = await ai.models.generateContent({
            model: 'gemini-1.5-flash', // או דגם חדיש יותר כמו gemini-2.0-flash
            contents: [
                {
                    inlineData: {
                        mimeType: "audio/wav",
                        data: audioBuffer.toString("base64")
                    }
                },
                "ענה בקצרה ובתמציתיות בעברית בהתאם לשמע שקיבלת."
            ],
        });

        const textResponse = response.text;

        // 3. שליחת הטקסט למנוע TTS (טקסט לקול) מהיר
        const audioUrl = await convertTextToSpeech(textResponse); 

        // 4. החזרת פקודה לימות המשיח להשמיע את הקובץ ולחזור לשלוחה
        res.send(`play_and_return=${audioUrl}`);

    } catch (error) {
        console.error(error);
        res.send(`play_and_return=https://your-domain.com/error.wav`);
    }
});
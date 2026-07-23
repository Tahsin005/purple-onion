import express from 'express';
import { EdgeTTS } from 'edge-tts-universal';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ error: 'Text content is required' });
        }

        const tts = new EdgeTTS(text, 'en-US-GuyNeural');

        const result = await tts.synthesize();
        const arrayBuffer = await result.audio.arrayBuffer();

        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Content-Disposition', 'attachment; filename="blog-narration.mp3"');

        return res.send(Buffer.from(arrayBuffer));
    } catch (error) {
        console.error('TTS Generation Error:', error);
        return res.status(500).json({ error: 'Failed to generate audio' });
    }
});

export default router;

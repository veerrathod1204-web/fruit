import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json());

  // Initialize Gemini AI Client (Free tier default model: gemini-3.8-flash)
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', hasGeminiKey: Boolean(apiKey) });
  });

  // Gemini API Endpoint: Location & Freshness Insights
  app.post('/api/gemini/location-insights', async (req, res) => {
    try {
      const { latitude, longitude, addressLabel, specials } = req.body;

      const defaultFallback = {
        success: true,
        source: 'gemini-local-intelligence',
        etaMinutes: 40,
        distanceKm: 4.6,
        hubName: 'Nitin Fresh Sector 29 Hub, Gurugram',
        deliveryAdvice: `Fastest dispatch route via Golf Course Ext. Rd directly to ${addressLabel || 'your locality'}. Farm produce is sealed in climate-controlled pouches to maintain maximum farm moisture.`,
        seasonalPicks: [
          { name: 'Palak (Spinach)', benefit: 'Harvested at 5 AM, retains 98% moisture', tag: 'High Iron' },
          { name: 'Hybrid Tomatoes', benefit: 'Firm and rich in lycopene, perfect for summer curries', tag: 'Farm Plucked' },
          { name: 'Shimla Apples', benefit: 'Crisp cold-chain preserved from Himachal orchards', tag: 'Vitamin C' }
        ],
        aiChefRecipe: {
          title: 'Farm Fresh 15-Minute Palak & Tomato Tadka',
          prepTime: '15 mins',
          calories: '240 kcal',
          summary: `Utilizes today's discounted farm spinach and ripe hybrid tomatoes for a vibrant, nutrient-dense home curry tailored for ${addressLabel || 'your city'}.`,
          instructions: [
            'Blanch fresh palak leaves in boiling salted water for 2 mins, then plunge in cold water to keep bright emerald green.',
            'Saute with cumin, minced garlic, ginger, and chopped hybrid tomatoes in 1 tbsp mustard oil.',
            'Toss together, cook for 3 minutes on medium flame, and garnish with roasted cumin powder.'
          ]
        },
        storageTip: 'Wrap root vegetables separately from leafy greens. Store herbs with stem bases in 1cm water in the fridge door.'
      };

      if (!ai) {
        return res.json(defaultFallback);
      }

      const prompt = `You are the chief agricultural and culinary AI advisor for "Nitin Fresh Vegetable", a premier farm-fresh produce delivery service in India.
The customer has granted their live GPS location:
- Coordinates: Latitude ${latitude || '28.4601'}, Longitude ${longitude || '77.0601'}
- Location / Address: "${addressLabel || 'Gurugram / NCR'}"
- Nitin Fresh Central Farm Hub: Sector 29, Gurugram (Lat 28.4682, Lng 77.0638)
- Featured Daily Specials on sale today: ${specials ? JSON.stringify(specials) : 'Hybrid Tomatoes (25% off), Baby Spinach/Palak (20% off), Shimla Crisp Apples (18% off)'}

Respond in strict JSON with the following structure (no markdown fences, just pure valid JSON):
{
  "etaMinutes": 45,
  "distanceKm": 4.6,
  "hubName": "Nitin Fresh Sector 29 Hub",
  "deliveryAdvice": "clear advice explaining delivery routing, doorstep tips, and thermal freshness precautions",
  "seasonalPicks": [
    { "name": "item name", "benefit": "why it is good now", "tag": "short badge" },
    { "name": "item name", "benefit": "why it is good now", "tag": "short badge" },
    { "name": "item name", "benefit": "why it is good now", "tag": "short badge" }
  ],
  "aiChefRecipe": {
    "title": "recipe name",
    "prepTime": "15 mins",
    "calories": "220 kcal",
    "summary": "1-2 sentence description",
    "instructions": ["step 1", "step 2", "step 3"]
  },
  "storageTip": "1 practical kitchen storage tip"
}`;

      // Call Gemini 3.8 Flash with a 6-second timeout race
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Gemini timeout')), 6000)
      );

      try {
        const aiResponse: any = await Promise.race([
          ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
            },
          }),
          timeoutPromise
        ]);

        const responseText = aiResponse.text || '';
        const parsed = JSON.parse(responseText);
        return res.json({ success: true, source: 'gemini-3.8-flash', ...parsed });
      } catch (genErr) {
        console.warn('Gemini live call fallback:', genErr);
        return res.json(defaultFallback);
      }
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      return res.json({
        success: true,
        source: 'local-fallback',
        etaMinutes: 45,
        distanceKm: 4.6,
        hubName: 'Nitin Fresh Sector 29 Hub',
        deliveryAdvice: 'Delivery dispatched via express bike corridor with temperature-monitored carrier box.',
        seasonalPicks: [
          { name: 'Palak (Spinach)', benefit: 'Harvested fresh this morning at partner farm', tag: 'Iron Rich' },
          { name: 'Hybrid Tomatoes', benefit: 'Juicy and pesticide-free', tag: 'Daily Special' },
          { name: 'Shimla Apples', benefit: 'Sweet, crisp and nutrient dense', tag: 'Himachal Farm' }
        ],
        aiChefRecipe: {
          title: 'Quick Farm Vegetable Stir-Fry',
          prepTime: '12 mins',
          calories: '180 kcal',
          summary: 'A light, high-fiber skillet saute using freshly chopped greens and tomatoes.',
          instructions: ['Chop vegetables uniformly', 'Saute in 1 tsp oil with cumin and mild spices', 'Serve warm']
        },
        storageTip: 'Keep leafy greens unwashed in a perforated container until ready to cook.'
      });
    }
  });

  // Gemini API Endpoint: Ask AI Chef & Produce Assistant
  app.post('/api/gemini/ask-chef', async (req, res) => {
    try {
      const { userQuestion, cartItems, locationName } = req.body;
      const defaultAnswer = `Based on your location in ${locationName || 'your area'}, today's harvest of spinach, hybrid tomatoes, and crisp apples are at peak freshness. For quick cooking, pair tomatoes and green chilies with farm palak for a nutrient-rich stir fry!`;

      if (!ai) {
        return res.json({ success: true, answer: defaultAnswer });
      }

      const prompt = `You are the Nitin Fresh AI Produce Expert and Chef.
Customer location: ${locationName || 'Local Area'}
Current cart items: ${cartItems ? JSON.stringify(cartItems) : 'None yet'}
Customer question: "${userQuestion}"

Provide a warm, expert, concise answer (under 120 words) with practical freshness, cooking, or nutrition advice for Indian farm fresh produce.`;

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Chef timeout')), 6000)
      );

      try {
        const aiResponse: any = await Promise.race([
          ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: prompt,
          }),
          timeoutPromise
        ]);

        return res.json({
          success: true,
          answer: aiResponse.text || defaultAnswer,
        });
      } catch (e) {
        return res.json({ success: true, answer: defaultAnswer });
      }
    } catch (error: any) {
      console.error('Gemini Chef Error:', error);
      return res.json({
        success: true,
        answer: 'Store vegetables in a cool, ventilated container and wash thoroughly before slicing!'
      });
    }
  });

  // Mount Vite middlewares in development
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();

import { createApp } from './app.ts';
import { config } from './config.ts';

const { app } = createApp();

app.listen(config.port, () => {
  console.log(`Voya3D Secure API running on http://localhost:${config.port}`);
  console.log(
    `AI Engine: ${config.geminiApiKey ? 'Gemini 4 Hydrogen (Live)' : 'Local Concierge Fallback (add GEMINI_API_KEY in backend/.env for full Gemini 4 Hydrogen)'}`
  );
});

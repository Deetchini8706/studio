import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

const googleAiPlugin = process.env.GEMINI_API_KEY ? googleAI() : undefined;
const plugins = googleAiPlugin ? [googleAiPlugin] : [];

export const ai = genkit({
  plugins: plugins,
  model: 'googleai/gemini-2.5-flash',
});

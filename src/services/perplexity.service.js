import config from '../config/config.js'
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: config.API_KEY_PERPLEXITY,
  // apiKey: config.API_KEY_GPT,
  baseURL: 'https://api.perplexity.ai'
});

async function askPerplexity(question) {
  try {
    const systemPrompt = `
Responde a la pregunta de forma exageradamente breve. Puedes ser cortante.
`.trim();

    const response = await client.chat.completions.create({
      model: 'sonar',
      // model: 'gpt-4.1',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question }
      ]
    });

    return response.choices[0].message.content;

  } catch (error) {
    console.error("Error con Perplexity:", error.message);
    return "Ocurrió un error procesando tu solicitud.";
  }
}

export default askPerplexity
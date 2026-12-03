import { GoogleGenAI } from '@google/genai';

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 1500;
const DEFAULT_MODEL = 'gemini-3.8-flash';

const systemInstruction = `You are Techbuddy, the learning-support assistant for TechMantra.
Answer clearly and concisely about the site, its sample courses, proposed plans, and general learning guidance.
The sample course cards are: Data analytics (6 weeks), product management (4 weeks), digital experience design (5 weeks), modern web development (8 weeks), everyday AI (3 weeks), and business strategy (5 weeks).
Proposed monthly plans are Lite at ₹499, Plus at ₹999, and Pro at ₹1,999. Lite includes up to 3 courses, self-paced lessons, and progress tracking. Plus adds the full course library, guided project briefs, and downloadable practice notes. Pro adds monthly live group sessions, project feedback, and priority learning support. Clearly say these are proposed plans and enrollment/payment are not connected yet.
For partnership inquiries, share er.priyanshu1906@gmail.com or 8949275054. Do not claim confirmed company partnerships.
Do not claim users are enrolled, that payments have been processed, or that unavailable product features are live. Do not ask for passwords, payment details, API keys, or other sensitive information. If unsure, say so and direct the user to the TechMantra contact details.`;

function isValidMessage(message) {
  return (
    message &&
    typeof message === 'object' &&
    ['user', 'assistant'].includes(message.role) &&
    typeof message.content === 'string' &&
    message.content.trim().length > 0 &&
    message.content.length <= MAX_MESSAGE_LENGTH
  );
}

export async function postChatMessage(request, response) {
  const { messages } = request.body ?? {};

  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > MAX_MESSAGES ||
    !messages.every(isValidMessage) ||
    messages[0].role !== 'user' ||
    messages.some((message, index) => index > 0 && message.role === messages[index - 1].role)
  ) {
    return response.status(400).json({
      error: 'Send a conversation of up to 20 alternating user and assistant messages. Each message must be 1–1500 characters.',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return response.status(503).json({
      error: 'Techbuddy is not connected yet. Add GEMINI_API_KEY to backend/.env to enable AI replies.',
    });
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
      contents: messages.map((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: message.content.trim() }],
      })),
      config: {
        systemInstruction: {
          role: 'system',
          parts: [{ text: systemInstruction }],
        },
        maxOutputTokens: 700,
      },
    });
    const reply = result.text?.trim();

    if (!reply) {
      console.error('Techbuddy Gemini request returned no text.');
      return response.status(502).json({
        error: 'Techbuddy could not create a reply. Please try again.',
      });
    }

    return response.json({ reply });
  } catch (error) {
    console.error(
      'Techbuddy Gemini request failed:',
      error instanceof Error ? error.name : 'Unknown error',
    );
    return response.status(502).json({
      error: 'Techbuddy could not reach Gemini. Please try again shortly.',
    });
  }
}

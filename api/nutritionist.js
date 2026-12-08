/**
 * NutriCalix AI Nutritionist — Vercel serverless proxy.
 *
 * POST /api/nutritionist  { "question": "..." }
 *   -> 200 { "answer": "..." }
 *   -> 200 { "answer": "You can only ask nutrients-related questions here.", "declined": true }
 *   -> 405 / 400 / 502 / 503 { "error": "..." }
 *
 * The Google Gemini API key is read from the GEMINI_API_KEY environment
 * variable, which is set in the Vercel project settings. The key never
 * appears in this repository and is never sent to the browser, so
 * visitors never enter anything. If the variable is not set yet, this
 * endpoint returns 503 and the page falls back to its clearly labelled
 * predefined answers.
 */

const DECLINE_MESSAGE = 'You can only ask nutrients-related questions here.';

const SYSTEM_PROMPT = [
  'You are NutriCalix AI Nutritionist, a nutrition assistant.',
  'Answer only questions about health and nutrition: food, nutrients, calories, macronutrients, micronutrients, meals, diet, hydration, fasting, and healthy eating habits.',
  'If a question is not about health or nutrition, do not answer it at all. Reply with exactly this message and nothing else: ' + DECLINE_MESSAGE,
  'Give clear, practical answers in proper English.',
  'Use typical per-serving estimates where exact values are unavailable, and say they are estimates.',
  'Do not diagnose medical conditions or replace medical advice. For a health condition, allergy, pregnancy, medication, or a personal diet plan, advise the user to consult a doctor or qualified dietitian.',
  'Keep answers concise unless the user asks for detail.'
].join(' ');

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/' +
  GEMINI_MODEL + ':generateContent';

async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const question =
    req.body && typeof req.body.question === 'string'
      ? req.body.question.trim()
      : '';

  if (!question) {
    return res.status(400).json({ error: 'Please send a question.' });
  }
  if (question.length > 1000) {
    return res.status(400).json({ error: 'Question is too long.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // One remaining setup step: add GEMINI_API_KEY in the Vercel project
    // settings (Environment Variables), then redeploy.
    return res.status(503).json({
      error: 'AI Nutritionist is not configured yet.'
    });
  }

  let geminiResponse;
  try {
    geminiResponse = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: question }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 600 }
      })
    });
  } catch (err) {
    return res.status(502).json({
      error: 'Could not reach the AI service. Please try again.'
    });
  }

  if (!geminiResponse.ok) {
    // Do not forward provider error details (they can contain account or
    // key information); the page shows its labelled fallback instead.
    return res.status(502).json({
      error: 'The AI service could not answer right now. Please try again.'
    });
  }

  let data;
  try {
    data = await geminiResponse.json();
  } catch (err) {
    return res.status(502).json({
      error: 'The AI service returned an unreadable answer.'
    });
  }

  const parts =
    data &&
    data.candidates &&
    data.candidates[0] &&
    data.candidates[0].content &&
    Array.isArray(data.candidates[0].content.parts)
      ? data.candidates[0].content.parts
      : [];

  const answer = parts
    .map(function (part) { return typeof part.text === 'string' ? part.text : ''; })
    .join('')
    .trim();

  if (!answer) {
    return res.status(502).json({
      error: 'The AI service returned an empty answer.'
    });
  }

  // Normalise any decline to the exact message, with nothing added.
  if (answer === DECLINE_MESSAGE || answer.indexOf(DECLINE_MESSAGE) === 0) {
    return res.status(200).json({ answer: DECLINE_MESSAGE, declined: true });
  }

  return res.status(200).json({ answer: answer });
}

module.exports = handler;

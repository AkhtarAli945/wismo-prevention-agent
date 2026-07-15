const axios = require("axios");

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

/**
 * Builds a fallback templated message when no LLM key is configured
 * or when the LLM call fails. Keeps the agent fully functional in
 * "mock mode" so the whole project runs with zero paid API keys.
 */
function templateMessage({ customerName, orderId, reason, newEta }) {
  return `Hi ${customerName}, quick heads up on order #${orderId} — ${reason}. Your updated estimated delivery is ${newEta}. We're keeping an eye on it and will let you know the moment anything changes. Thanks for your patience!`;
}

/**
 * Drafts a proactive, personalized delay-notification message using Groq's
 * Llama 3.3 70B model. Falls back to a template if GROQ_API_KEY is not set
 * or the request fails, so the agent never blocks on a missing/failed LLM call.
 */
async function draftDelayMessage({ customerName, orderId, reason, newEta, riskLevel }) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return { message: templateMessage({ customerName, orderId, reason, newEta }), source: "template" };
  }

  try {
    const prompt = `You are a customer service AI for an e-commerce brand. Write a short (2-3 sentence), warm, proactive message to a customer whose order is delayed. Do not apologize excessively or sound robotic. Sound human and reassuring.

Customer name: ${customerName}
Order ID: ${orderId}
Reason for delay: ${reason}
New estimated delivery date: ${newEta}
Risk level: ${riskLevel}

Write only the message text, nothing else.`;

    const response = await axios.post(
      GROQ_URL,
      {
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.6,
        max_tokens: 200,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );

    const text = response.data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Empty LLM response");

    return { message: text, source: "llm" };
  } catch (err) {
    console.error(`[llmService] Falling back to template — ${err.message}`);
    return { message: templateMessage({ customerName, orderId, reason, newEta }), source: "template_fallback" };
  }
}

module.exports = { draftDelayMessage };

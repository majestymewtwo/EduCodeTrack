const { OpenAI } = require("openai");

const HUGGING_FACE_API_KEY = process.env.HF_API_KEY;

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: HUGGING_FACE_API_KEY,
});

async function analyzeCodingPlatformData(userData) {
  try {
    const prompt = `Analyze this Coding Platform user data and provide detailed insights:

${JSON.stringify(userData, null, 2)}

Please provide:
1. Overall assessment of coding proficiency
2. Strengths based on problem-solving patterns
3. Areas that need improvement
4. Recommended next steps and topics to focus on
5. Comparison to typical users at this level`;

    const chatCompletion = await client.chat.completions.create({
      model: "meta-llama/Llama-3.1-8B-Instruct:nebius",
      messages: [
        {
          role: "system",
          content:
            "You are an expert coding mentor analyzing LeetCode performance data. Provide actionable and specific insights.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    return chatCompletion.choices[0].message.content;
  } catch (error) {
    console.error("Error:", error.message);
    if (error.response) {
      console.error("Response data:", error.response.data);
    }
    throw error;
  }
}

module.exports = {
  analyzeCodingPlatformData,
};

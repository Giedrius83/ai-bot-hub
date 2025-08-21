export default async function handler(request, response) {
  // Only allow POST requests
  if (request.method !== 'POST') {
    return response.status(405).json({ message: 'Method Not Allowed' });
  }

  const { bot, prompt, apiKey } = request.body;

  if (!bot || !prompt || !apiKey) {
    return response.status(400).json({ error: 'Missing bot, prompt, or apiKey in request body' });
  }

  // This is the secure way to use the API key from the frontend
  const API_KEY = apiKey;
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;

  // The final prompt that tells Gemini how to act
  const fullPrompt = `${bot.persona}\n\nTask: ${prompt}`;

  try {
    const apiResponse = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: fullPrompt }],
        }],
        // Optional: Add safety settings or generation config here
        // generationConfig: {
        //   temperature: 0.7,
        //   maxOutputTokens: 2048,
        // },
      }),
    });

    if (!apiResponse.ok) {
      // Forward the error from Google's API to the frontend
      const errorData = await apiResponse.json();
      return response.status(apiResponse.status).json({
          error: `Google AI API Error: ${errorData.error.message}`
      });
    }

    const data = await apiResponse.json();
    
    // Extract and send back the generated text
    const generatedText = data.candidates[0].content.parts[0].text;
    return response.status(200).json({ result: generatedText });

  } catch (error) {
    return response.status(500).json({ error: `Server error: ${error.message}` });
  }
}
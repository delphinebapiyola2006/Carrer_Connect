import genAI from "./gemini.js";

async function testGemini() {
  try {
    const response = await genAI.models.generateContent({
       model: "gemini-3.5-flash-lite",
      contents: "Say Hello from PulseWorks AI"
    });

    console.log("Gemini Connected Successfully!");
    console.log(response.text);

  } catch (error) {
    console.log("Gemini Error:", error.message);
  }
}

testGemini();

import { Router } from "express";
import Task from "../models/Task.js";
import genAI from "../ai/gemini.js";

const router = new Router();

// Generate AI Summary
router.post("/:id/summarize", async (req, res) => {
  try {

    // Find task belonging to logged-in user
    const task = await Task.findOne({
      id: Number(req.params.id),
      userId: req.user.userId
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    // Check whether PDF is attached
    if (!task.documentUrl) {
      return res.status(400).json({
        message: "No PDF attached to this task"
      });
    }

    // Download PDF from Cloudinary
    const pdfResponse = await fetch(task.documentUrl);

    if (!pdfResponse.ok) {
      throw new Error("Unable to download PDF from Cloudinary");
    }

    const pdfBuffer = await pdfResponse.arrayBuffer();

    const pdfBase64 = Buffer
      .from(pdfBuffer)
      .toString("base64");

    // Prompt for Gemini
    const prompt = `
      You are an AI task management assistant.

      Task Title: ${task.title}

      Task Description: ${task.description}

      Read the attached PDF and understand its contents.

      Generate a clear and simple task summary using
      both the task description and PDF.

      Include:

      1. Main objective
      2. Important details
      3. Key requirements
      4. Expected outcome

      Do not invent information that is not provided.
    `;

    // Send task details and PDF to Gemini
    const response = await genAI.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents: [
        {
          text: prompt
        },
        {
          inlineData: {
            mimeType: "application/pdf",
            data: pdfBase64
          }
        }
      ]
    });

    // Send AI summary to frontend
    res.json({
      message: "Summary generated successfully",
      summary: response.text
    });

  } catch (error) {

    console.log("AI Summary Error:", error);

    res.status(500).json({
      message: "Failed to generate summary",
      error: error.message
    });

  }
});

export default router;

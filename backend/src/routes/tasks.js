
import { Router } from "express";
import multer from "multer";
import Task from "../models/Task.js";
import cloudinary from "../config/cloudinary.js";
import genAI from "../ai/gemini.js";

const router = Router();

// Multer: temporarily stores files in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "image") {
      if (file.mimetype.startsWith("image/")) {
        cb(null, true);
      } else {
        cb(new Error("Only image files are allowed"));
      }
    }
    else if (file.fieldname === "document") {
      if (
        file.mimetype === "application/pdf" &&
        file.originalname.toLowerCase().endsWith(".pdf")
      ) {
        cb(null, true);
      } else {
        cb(new Error("Only PDF documents are allowed"));
      }
    }
    else {
      cb(new Error("Unexpected file field"));
    }
  }
});

// Handle image and PDF upload errors
const handleFileUpload = (req, res, next) => {
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "document", maxCount: 1 }
  ])(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message
      });
    }

    next();
  });
};

// Upload file buffer to Cloudinary
const uploadToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    stream.end(buffer);
  });
};

// GET - Get all tasks of logged-in user
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({
      userId: req.user.userId
    }).sort({ id: 1 });

    res.json(tasks);

  } catch (error) {
    console.log("Fetch tasks error:", error.message);

    res.status(500).json({
      message: "Failed to fetch tasks"
    });
  }
});

// POST - Generate AI summary using task description and PDF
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
        message: "No PDF document attached to this task"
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

    // Prepare prompt for Gemini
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

    // Send task description and PDF to Gemini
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

    // Return generated summary
    res.json({
      message: "AI summary generated successfully",
      summary: response.text
    });

  } catch (error) {
    console.log("AI summary error:", error);

    res.status(500).json({
      message: "Failed to generate AI summary",
      error: error.message
    });
  }
});

// GET - Get one task
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({
      id: Number(req.params.id),
      userId: req.user.userId
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.json(task);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch task"
    });
  }
});

// POST - Create task with optional image and PDF
router.post("/", handleFileUpload, async (req, res) => {
  let uploadedImage = null;
  let uploadedDocument = null;

  try {
    const { title, description, status, owner } = req.body;

    if (!title || !owner) {
      return res.status(400).json({
        message: "Title and owner are required"
      });
    }

    const imageFile = req.files?.image?.[0];
    const documentFile = req.files?.document?.[0];

    const lastTask = await Task.findOne().sort({ id: -1 });
    const nextId = lastTask ? lastTask.id + 1 : 1;

    // Upload image to Cloudinary
    if (imageFile) {
      uploadedImage = await uploadToCloudinary(
        imageFile.buffer,
        {
          folder: "pulseworks/tasks",
          resource_type: "image"
        }
      );
    }

    // Upload PDF to Cloudinary
    if (documentFile) {
      uploadedDocument = await uploadToCloudinary(
        documentFile.buffer,
        {
          folder: "pulseworks/documents",
          resource_type: "raw",
          use_filename: true,
          unique_filename: true
        }
      );
    }

    // Save task details and file URLs in MongoDB
    const newTask = await Task.create({
      id: nextId,
      title,
      description: description || "",
      status: status || "todo",
      owner,
      userId: req.user.userId,

      imageUrl: uploadedImage?.secure_url || "",
      imagePublicId: uploadedImage?.public_id || "",

      documentUrl: uploadedDocument?.secure_url || "",
      documentPublicId: uploadedDocument?.public_id || "",
      documentName: documentFile?.originalname || ""
    });

    res.status(201).json({
      message: "Task created successfully",
      task: newTask
    });

  } catch (error) {
    console.log("Create task error:", error);

    // Remove uploaded image if task creation fails
    if (uploadedImage?.public_id) {
      try {
        await cloudinary.uploader.destroy(
          uploadedImage.public_id,
          { resource_type: "image" }
        );
      } catch (cleanupError) {
        console.log("Image cleanup error:", cleanupError.message);
      }
    }

    // Remove uploaded PDF if task creation fails
    if (uploadedDocument?.public_id) {
      try {
        await cloudinary.uploader.destroy(
          uploadedDocument.public_id,
          { resource_type: "raw" }
        );
      } catch (cleanupError) {
        console.log("PDF cleanup error:", cleanupError.message);
      }
    }

    res.status(500).json({
      message: "Failed to create task",
      error: error.message
    });
  }
});

// PUT - Update task
router.put("/:id", async (req, res) => {
  try {
    const { title, description, status, owner } = req.body;

    const updatedTask = await Task.findOneAndUpdate(
      {
        id: Number(req.params.id),
        userId: req.user.userId
      },
      {
        $set: {
          ...(title !== undefined && { title }),
          ...(description !== undefined && { description }),
          ...(status !== undefined && { status }),
          ...(owner !== undefined && { owner })
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedTask) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.json({
      message: "Task updated successfully",
      task: updatedTask
    });

  } catch (error) {
    console.log("Update task error:", error.message);

    res.status(500).json({
      message: "Failed to update task"
    });
  }
});

// DELETE - Delete task and its Cloudinary files
router.delete("/:id", async (req, res) => {
  try {
    const deletedTask = await Task.findOneAndDelete({
      id: Number(req.params.id),
      userId: req.user.userId
    });

    if (!deletedTask) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    // Delete image from Cloudinary
    if (deletedTask.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(
          deletedTask.imagePublicId,
          { resource_type: "image" }
        );
      } catch (error) {
        console.log("Image deletion error:", error.message);
      }
    }

    // Delete PDF from Cloudinary
    if (deletedTask.documentPublicId) {
      try {
        await cloudinary.uploader.destroy(
          deletedTask.documentPublicId,
          { resource_type: "raw" }
        );
      } catch (error) {
        console.log("PDF deletion error:", error.message);
      }
    }

    res.json({
      message: "Task deleted successfully",
      task: deletedTask
    });

  } catch (error) {
    console.log("Delete task error:", error.message);

    res.status(500).json({
      message: "Failed to delete task"
    });
  }
});

export default router;

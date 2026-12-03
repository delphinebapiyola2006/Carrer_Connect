
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },

  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    default: ""
  },

  status: {
    type: String,
    default: "todo"
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  owner: {
    type: String,
    required: true
  },

  // Existing image upload fields
  imageUrl: {
    type: String,
    default: ""
  },

  imagePublicId: {
    type: String,
    default: ""
  },

  // New PDF document fields
  documentUrl: {
    type: String,
    default: ""
  },

  documentPublicId: {
    type: String,
    default: ""
  },

  documentName: {
    type: String,
    default: ""
  }

});

const Task = mongoose.model("Task", taskSchema, "tasks");

export default Task;

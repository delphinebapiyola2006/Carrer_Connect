
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";

function CreateTask() {
  const navigate = useNavigate();

  // Get logged-in user's details
  const currentUser = JSON.parse(
    localStorage.getItem("pulseworksCurrentUser") || "{}"
  );

  const [form, setForm] = useState({
    title: "",
    description: "",
    owner: currentUser.name || "",
    status: "todo"
  });

  // Image states
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // PDF document state
  const [documentFile, setDocumentFile] = useState(null);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Create and clean up image preview URL
  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [imageFile]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Select image from computer
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
  };

  // Select PDF document from computer
  const handleDocumentChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    // Check PDF file type and extension
    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF document.");
      e.target.value = "";
      return;
    }

    // Maximum PDF size: 10 MB
    if (file.size > 10 * 1024 * 1024) {
      setError("PDF document size must be less than 10 MB.");
      e.target.value = "";
      return;
    }

    setDocumentFile(file);
  };

  // Save task and upload image + PDF
  const saveTask = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("status", form.status);
      formData.append("owner", form.owner);

      // Add image if selected
      if (imageFile) {
        formData.append("image", imageFile);
      }

      // Add PDF if selected
      if (documentFile) {
        formData.append("document", documentFile);
      }

      await apiRequest("/tasks", {
        method: "POST",
        body: formData
      });

      navigate("/tasks");

    } catch (error) {
      setError(error.message || "Unable to save task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="create-task-page">
      <div className="create-task-panel">

        <div className="form-heading">
          <div>
            <p className="eyebrow">WORKSPACE / TASKS / NEW</p>
            <h1>New Task</h1>
          </div>
        </div>

        <form onSubmit={saveTask} className="create-task-form">

          <label>
            Title

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter task title"
              minLength="3"
              maxLength="120"
              required
            />

            {form.title.length > 0 && form.title.length < 3 && (
              <small className="field-error">
                Title must be 3-120 characters
              </small>
            )}
          </label>

          <label>
            Description

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Add task description..."
              rows="4"
            />
          </label>

          {/* Image upload section */}
          <div className="image-upload-section">

            <label htmlFor="task-image">
              Task Image
            </label>

            <label
              htmlFor="task-image"
              className="image-upload-button"
            >
              Choose Image
            </label>

            <input
              id="task-image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />

            <small className="form-hint">
              Select an image from your computer (maximum 5 MB).
            </small>

            {imagePreview && (
              <div>
                <img
                  src={imagePreview}
                  alt="Selected task preview"
                  className="image-preview"
                />

                <button
                  type="button"
                  className="danger-button"
                  onClick={() => {
                    setImageFile(null);
                    document.getElementById("task-image").value = "";
                  }}
                >
                  Remove Image
                </button>
              </div>
            )}

          </div>

          {/* PDF document upload section */}
          <div className="image-upload-section">

            <label htmlFor="task-document">
              Task Document (PDF)
            </label>

            <label
              htmlFor="task-document"
              className="image-upload-button"
            >
              Choose PDF
            </label>

            <input
              id="task-document"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleDocumentChange}
              hidden
            />

            <small className="form-hint">
              Upload a PDF containing task information (maximum 10 MB).
            </small>

            {documentFile && (
              <div>
                <p>
                  <strong>Selected document:</strong>
                </p>

                <p>
                  📄 {documentFile.name}
                </p>

                <button
                  type="button"
                  className="danger-button"
                  onClick={() => {
                    setDocumentFile(null);
                    document.getElementById("task-document").value = "";
                  }}
                >
                  Remove PDF
                </button>
              </div>
            )}

          </div>

          <div className="create-task-row">

            <label>
              Status

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="todo">To do</option>
                <option value="in progress">Doing</option>
                <option value="completed">Done</option>
              </select>
            </label>

            <label>
              Owner

              <input
                name="owner"
                value={form.owner}
                onChange={handleChange}
                placeholder="Task owner"
                required
              />
            </label>

          </div>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          <div className="form-actions">

            <button
              type="button"
              className="secondary-button"
              onClick={() => navigate("/tasks")}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={saving || form.title.trim().length < 3}
            >
              {saving ? "Uploading & Saving..." : "Save task"}
            </button>

          </div>

        </form>
      </div>
    </section>
  );
}

export default CreateTask;

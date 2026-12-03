
import ReactMarkdown from "react-markdown";
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";

function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // AI Summary states
  const [aiSummary, setAiSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "todo",
    owner: ""
  });

  // Get task from MongoDB
  useEffect(() => {
    const getTask = async () => {
      try {
        const data = await apiRequest(`/tasks/${id}`);

        setTask(data);

        setFormData({
          title: data.title || "",
          description: data.description || "",
          status: data.status || "todo",
          owner: data.owner || ""
        });

      } catch (error) {
        setError(error.message || "Unable to load task");
      } finally {
        setLoading(false);
      }
    };

    getTask();
  }, [id]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  };

  // Save updated task
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.owner.trim()) {
      setMessage("Title and owner are required.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const data = await apiRequest(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          status: formData.status,
          owner: formData.owner
        })
      });

      setTask(data.task);
      setEditing(false);
      setMessage("Task updated successfully!");

    } catch (error) {
      setMessage(error.message || "Failed to update task");
    } finally {
      setSaving(false);
    }
  };

  // Generate AI Summary using Gemini
  const handleGenerateSummary = async () => {
    setAiLoading(true);
    setAiError("");
    setAiSummary("");

    try {
      const data = await apiRequest(`/tasks/${id}/summarize`, {
        method: "POST"
      });

      setAiSummary(data.summary);

    } catch (error) {
      setAiError(
        error.message || "Failed to generate AI summary"
      );
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        Loading task report...
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="empty-state">
        {error || "Task not found"}

        <p>
          <Link to="/tasks">Back to tasks</Link>
        </p>
      </div>
    );
  }

  return (
    <section className="detail-page">

      {/* Header */}
      <div className="detail-header">
        <div>
          <p className="eyebrow">
            WORKSPACE / TASKS / REPORT
          </p>

          <h1>Task report</h1>
        </div>

        <Link
          className="secondary-button link-button"
          to="/tasks"
        >
          Back to tasks
        </Link>
      </div>

      {message && (
        <div className="notice">
          {message}
        </div>
      )}

      <div className="detail-main">

        {/* Main Content */}
        <div className="detail-content">

          <span className="task-id">
            TASK-{String(task.id).padStart(3, "0")}
          </span>

          {editing ? (

            /* Edit Form */
            <form
              onSubmit={handleUpdate}
              className="task-edit-form"
            >

              <h2>Edit Task</h2>

              <div className="form-group">
                <label>Task Title</label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                />
              </div>

              <div className="form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="todo">To do</option>
                  <option value="in progress">In progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Assigned Owner</label>

                <input
                  type="text"
                  name="owner"
                  value={formData.owner}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setFormData({
                      title: task.title || "",
                      description: task.description || "",
                      status: task.status || "todo",
                      owner: task.owner || ""
                    });

                    setEditing(false);
                    setMessage("");
                  }}
                >
                  Cancel
                </button>
              </div>

            </form>

          ) : (

            /* Normal Task View */
            <>
              <h2>{task.title}</h2>

              <span
                className={`status-badge ${
                  task.status === "completed"
                    ? "completed"
                    : task.status === "in progress"
                    ? "progress"
                    : "todo"
                }`}
              >
                {task.status}
              </span>

              {/* Display Cloudinary Image */}
              {task.imageUrl && (
                <img
                  src={task.imageUrl}
                  alt={`${task.title} task`}
                  className="task-detail-image"
                />
              )}

              {/* Task Description */}
              <div className="detail-description">
                <h3>Description</h3>

                <p>
                  {task.description ||
                    "No description has been added for this task."}
                </p>
              </div>

              {/* Uploaded PDF */}
              {task.documentUrl && (
                <div className="detail-description">
                  <h3>Attached Document</h3>

                  <p>
                    {task.documentName || "Task PDF"}
                  </p>

                  <a
                    href={task.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View / Download PDF
                  </a>
                </div>
              )}

              {/* AI Summary Section */}
              <div className="detail-description">
                <h3>AI Task Summary</h3>

                <p>
                  Generate a summary using the task description
                  and uploaded PDF.
                </p>

                <button
                  className="primary-button"
                  onClick={handleGenerateSummary}
                  disabled={aiLoading || !task.documentUrl}
                >
                  {aiLoading
                    ? "Generating Summary..."
                    : "Generate AI Summary"}
                </button>

                {!task.documentUrl && (
                  <p>
                    Please upload a PDF to generate the summary.
                  </p>
                )}

                {aiError && (
                  <p className="auth-error">
                    {aiError}
                  </p>
                )}

                {/* Render Markdown Summary */}
                {aiSummary && (
                  <div className="ai-summary-result">
                    <h4>Generated Summary</h4>

                    <ReactMarkdown>
                      {aiSummary}
                    </ReactMarkdown>
                  </div>
                )}
              </div>

              {/* Edit Task */}
              <button
                className="primary-button"
                onClick={() => {
                  setEditing(true);
                  setMessage("");
                }}
              >
                Edit Task
              </button>
            </>
          )}

        </div>

        {/* Side Panel */}
        <aside className="detail-side-panel">

          <h3>Task information</h3>

          <div className="detail-info-row">
            <span>Task ID</span>
            <strong>#{task.id}</strong>
          </div>

          <div className="detail-info-row">
            <span>Assigned to</span>
            <strong>{task.owner}</strong>
          </div>

          <div className="detail-info-row">
            <span>Status</span>
            <strong>{task.status}</strong>
          </div>

        </aside>

      </div>

    </section>
  );
}

export default TaskDetail;

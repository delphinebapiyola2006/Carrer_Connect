
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";

function Tasks({ search, setSearch }) {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Fetch tasks from MongoDB
  const getTasks = async () => {
    setLoading(true);
    setMessage("");

    try {
      const data = await apiRequest("/tasks");
      setTasks(data);

    } catch (error) {
      setMessage(error.message || "Unable to load tasks");
    } finally {
      setLoading(false);
    }
  };

  // Load tasks when page opens
  useEffect(() => {
    getTasks();
  }, []);

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await apiRequest(`/tasks/${id}`, {
        method: "DELETE"
      });

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== id)
      );

      setMessage("Task deleted successfully.");

    } catch (error) {
      setMessage(error.message || "Unable to delete task.");
    }
  };

  // Filter and search tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      filter === "all" || task.status === filter;

    const searchText = (search || "").toLowerCase();

    const matchesSearch =
      (task.title || "").toLowerCase().includes(searchText) ||
      (task.owner || "").toLowerCase().includes(searchText) ||
      (task.description || "").toLowerCase().includes(searchText);

    return matchesStatus && matchesSearch;
  });

  // Get logged-in user
  const currentUser = JSON.parse(
    localStorage.getItem("pulseworksCurrentUser") || "{}"
  );

  return (
    <section>

      {/* Top Navbar */}
      <div className="workspace-topbar">
        <strong>PulseWorks</strong>

        <input
          className="top-search"
          value={search || ""}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
        />

        <span className="top-user">
          {(currentUser.name || "U").charAt(0).toUpperCase()}
        </span>
      </div>

      {/* Page Heading */}
      <div className="tasks-layout-heading">
        <div>
          <p className="eyebrow">WORKSPACE / TASKS</p>
          <h1>Tasks</h1>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate("/tasks/new")}
        >
          ＋ New Task
        </button>
      </div>

      {/* Task Filters */}
      <div className="task-filters">
        {[
          { value: "all", label: "All" },
          { value: "todo", label: "To do" },
          { value: "in progress", label: "Doing" },
          { value: "completed", label: "Done" }
        ].map((item) => (
          <button
            key={item.value}
            className={
              filter === item.value
                ? "filter-button selected"
                : "filter-button"
            }
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      {message && (
        <div className="notice">
          {message}
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="empty-state">
          Loading tasks...
        </div>

      ) : filteredTasks.length === 0 ? (

        <div className="empty-state">
          <div className="empty-icon">▦</div>

          <h3>No tasks found</h3>

          <p>
            Try another search or create a new task.
          </p>

          <button
            className="primary-button"
            onClick={() => navigate("/tasks/new")}
          >
            ＋ New Task
          </button>
        </div>

      ) : (

        /* Display Tasks */
        <div className="wire-task-grid">

          {filteredTasks.map((task) => (

            <article
              className="wire-task-card"
              key={task.id}
            >

              {/* Task ID and Status */}
              <div className="wire-card-top">

                <span className="task-id">
                  TASK-{String(task.id).padStart(3, "0")}
                </span>

                <span
                  className={`status-badge ${
                    task.status === "completed"
                      ? "completed"
                      : task.status === "in progress"
                      ? "progress"
                      : "todo"
                  }`}
                >
                  {task.status === "in progress"
                    ? "Doing"
                    : task.status === "completed"
                    ? "Done"
                    : "To do"}
                </span>

              </div>

              {/* Task Title */}
              <h3>{task.title}</h3>

              {/* Cloudinary Task Image */}
              {task.imageUrl && (
                <img
                  src={task.imageUrl}
                  alt={`${task.title} task`}
                  className="task-card-image"
                />
              )}

              {/* Uploaded PDF Document */}
              {task.documentUrl && (
                <div className="task-document-card">

                  <p>
                    📄 <strong>Task Document</strong>
                  </p>

                  <p className="task-document-name">
                    {task.documentName || "Task document.pdf"}
                  </p>

                  <a
                    href={task.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="task-document-link"
                  >
                    View PDF ↗
                  </a>

                </div>
              )}

              {/* Status Lines */}
              <div className="wire-status-lines">

                <span
                  className={
                    task.status === "completed"
                      ? "line-green"
                      : "line-blue"
                  }
                ></span>

                <span className="line-gold"></span>

              </div>

              {/* Task Owner */}
              <p className="wire-due">
                Assigned to {task.owner}
              </p>

              {/* Task Description */}
              <p className="wire-description">
                {task.description || "No description added."}
              </p>

              {/* Actions */}
              <div className="wire-card-actions">

                <Link to={`/tasks/${task.id}`}>
                  View report
                </Link>

                <button
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>

              </div>

            </article>

          ))}

        </div>
      )}

    </section>
  );
}

export default Tasks;

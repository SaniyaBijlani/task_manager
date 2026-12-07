import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  due_date: "",
};

export default function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  async function loadTasks() {
    const params = new URLSearchParams();
    if (statusFilter) params.append("status", statusFilter);
    if (priorityFilter) params.append("priority", priorityFilter);
    if (search.trim()) params.append("search", search.trim());

    const query = params.toString() ? `?${params.toString()}` : "";
    try {
      const data = await apiRequest(`/tasks/${query}`);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadTasks();
  }, [statusFilter, priorityFilter, search]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      due_date: form.due_date || null,
    };

    try {
      if (editingId) {
        await apiRequest(`/tasks/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/tasks/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
      due_date: task.due_date || "",
    });
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/tasks/${id}`, { method: "DELETE" });
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleDone(task) {
    const nextStatus = task.status === "done" ? "todo" : "done";
    try {
      await apiRequest(`/tasks/${task.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus }),
      });
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const counts = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="page-container">
      <h2>Personal Task Dashboard</h2>
      {error && <p className="error-msg">{error}</p>}

      <div className="stats-row">
        <div className="stat-card">Total: {counts.total}</div>
        <div className="stat-card">To Do: {counts.todo}</div>
        <div className="stat-card">In Progress: {counts.in_progress}</div>
        <div className="stat-card">Done: {counts.done}</div>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <h3>{editingId ? "Edit Task" : "Create New Task"}</h3>
        <div className="form-grid">
          <input
            type="text"
            placeholder="Task title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <input
            type="date"
            value={form.due_date}
            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
          />
        </div>
        <textarea
          placeholder="Description (optional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="form-actions">
          <button type="submit" className="btn-primary">
            {editingId ? "Save Changes" : "Add Task"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="filters-row">
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="dashboard-list">
        {tasks.length === 0 ? (
          <p className="empty-text">No tasks match your filters.</p>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className="dashboard-item">
              <div>
                <div className="task-card-top">
                  <strong>{task.title}</strong>
                  <span className={`badge priority-${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
                {task.description && <p>{task.description}</p>}
                <p className="task-due">
                  Status: {task.status.replace("_", " ")} | Due:{" "}
                  {task.due_date || "None"}
                </p>
              </div>
              <div className="item-actions">
                <button className="btn-small" onClick={() => toggleDone(task)}>
                  {task.status === "done" ? "Reopen" : "Complete"}
                </button>
                <button className="btn-secondary" onClick={() => startEdit(task)}>
                  Edit
                </button>
                <button
                  className="btn-danger"
                  onClick={() => handleDelete(task.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

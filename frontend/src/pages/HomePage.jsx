import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import MonthCalendar from "../components/MonthCalendar";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in_progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

export default function HomePage() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      const data = await apiRequest("/tasks/");
      setTasks(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function toggleComplete(task) {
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

  return (
    <div className="page-container">
      <h2>Home Planner</h2>
      {error && <p className="error-msg">{error}</p>}
      <div className="home-layout">
        <div className="board-columns">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key} className="status-box">
                <h3>
                  {col.label} ({colTasks.length})
                </h3>
                <div className="task-list">
                  {colTasks.length === 0 ? (
                    <p className="empty-text">No tasks</p>
                  ) : (
                    colTasks.map((task) => (
                      <div key={task.id} className="task-card">
                        <div className="task-card-top">
                          <strong>{task.title}</strong>
                          <span className={`badge priority-${task.priority}`}>
                            {task.priority}
                          </span>
                        </div>
                        {task.due_date && (
                          <p className="task-due">Due: {task.due_date}</p>
                        )}
                        <button
                          className="btn-small"
                          onClick={() => toggleComplete(task)}
                        >
                          {task.status === "done" ? "Reopen" : "Mark Done"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <MonthCalendar tasks={tasks} />
      </div>
    </div>
  );
}

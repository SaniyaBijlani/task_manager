import { useState } from "react";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function MonthCalendar({ tasks }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString("default", { month: "long" });

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const tasksByDate = tasks.reduce((acc, task) => {
    if (task.due_date) {
      acc[task.due_date] = (acc[task.due_date] || 0) + 1;
    }
    return acc;
  }, {});

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    cells.push(<div key={`empty-${i}`} className="cal-cell empty" />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const count = tasksByDate[dateStr] || 0;
    const isToday =
      new Date().toISOString().slice(0, 10) === dateStr;

    cells.push(
      <div key={day} className={`cal-cell ${isToday ? "today" : ""}`}>
        <span>{day}</span>
        {count > 0 && <span className="cal-badge">{count}</span>}
      </div>
    );
  }

  return (
    <div className="calendar-card">
      <div className="calendar-header">
        <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))}>
          &lt;
        </button>
        <h3>
          {monthName} {year}
        </h3>
        <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))}>
          &gt;
        </button>
      </div>
      <div className="calendar-grid">
        {DAYS.map((d) => (
          <div key={d} className="cal-day-name">
            {d}
          </div>
        ))}
        {cells}
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import "./App.css";

const initialData = {
  todo: [],
  progress: [],
  done: [],
};

export default function App() {
  const [columns, setColumns] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : initialData;
  });

  const [text, setText] = useState("");
  const [priority, setPriority] = useState("Low");

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(columns));
  }, [columns]);

  // ADD TASK
  const addTask = () => {
    if (!text.trim()) return;

    const newTask = {
      id: Date.now(),
      text,
      priority,
      editing: false,
    };

    setColumns({
      ...columns,
      todo: [...columns.todo, newTask],
    });

    setText("");
    setPriority("Low");
  };

  // DELETE
  const deleteTask = (col, id) => {
    setColumns({
      ...columns,
      [col]: columns[col].filter((t) => t.id !== id),
    });
  };

  // MOVE
  const moveTask = (from, to, task) => {
    setColumns({
      ...columns,
      [from]: columns[from].filter((t) => t.id !== task.id),
      [to]: [...columns[to], { ...task, editing: false }],
    });
  };

  // TOGGLE EDIT MODE
  const toggleEdit = (col, id) => {
    setColumns({
      ...columns,
      [col]: columns[col].map((t) =>
        t.id === id ? { ...t, editing: !t.editing } : t,
      ),
    });
  };

  // UPDATE TEXT
  const updateText = (col, id, newText) => {
    setColumns({
      ...columns,
      [col]: columns[col].map((t) =>
        t.id === id ? { ...t, text: newText } : t,
      ),
    });
  };

  const borderColor = (p) => {
    if (p === "High") return "#ef4444";
    if (p === "Medium") return "#f59e0b";
    return "#22c55e";
  };

  // COLUMN COMPONENT
  const Column = ({ title, name }) => (
    <div className="column">
      <h2>{title}</h2>

      {columns[name].map((task) => (
        <div
          key={task.id}
          className="card"
          style={{ borderColor: borderColor(task.priority) }}
        >
          {task.editing ? (
            <input
              autoFocus
              value={task.text}
              onChange={(e) => updateText(name, task.id, e.target.value)}
              onBlur={() => toggleEdit(name, task.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter") toggleEdit(name, task.id);
                if (e.key === "Escape") toggleEdit(name, task.id);
              }}
            />
          ) : (
            <p onClick={() => toggleEdit(name, task.id)}>{task.text}</p>
          )}

          <small>{task.priority}</small>

          <div className="btns">
            {name !== "todo" && (
              <button onClick={() => moveTask(name, "todo", task)}>ToDo</button>
            )}
            {name !== "progress" && (
              <button onClick={() => moveTask(name, "progress", task)}>
                Progress
              </button>
            )}
            {name !== "done" && (
              <button onClick={() => moveTask(name, "done", task)}>Done</button>
            )}
            <button onClick={() => deleteTask(name, task.id)}>X</button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="app">
      <h1 className="title">Kanban Task Board</h1>

      <div className="add">
        <input
          placeholder="Add task..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <button onClick={addTask}>Add</button>
      </div>

      <div className="board">
        <Column title="To Do" name="todo" />
        <Column title="In Progress" name="progress" />
        <Column title="Done" name="done" />
      </div>
    </div>
  );
}

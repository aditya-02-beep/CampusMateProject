import React, { useEffect, useMemo, useState } from "react";

const starterTasks = [
  { id: 1, title: "Complete DSA assignment", subject: "DSA", due: "Today", done: false },
  { id: 2, title: "Revise Cloud Computing", subject: "Cloud", due: "Tomorrow", done: true },
  { id: 3, title: "Practice React components", subject: "Web Dev", due: "Friday", done: false }
];








const starterAttendance = [
  { id: 1, subject: "Data Structures", attended: 22, total: 25 },
  { id: 2, subject: "Web Development", attended: 24, total: 26 },
  { id: 3, subject: "Cloud Computing", attended: 18, total: 22 },
  { id: 4, subject: "Mathematics", attended: 20, total: 24 }
];

const starterNotes = [
  { id: 1, title: "React Hooks", tag: "Web Dev", text: "useState stores state and useEffect handles side effects." },
  { id: 2, title: "Stack Basics", tag: "DSA", text: "A stack follows LIFO: last in, first out." }
];

const timetable = [
  ["09:00", "Data Structures", "Room 204"],
  ["10:00", "Web Development", "Lab 3"],
  ["12:00", "Cloud Computing", "Room 108"],
  ["14:00", "Mathematics", "Room 302"]
];

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [dark, setDark] = useState(() => load("cm-dark", false));
  const [tasks, setTasks] = useState(() => load("cm-tasks", starterTasks));
  const [attendance, setAttendance] = useState(() => load("cm-attendance", starterAttendance));
  const [notes, setNotes] = useState(() => load("cm-notes", starterNotes));
  const [task, setTask] = useState("");
  const [subject, setSubject] = useState("DSA");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteText, setNoteText] = useState("");
  const [noteTag, setNoteTag] = useState("General");

  useEffect(() => localStorage.setItem("cm-dark", JSON.stringify(dark)), [dark]);
  useEffect(() => localStorage.setItem("cm-tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem("cm-attendance", JSON.stringify(attendance)), [attendance]);
  useEffect(() => localStorage.setItem("cm-notes", JSON.stringify(notes)), [notes]);

  const done = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  const attendancePct = useMemo(() => {
    const a = attendance.reduce((s, x) => s + x.attended, 0);
    const t = attendance.reduce((s, x) => s + x.total, 0);
    return t ? Math.round(a / t * 100) : 0;
  }, [attendance]);

  const addTask = e => {
    e.preventDefault();
    if (!task.trim()) return;
    setTasks([...tasks, { id: Date.now(), title: task.trim(), subject, due: "New", done: false }]);
    setTask("");
  };

  const toggleTask = id => setTasks(tasks.map(t => t.id === id ? {...t, done: !t.done} : t));
  const deleteTask = id => setTasks(tasks.filter(t => t.id !== id));

  const addNote = e => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteText.trim()) return;
    setNotes([...notes, { id: Date.now(), title: noteTitle.trim(), tag: noteTag, text: noteText.trim() }]);
    setNoteTitle(""); setNoteText("");
  };

  const changeAttendance = (id, amount) => setAttendance(attendance.map(x => {
    if (x.id !== id) return x;
    return {...x, attended: Math.max(0, Math.min(x.total, x.attended + amount))};
  }));

  return <div className={dark ? "app dark" : "app"}>
    <aside className="sidebar">
      <div className="brand"><b>C</b> CampusMate</div>
      <span className="label">Workspace</span>
      {["Dashboard","Tasks","Attendance","Timetable","Notes"].map(x =>
        <button className={page === x ? "nav active" : "nav"} onClick={() => setPage(x)} key={x}>
          <span>{({Dashboard:"⌂",Tasks:"✓",Attendance:"◔",Timetable:"▦",Notes:"✎"})[x]}</span>{x}
        </button>
      )}
      <button className="nav bottom" onClick={() => setDark(!dark)}>{dark ? "☀" : "☾"} {dark ? "Light mode" : "Dark mode"}</button>
    </aside>

    <main className="main">
      <header><div><small>Student productivity hub</small><h1>{page}</h1></div><div className="user"><i>A</i><span><b>Student</b><small>Semester 3</small></span></div></header>

      {page === "Dashboard" && <section>
        <div className="hero card"><div><em>SEMESTER 3</em><h2>Stay organized. Study smarter.</h2><p>Track tasks, attendance, timetable and notes from one clean dashboard.</p></div><div className="heroScore"><strong>{attendancePct}%</strong><span>Overall attendance</span></div></div>
        <div className="stats">
          <Stat label="Tasks completed" value={`${done}/${tasks.length}`} sub={`${progress}% progress`} />
          <Stat label="Attendance" value={`${attendancePct}%`} sub={attendancePct >= 75 ? "On track" : "Needs attention"} />
          <Stat label="Saved notes" value={notes.length} sub="Quick revision ready" />
          <Stat label="Today's classes" value="4" sub="Next: Data Structures" />
        </div>
        <div className="grid">
          <div className="card"><Head title="Upcoming tasks" sub="Small steps every day."/><TaskList tasks={tasks.slice(0,4)} toggle={toggleTask} remove={deleteTask}/></div>
          <div className="card"><Head title="Today's timetable" sub="Keep your day predictable."/><Timetable/></div>
        </div>
      </section>}

      {page === "Tasks" && <section className="stack">
        <div className="card"><Head title="Add a task" sub="Turn your study plan into action."/><form className="row" onSubmit={addTask}><input value={task} onChange={e=>setTask(e.target.value)} placeholder="e.g. Revise linked lists"/><select value={subject} onChange={e=>setSubject(e.target.value)}><option>DSA</option><option>Web Dev</option><option>Cloud</option><option>Maths</option></select><button>Add task</button></form></div>
        <div className="card"><Head title="My tasks" sub={`${done} of ${tasks.length} completed`}/><TaskList tasks={tasks} toggle={toggleTask} remove={deleteTask}/></div>
      </section>}

      {page === "Attendance" && <section className="card"><Head title="Attendance tracker" sub="Keep every subject above your target."/><div className="big">{attendancePct}%</div><div className="attendance">{attendance.map(x => { const pct=Math.round(x.attended/x.total*100); return <div className="att" key={x.id}><div><b>{x.subject}</b><small>{x.attended}/{x.total} classes</small></div><div className="bar"><span style={{width:`${pct}%`}}/></div><b className={pct<75?"warn":""}>{pct}%</b><div><button onClick={()=>changeAttendance(x.id,1)}>+ Attended</button><button onClick={()=>changeAttendance(x.id,-1)}>- 1</button></div></div>})}</div></section>}

      {page === "Timetable" && <section className="card"><Head title="Today's timetable" sub="A simple view of your classes."/><Timetable/></section>}

      {page === "Notes" && <section className="grid notesPage"><div className="card"><Head title="Create a quick note" sub="Save important revision points locally."/><form className="noteForm" onSubmit={addNote}><input value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="Note title"/><select value={noteTag} onChange={e=>setNoteTag(e.target.value)}><option>General</option><option>DSA</option><option>Web Dev</option><option>Cloud</option></select><textarea value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Write your note..." rows="6"/><button>Save note</button></form></div><div className="notes">{notes.map(n=><article className="card" key={n.id}><em>{n.tag}</em><h3>{n.title}</h3><p>{n.text}</p><button className="delete" onClick={()=>setNotes(notes.filter(x=>x.id!==n.id))}>Delete</button></article>)}</div></section>}
    </main>
  </div>;
}

function Stat({label,value,sub}) { return <div className="card stat"><small>{label}</small><strong>{value}</strong><span>{sub}</span></div>; }
function Head({title,sub}) { return <div className="head"><div><h3>{title}</h3><p>{sub}</p></div></div>; }
function TaskList({ tasks, toggleTask, deleteTask }) {
  if (!tasks.length) {
    return <p className="empty">No tasks yet. Add one above.</p>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div className={task.done ? "task done" : "task"} key={task.id}>
          <button
            className="check"
            onClick={() => toggleTask(task.id)}
          >
            {task.done ? "✓" : ""}
          </button>

          <div>
            <strong>{task.title}</strong>
            <small>
              {task.subject} · {task.due}
            </small>
          </div>

          <button
            className="delete-btn"
            onClick={() => deleteTask(task.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
function Timetable() { return <div className="schedule">{timetable.map(([time,name,room])=><div key={time}><time>{time}</time><span><b>{name}</b><small>{room}</small></span><i/></div>)}</div>; }

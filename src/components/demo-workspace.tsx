"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

type Status = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
type DemoTask = { id: string; title: string; project: string; priority: "LOW" | "MEDIUM" | "HIGH"; status: Status; assignee: string };
const statuses: { id: Status; label: string }[] = [
  { id: "TODO", label: "To do" },
  { id: "IN_PROGRESS", label: "In progress" },
  { id: "IN_REVIEW", label: "In review" },
  { id: "DONE", label: "Done" },
];
const initialTasks: DemoTask[] = [
  { id: "1", title: "Finalize homepage direction", project: "Website refresh", priority: "HIGH", status: "IN_PROGRESS", assignee: "Alex Lee" },
  { id: "2", title: "Review launch copy", project: "Spring campaign", priority: "MEDIUM", status: "TODO", assignee: "Jamie Morgan" },
  { id: "3", title: "Share prototype with team", project: "Mobile app v2", priority: "HIGH", status: "IN_REVIEW", assignee: "Sam Kim" },
  { id: "4", title: "Prepare project brief", project: "Website refresh", priority: "LOW", status: "DONE", assignee: "Alex Lee" },
  { id: "5", title: "Map onboarding flow", project: "Mobile app v2", priority: "MEDIUM", status: "TODO", assignee: "Taylor Reed" },
  { id: "6", title: "Collect campaign references", project: "Spring campaign", priority: "LOW", status: "IN_PROGRESS", assignee: "Jamie Morgan" },
];

export function DemoWorkspace() {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState("");
  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    setTasks(current => [{ id: crypto.randomUUID(), title: clean, project: "Website refresh", priority: "MEDIUM", status: "TODO", assignee: "You" }, ...current]);
    setTitle("");
  }
  function changeStatus(id: string, status: Status) {
    setTasks(current => current.map(task => task.id === id ? { ...task, status } : task));
  }
  const done = tasks.filter(task => task.status === "DONE").length;
  return <main className="demo-page">
    <header className="demo-topbar"><Link className="brand" href="/"><span className="mark">W.</span>Workbase</Link><div><span className="demo-top-label">INTERACTIVE DEMO</span><ThemeToggle/><Link className="button primary compact" href="/register">Create account ↗</Link></div></header>
    <div className="demo-notice"><span>DEMO WORKSPACE</span><p>Explore the board and move tasks around. Changes are temporary in this demo; create an account to save your work.</p><Link href="/register">Create an account to keep your work ↗</Link></div>
    <div className="demo-shell">
      <aside className="demo-sidebar"><div className="demo-workspace-switch"><small>WORKSPACE</small><b>Northstar Studio　⌄</b></div><small className="demo-nav-label">WORKSPACE</small><a className="demo-nav-item active" href="#overview">◫　 Overview</a><a className="demo-nav-item" href="#board">▦　 My tasks</a><a className="demo-nav-item" href="#projects">◧　 Projects</a><a className="demo-nav-item" href="#team">♧　 Team</a><div className="demo-sidebar-bottom"><Link className="demo-nav-item" href="/">←　 Back to home</Link></div></aside>
      <section className="demo-main" id="overview">
        <header className="demo-breadcrumb"><span>Northstar Studio　/　Overview</span><span className="demo-avatar">AL</span></header>
        <div className="demo-content">
          <div className="demo-heading"><div><div className="eyebrow">YOUR WORKSPACE, AT A GLANCE</div><h1>Good work, Alex <span>✳</span></h1><p>Here’s what’s moving across your team today.</p></div><Link className="button primary compact" href="/register">Make it yours ↗</Link></div>
          <div className="metric-grid"><div className="metric"><small>ACTIVE PROJECTS</small><b>08</b><span>Across your workspace</span></div><div className="metric"><small>OPEN TASKS</small><b>{String(tasks.length-done).padStart(2,"0")}</b><span>Ready for the next step</span></div><div className="metric"><small>COMPLETED</small><b>{String(done).padStart(2,"0")}</b><span>Tasks shipped</span></div><div className="metric"><small>TEAM MEMBERS</small><b>12</b><span>Working in sync</span></div></div>
          <section className="demo-projects" id="projects"><div className="demo-section-head"><div><small>01 / PROJECTS</small><h2>Active projects</h2></div><Link href="/register">View all ↗</Link></div><div className="demo-project-grid"><article><div><span className="demo-project-icon">✳</span><span className="demo-status">ON TRACK</span></div><h3>Website refresh</h3><p>Design system and a fresh home for the product.</p><div className="demo-progress"><i style={{width:"72%"}}/></div><small>6 people · 72% complete</small></article><article><div><span className="demo-project-icon peach">✳</span><span className="demo-status">IN REVIEW</span></div><h3>Spring campaign</h3><p>A launch story that feels like us.</p><div className="demo-progress"><i style={{width:"46%"}}/></div><small>4 people · 46% complete</small></article><article><div><span className="demo-project-icon blue">✳</span><span className="demo-status">IN PROGRESS</span></div><h3>Mobile app v2</h3><p>Make the daily flow feel a little lighter.</p><div className="demo-progress"><i style={{width:"61%"}}/></div><small>8 people · 61% complete</small></article></div></section>
          <section className="demo-board-section" id="board"><div className="demo-section-head"><div><small>02 / TASK FLOW</small><h2>Website refresh <span>· workflow board</span></h2></div><span className="demo-board-count">{tasks.length} tasks</span></div><form className="demo-add-task" onSubmit={addTask}><input value={title} onChange={event=>setTitle(event.target.value)} placeholder="Add a demo task…" aria-label="New demo task"/><button className="button primary compact" type="submit">Add task ↗</button></form><div className="demo-kanban">{statuses.map(status=>{const column=tasks.filter(task=>task.status===status.id);return <div className="demo-column" key={status.id}><div className="demo-column-head"><span className={"demo-dot dot-"+status.id.toLowerCase()}/><b>{status.label}</b><small>{column.length}</small></div>{column.map(task=><article className="demo-task" key={task.id}><small className={"priority p-"+task.priority.toLowerCase()}>{task.priority}</small><h3>{task.title}</h3><p>{task.project}</p><div><span>{task.assignee}</span><select value={task.status} onChange={event=>changeStatus(task.id,event.target.value as Status)} aria-label={"Move "+task.title}>{statuses.map(option=><option key={option.id} value={option.id}>{option.label}</option>)}</select></div></article>)}</div>})}</div></section>
          <footer className="demo-footer" id="team"><span>DEMO DATA ONLY</span><Link href="/register">Start your own workspace ↗</Link></footer>
        </div>
      </section>
    </div>
  </main>;
}

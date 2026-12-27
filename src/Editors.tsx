import { useRef, useEffect, useState, type ReactNode } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import {
  states,
  priorities,
  tags,
  code,
  type Task,
  type Data,
  type Sprint,
  type Project,
} from "./model";
export function Dialog({
  title,
  children,
  close,
  side = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector<HTMLInputElement>("[data-focus]")?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={side ? "side" : ""}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="inside">
        <header>
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X size={19} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
export function TaskEditor({
  initial,
  db,
  save,
  remove,
  close,
}: {
  initial: Task;
  db: Data;
  save: (t: Task) => void;
  remove: () => void;
  close: () => void;
}) {
  const [task, set] = useState(initial),
    [sub, setSub] = useState(""),
    [note, setNote] = useState(""),
    [confirm, setConfirm] = useState(false);
  const patch = (p: Partial<Task>) => set((t) => ({ ...t, ...p }));
  function addCheck() {
    if (sub.trim()) {
      patch({ checks: [...task.checks, { text: sub.trim(), done: false }] });
      setSub("");
    }
  }
  return (
    <Dialog title={task.id ? code(task) : "New task"} close={close} side>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (task.title.trim())
            save({
              ...task,
              title: task.title.trim(),
              checks: sub.trim()
                ? [...task.checks, { text: sub.trim(), done: false }]
                : task.checks,
              notes: note.trim() ? [...task.notes, note.trim()] : task.notes,
            });
        }}
      >
        {task.image && (
          <img
            className="attachment"
            src={"/" + task.image + ".webp"}
            alt="Task attachment"
          />
        )}
        <input
          data-focus
          required
          pattern=".*\S.*"
          aria-label="Task title"
          className="titleInput"
          placeholder="Task title"
          value={task.title}
          onChange={(e) => patch({ title: e.target.value })}
        />
        <textarea
          aria-label="Description"
          rows={3}
          placeholder="Add a description…"
          value={task.body}
          onChange={(e) => patch({ body: e.target.value })}
        />
        <div className="fields">
          <label>
            Status
            <select
              value={task.status}
              onChange={(e) => patch({ status: +e.target.value })}
            >
              {states.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label>
            Assignee
            <select
              value={task.owner}
              onChange={(e) => patch({ owner: +e.target.value })}
            >
              {db.people.map((s, i) => (
                <option key={i} value={i}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Priority
            <select
              value={task.priority}
              onChange={(e) => patch({ priority: +e.target.value })}
            >
              {priorities.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label>
            Due date
            <input
              type="date"
              required
              value={task.date}
              onChange={(e) => patch({ date: e.target.value })}
            />
          </label>
          <label>
            Sprint
            <select
              value={task.sprint}
              onChange={(e) => patch({ sprint: +e.target.value })}
            >
              <option value="0">Backlog</option>
              {db.sprints
                .filter((s) => s.project === task.project)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Label
            <select
              value={task.tag}
              onChange={(e) => patch({ tag: e.target.value })}
            >
              {tags.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Story points
            <input
              type="number"
              required
              min={0}
              max={1000}
              value={task.points}
              onChange={(e) => patch({ points: +e.target.value })}
            />
          </label>
          <label>
            Hours logged
            <input
              type="number"
              required
              min={0}
              max={10000}
              step=".25"
              value={task.hours}
              onChange={(e) => patch({ hours: +e.target.value })}
            />
          </label>
        </div>
        <h4>Subtasks</h4>
        {task.checks.map((c, i) => (
          <div className="sub" key={i}>
            <label>
              <input
                type="checkbox"
                checked={c.done}
                onChange={() =>
                  patch({
                    checks: task.checks.map((v, j) =>
                      i === j ? { ...v, done: !v.done } : v,
                    ),
                  })
                }
              />
              {c.text}
            </label>
            <button
              type="button"
              className="icon"
              aria-label="Remove subtask"
              onClick={() =>
                patch({ checks: task.checks.filter((_, j) => j !== i) })
              }
            >
              <X size={15} />
            </button>
          </div>
        ))}
        <div className="sub">
          <input
            placeholder="Add a subtask"
            aria-label="Add a subtask"
            value={sub}
            onChange={(e) => setSub(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCheck();
              }
            }}
          />
          <button
            type="button"
            aria-label="Add subtask"
            className="btn"
            onClick={addCheck}
          >
            <Plus size={16} />
          </button>
        </div>
        <h4>Comments</h4>
        {task.notes.map((n, i) => (
          <p className="note" key={i}>
            {n}
          </p>
        ))}
        <textarea
          placeholder="Write a comment…"
          aria-label="Comment"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        {!!task.log.length && (
          <details>
            <summary>Activity</summary>
            {task.log
              .slice(-6)
              .reverse()
              .map((l, i) => (
                <p key={i}>{l}</p>
              ))}
          </details>
        )}
        <footer>
          {!!task.id && (
            <button
              type="button"
              className="delete"
              onClick={() => (confirm ? remove() : setConfirm(true))}
            >
              {confirm ? (
                "Confirm delete"
              ) : (
                <>
                  <Trash2 size={16} /> Delete
                </>
              )}
            </button>
          )}
          <button className="btn" type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary btn">
            {task.id ? "Save changes" : "Create task"}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
export function SprintEditor({
  initial,
  close,
  save,
  remove,
}: {
  initial: Sprint;
  close: () => void;
  save: (s: Sprint) => void;
  remove: () => void;
}) {
  const [s, set] = useState(initial),
    [confirm, setConfirm] = useState(false);
  return (
    <Dialog title={s.id ? "Edit sprint" : "New sprint"} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (s.name.trim()) save(s);
        }}
      >
        <label>
          Name
          <input
            required
            data-focus
            maxLength={24}
            value={s.name}
            onChange={(e) => set({ ...s, name: e.target.value })}
          />
        </label>
        <div className="fields">
          <label>
            Starts
            <input
              type="date"
              value={s.start}
              required
              onChange={(e) => set({ ...s, start: e.target.value })}
            />
          </label>
          <label>
            Ends
            <input
              type="date"
              required
              min={s.start}
              value={s.end}
              onChange={(e) => set({ ...s, end: e.target.value })}
            />
          </label>
        </div>
        <label className="inline">
          <input
            type="checkbox"
            checked={s.closed}
            onChange={(e) => set({ ...s, closed: e.target.checked })}
          />{" "}
          Mark sprint as closed
        </label>
        {confirm && <p>All tasks will move back to the project backlog.</p>}
        <footer>
          {!!s.id && (
            <button
              className="delete"
              type="button"
              onClick={() => (confirm ? remove() : setConfirm(true))}
            >
              {confirm ? "Confirm delete" : "Delete sprint"}
            </button>
          )}
          <button className="btn primary">Save sprint</button>
        </footer>
      </form>
    </Dialog>
  );
}
export function ProjectEditor({
  initial,
  close,
  save,
}: {
  initial: Project;
  close: () => void;
  save: (p: Project) => void;
}) {
  const [p, set] = useState(initial);
  return (
    <Dialog title={p.id ? "Edit project" : "New project"} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (p.name.trim()) save(p);
        }}
      >
        <label>
          Project name
          <input
            required
            data-focus
            maxLength={40}
            value={p.name}
            onChange={(e) => set({ ...p, name: e.target.value })}
          />
        </label>
        <label>
          Description
          <input
            maxLength={110}
            value={p.desc}
            onChange={(e) => set({ ...p, desc: e.target.value })}
          />
        </label>
        <h4>Cover image</h4>
        <div className="covers">
          {["range", "trail", "design"].map((v) => (
            <button
              key={v}
              type="button"
              aria-label={v + " cover"}
              aria-pressed={p.cover === v}
              onClick={() => set({ ...p, cover: v })}
            >
              <img alt="" src={"/" + v + ".webp"} />
            </button>
          ))}
        </div>
        <footer>
          <button className="btn primary">Save project</button>
        </footer>
      </form>
    </Dialog>
  );
}

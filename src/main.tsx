import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  PanelLeft,
  Search,
  Plus,
  Check,
  Users,
  Inbox,
  SquareCheckBig,
  Star,
  ChevronRight,
  ChevronDown,
  CalendarDays,
  Columns3,
  List,
  ChartNoAxesCombined,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  ArrowUpDown,
  Keyboard,
  Settings2,
  Mountain,
  Globe2,
  Shapes,
  Pencil,
  Bell,
  Menu,
  X,
  Folder,
  ChevronsUpDown,
} from "lucide-react";
import {
  seed,
  read,
  move,
  states,
  priorities,
  key,
  short,
  code,
  iso,
  plus,
  stats,
  tags,
  type Task,
  type Project,
  type Sprint,
  type Data,
} from "./model";
import { Board, TaskList, Calendar, Analytics, State, Avatar } from "./Board";
import { Dialog, TaskEditor, ProjectEditor, SprintEditor } from "./Editors";
import "./style.css";
const views = ["Board", "List", "Calendar", "Analytics"];
const emptyFilter = { owner: "", priority: "", label: "" };
type Page =
  "Sprint board" | "Backlog" | "All sprints" | "My tasks" | "Team" | "Inbox";
const pages: Page[] = [
  "Sprint board",
  "Backlog",
  "All sprints",
  "My tasks",
  "Team",
  "Inbox",
];
function route() {
  const [pr, sp, path, v] = location.hash.slice(1).split("/");
  return {
    projectId: Number(pr) || 1,
    sprintId: Number(sp) || 1,
    page: pages[+path] || pages[0],
    view: views[+v] || "Board",
  };
}
function App() {
  const [db, setDb] = useState(read),
    [address, setAddress] = useState(route);
  const { page, view, projectId, sprintId } = address;
  const [menu, setMenu] = useState(""),
    [modal, setModal] = useState(""),
    [collapsed, setCollapsed] = useState(false),
    [mobile, setMobile] = useState(false),
    [sort, setSort] = useState("Manual"),
    [filter, setFilter] = useState(emptyFilter),
    [query, setQuery] = useState(""),
    [compact, setCompact] = useState(false),
    [error, setError] = useState(false);
  const [notice, setNotice] = useState<{ msg: string; previous?: Data }>(),
    [task, setTask] = useState<Task>(),
    [options, setOptions] = useState<Task>(),
    [sedit, setSedit] = useState<Sprint>(),
    [pedit, setPedit] = useState<Project>();
  const project = db.projects.find((p) => p.id === projectId) ?? db.projects[0];
  const sprints = db.sprints.filter((s) => s.project === project.id);
  const sprint = sprints.find((s) => s.id === sprintId) ?? sprints[0];
  const backlog = page === "Backlog" || (!sprint && page === "Sprint board");
  const inProject =
    page === "Sprint board" || page === "All sprints" || page === "Backlog";
  const mine = page === "My tasks",
    board = page === "Sprint board" && !backlog;
  const unread = db.events.filter((e) => !e.read).length;
  const isOpen = !!(task || modal || options || sedit || pedit);
  const people = db.people;
  function go(
    next: Page,
    pr = project.id,
    sp = sprint?.id || 0,
    v = next === "Sprint board" ? "Board" : "List",
  ) {
    const hash = [pr, sp, pages.indexOf(next), views.indexOf(v)].join("/");
    location.hash = hash;
    setAddress(route());
    setMobile(false);
    setMenu("");
    setModal("");
    setFilter(emptyFilter);
    setSort("Manual");
    window.scrollTo(0, 0);
  }
  function tab(v: string) {
    setAddress({ ...address, view: v });
    history.replaceState(
      null,
      "",
      "#" +
        [
          project.id,
          sprint?.id || 0,
          pages.indexOf(page),
          views.indexOf(v),
        ].join("/"),
    );
    setMenu("");
  }
  function commit(next: Partial<Data>, msg: string) {
    setNotice({ msg, previous: db });
    setDb({ ...db, ...next });
    setMenu("");
  }
  function undo() {
    if (notice?.previous) {
      setDb(notice.previous);
      setNotice({ msg: "Change undone" });
    }
  }
  function edit(t: Task) {
    setTask(t);
    setMenu("");
    setModal("");
    setOptions(undefined);
  }
  function create(status = 0, date?: string) {
    edit({
      id: 0,
      project: project.id,
      sprint: board ? sprint.id : 0,
      title: "",
      body: "",
      owner: 0,
      points: 3,
      hours: 0,
      priority: 1,
      date: date || iso(),
      tag: "Design",
      status,
      notes: [],
      checks: [],
      log: [],
    });
  }
  function save(t: Task) {
    const id = t.id || Math.max(100, ...db.tasks.map((x) => x.id)) + 1;
    const updated = {
      ...t,
      id,
      log: [
        ...t.log,
        (t.id ? "Edited" : "Created") + " · " + new Date().toLocaleString(),
      ],
    };
    commit(
      {
        tasks: t.id
          ? db.tasks.map((x) => (x.id === t.id ? updated : x))
          : [updated, ...db.tasks],
      },
      t.id ? "Changes saved" : "Task created",
    );
    setTask(undefined);
    setOptions(undefined);
  }
  function moveTask(
    id: number,
    status: number,
    over?: number,
    after?: boolean,
  ) {
    const moved = move(db.tasks, id, status, over, after);
    if (moved !== db.tasks) {
      if (sort !== "Manual") setSort("Manual");
      commit(
        { tasks: moved },
        db.tasks.find((x) => x.id === id)?.status === status
          ? "Order updated"
          : "Moved to " + states[status],
      );
    }
    setOptions(undefined);
  }
  function newSprint() {
    setMenu("");
    setSedit({
      name: "",
      id: 0,
      project: project.id,
      start: iso(),
      end: plus(iso(), 13),
      closed: false,
    });
  }
  function openSearch() {
    setQuery("");
    setModal("Search");
    setMobile(false);
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(db));
      setError(false);
    } catch {
      setError(true);
    }
  }, [db]);
  useEffect(() => {
    const back = () => {
      setAddress(route());
      setFilter(emptyFilter);
      setMenu("");
    };
    window.addEventListener("hashchange", back);
    return () => window.removeEventListener("hashchange", back);
  }, []);
  useEffect(() => {
    document.title = (inProject ? project.name : page) + " · TaskManager Pro";
  }, [page, project]);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => setNotice(undefined), 5500);
      return () => clearTimeout(id);
    }
  }, [notice]);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!(e.target as Element)?.closest(".popover")) setMenu("");
    }
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenu("");
        setMobile(false);
      }
      if (
        isOpen ||
        /INPUT|TEXTAREA|SELECT/.test((e.target as Element)?.tagName)
      )
        return;
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        openSearch();
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.key === "z" &&
        notice?.previous
      ) {
        e.preventDefault();
        undo();
      } else if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key === "/" || e.key === "?") {
          e.preventDefault();
          e.key === "/" ? openSearch() : setModal("Shortcuts");
        }
        if (e.key === "n" && (board || backlog || mine)) {
          e.preventDefault();
          create();
        }
        if (board && ["1", "2", "3", "4"].includes(e.key))
          tab(views[Number(e.key) - 1]);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keys);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keys);
    };
  });
  const source = db.tasks.filter((t) =>
    mine
      ? t.owner === 0
      : t.project === project.id && t.sprint === (backlog ? 0 : sprint?.id),
  );
  const tasks = source.filter(
    (t) =>
      (!filter.owner || t.owner === +filter.owner) &&
      (!filter.priority || t.priority === +filter.priority) &&
      (!filter.label || t.tag === filter.label),
  );
  if (sort === "Priority") tasks.sort((a, b) => b.priority - a.priority);
  if (sort === "Due date") tasks.sort((a, b) => a.date.localeCompare(b.date));
  if (sort === "Story points") tasks.sort((a, b) => b.points - a.points);
  const applied = Object.values(filter).filter(Boolean).length;
  const results = db.tasks.filter((t) =>
    [
      code(t),
      db.projects.find((p) => p.id === t.project)?.name,
      t.title,
      t.body,
      t.tag,
      people[t.owner].name,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const props = {
    tasks,
    people,
    edit,
    create,
    menu: setOptions,
    moveTask,
    compact,
    start: sprint?.start || iso(),
  };
  function toggle(m: string) {
    setMenu(m === menu ? "" : m);
  }
  const close = () => setModal("");
  function openProject(id: number) {
    const s =
      db.sprints.find((x) => x.project === id && !x.closed) ||
      db.sprints.find((x) => x.project === id);
    go(s ? "Sprint board" : "Backlog", id, s?.id || 0);
  }
  const nav = (p: Page, Icon: typeof Inbox) => (
    <button
      key={p}
      className={"nav " + (page === p ? "selected" : "")}
      onClick={() => go(p)}
      title={p}
    >
      <Icon size={17} />
      <span>{p}</span>
      {p === "Inbox" && !!unread && <small>{unread}</small>}
    </button>
  );
  const unreadList = (
    <div className="events">
      {db.events.map((e, i) => (
        <button
          key={i}
          onClick={() => {
            setDb({
              ...db,
              events: db.events.map((v, j) =>
                i === j ? { ...v, read: true } : v,
              ),
            });
            const t = db.tasks.find((t) => t.id === e.task);
            if (t) edit(t);
          }}
        >
          <span className={e.read ? "" : "dot"} />
          {e.text}
          <ChevronRight size={15} />
        </button>
      ))}
      {!!unread && (
        <button
          className="muted"
          onClick={() =>
            setDb({
              ...db,
              events: db.events.map((e) => ({ ...e, read: true })),
            })
          }
        >
          Mark all as read
        </button>
      )}
    </div>
  );
  return (
    <div
      className={
        "app " + (collapsed ? "collapsed " : "") + (mobile ? "opened" : "")
      }
    >
      {mobile && (
        <button
          aria-label="Close menu"
          className="scrim"
          onClick={() => setMobile(false)}
        />
      )}
      <aside>
        <div className="logo">
          <img src="/mark.svg" alt="" />
          TaskManager<span>Pro</span>
        </div>
        <button className="search" onClick={openSearch}>
          <Search size={17} />
          Search<kbd>⌘ K</kbd>
        </button>
        <nav>
          {nav("My tasks", SquareCheckBig)}
          {nav("Inbox", Inbox)}
          {nav("Team", Users)}
        </nav>
        <div className="navhead">
          Projects
          <button
            className="icon"
            aria-label="Create project"
            onClick={() =>
              setPedit({
                id: 0,
                name: "",
                cover: "range",
                desc: "",
                star: false,
              })
            }
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="projects">
          {db.projects.map((p) => {
            const Icon = [Folder, Mountain, Globe2, Shapes][p.id] || Folder;
            const active = p.id === project.id && inProject;
            return (
              <div key={p.id}>
                <button
                  className={"nav project " + (active ? "active" : "")}
                  onClick={() => openProject(p.id)}
                >
                  <span className={"project-icon icon" + p.id}>
                    <Icon size={15} />
                  </span>
                  <span>{p.name}</span>
                  {active ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronRight size={14} />
                  )}
                </button>
                {active && (
                  <nav className="tree">
                    {sprints.length > 0 && nav("Sprint board", Columns3)}
                    {nav("Backlog", Layers)}
                    {nav("All sprints", CalendarDays)}
                  </nav>
                )}
              </div>
            );
          })}
        </div>
        <div className="spacer" />
        <button className="nav" onClick={() => setModal("Shortcuts")}>
          <Keyboard size={17} />
          Shortcuts<kbd>?</kbd>
        </button>
        <button className="nav" onClick={() => setModal("Settings")}>
          <Settings2 size={17} />
          Settings
        </button>
        <button className="profile" onClick={() => go("Team")}>
          <Avatar person={people[0]} index={0} />
          <div>
            <b>{people[0].name}</b>
            <small>Demo workspace</small>
          </div>
          <ChevronsUpDown size={16} />
        </button>
      </aside>
      <main>
        <header className="bar">
          <button
            className="icon desk"
            aria-label="Toggle sidebar"
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft size={18} />
          </button>
          <button
            className="icon mobile"
            aria-label="Open menu"
            onClick={() => setMobile(true)}
          >
            <Menu size={21} />
          </button>
          <span className="divider" />
          <span className="crumb">{inProject ? "Projects" : "Workspace"}</span>
          <ChevronRight className="crumb" size={14} />
          <b>{inProject ? project.name : page}</b>
          {inProject && (
            <button
              className={"icon star " + (project.star ? "marked" : "")}
              aria-label={project.star ? "Unstar project" : "Star project"}
              aria-pressed={project.star}
              onClick={() =>
                commit(
                  {
                    projects: db.projects.map((p) =>
                      p.id === project.id ? { ...p, star: !p.star } : p,
                    ),
                  },
                  project.star ? "Removed from favorites" : "Project starred",
                )
              }
            >
              <Star size={16} fill={project.star ? "currentColor" : "none"} />
            </button>
          )}
          <div className="spacer" />
          <button
            className="people"
            aria-label="View team"
            onClick={() => go("Team")}
          >
            {people.slice(0, 4).map((p, i) => (
              <Avatar key={i} person={p} index={i} />
            ))}
            {people.length > 4 && (
              <span className="avatar">+{people.length - 4}</span>
            )}
          </button>
          <button
            className="icon round"
            title="Add member"
            aria-label="Add member"
            onClick={() => setModal("Member")}
          >
            <Plus size={16} />
          </button>
          <span className="divider" />
          <button
            aria-label="Notifications"
            onClick={() => setModal("Notifications")}
            className="icon bell"
          >
            <Bell size={19} />
            {!!unread && <i />}
          </button>
        </header>
        <div className="content">
          {error && (
            <p role="alert">
              Storage is unavailable. Changes will only last until you reload.
            </p>
          )}
          {inProject ? (
            <div
              className={"hero " + project.cover}
              style={{ backgroundImage: "url(/" + project.cover + ".webp)" }}
            >
              <div>
                <h1>{project.name}</h1>
                <p>{project.desc}</p>
              </div>
              <button
                className="editcover"
                aria-label="Edit project and cover"
                onClick={() => setPedit(project)}
              >
                <Pencil size={15} />
              </button>
            </div>
          ) : (
            <h1 className="plain">{page}</h1>
          )}
          {(board || backlog || mine) && (
            <>
              <div className="tabs">
                {board ? (
                  views.map((v, i) => {
                    const Icon = [
                      Columns3,
                      List,
                      CalendarDays,
                      ChartNoAxesCombined,
                    ][i];
                    return (
                      <button
                        key={v}
                        aria-pressed={view === v}
                        className={view === v ? "current" : ""}
                        onClick={() => tab(v)}
                      >
                        <Icon size={17} />
                        {v}
                      </button>
                    );
                  })
                ) : (
                  <h2>{backlog ? "Product backlog" : "Assigned to me"}</h2>
                )}
                <div className="spacer" />
                <button
                  className="btn primary new"
                  onClick={() => create()}
                  aria-label="New task"
                >
                  <Plus size={17} />
                  <span>New task</span>
                </button>
              </div>
              <div className="tools">
                {board ? (
                  <>
                    <div className="popover">
                      <button
                        className="sprint"
                        onClick={() => toggle("sprints")}
                      >
                        {sprint.name}
                        <ChevronDown size={16} />
                      </button>
                      {menu === "sprints" && (
                        <div className="pop left">
                          {sprints.map((s) => (
                            <button
                              key={s.id}
                              onClick={() =>
                                go("Sprint board", project.id, s.id, view)
                              }
                            >
                              {s.name}
                              {s.id === sprint.id && <Check size={15} />}
                            </button>
                          ))}
                          <hr />
                          <button
                            onClick={() => {
                              setSedit(sprint);
                              setMenu("");
                            }}
                          >
                            Edit sprint
                          </button>
                          <button onClick={newSprint}>New sprint</button>
                        </div>
                      )}
                    </div>
                    <span className="date">
                      <CalendarDays size={15} />
                      {short(sprint.start)} – {short(sprint.end)}
                      {sprint.closed ? " · Closed" : ""}
                    </span>
                  </>
                ) : (
                  <span>{tasks.length} tasks</span>
                )}
                <div className="spacer" />
                {!!applied && (
                  <button
                    className="clear"
                    onClick={() => setFilter(emptyFilter)}
                  >
                    Clear
                  </button>
                )}
                <div className="popover">
                  <button
                    className={"btn " + (applied ? "chosen" : "")}
                    onClick={() => toggle("filter")}
                    aria-label="Filter"
                  >
                    <SlidersHorizontal size={15} />
                    <span>Filter</span>
                    {applied || ""}
                  </button>
                  {menu === "filter" && (
                    <div className="pop filters">
                      {(["owner", "priority", "label"] as const).map((k, i) => (
                        <label key={k}>
                          {["Assignee", "Priority", "Label"][i]}
                          <select
                            value={filter[k]}
                            onChange={(e) =>
                              setFilter({ ...filter, [k]: e.target.value })
                            }
                          >
                            <option value="">All</option>
                            {(k === "owner"
                              ? people.map((p) => p.name)
                              : k === "priority"
                                ? priorities
                                : tags
                            ).map((x, j) => (
                              <option key={j} value={k === "label" ? x : j}>
                                {x}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}
                      <button onClick={() => setMenu("")}>
                        Show {tasks.length} tasks <Check size={15} />
                      </button>
                    </div>
                  )}
                </div>
                {(!board || view === "Board" || view === "List") && (
                  <div className="popover">
                    <button
                      className={"btn " + (sort === "Manual" ? "" : "chosen")}
                      aria-label="Sort"
                      onClick={() => toggle("sort")}
                    >
                      <ArrowUpDown size={15} />
                      <span>{sort === "Manual" ? "Sort" : sort}</span>
                    </button>
                    {menu === "sort" && (
                      <div className="pop">
                        {["Manual", "Priority", "Due date", "Story points"].map(
                          (x) => (
                            <button
                              key={x}
                              onClick={() => {
                                setSort(x);
                                setMenu("");
                              }}
                            >
                              {x}
                              {x === sort && <Check size={15} />}
                            </button>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              {!tasks.length && applied > 0 ? (
                <div className="empty">
                  No matching tasks{" "}
                  <button
                    className="btn"
                    onClick={() => setFilter(emptyFilter)}
                  >
                    Clear filters
                  </button>
                </div>
              ) : !board || view === "List" ? (
                <TaskList {...props} />
              ) : view === "Board" ? (
                <Board {...props} />
              ) : view === "Analytics" ? (
                <Analytics {...props} />
              ) : (
                <Calendar key={sprint.id} {...props} />
              )}
            </>
          )}
          {page === "All sprints" && (
            <>
              <div className="tabs">
                <h2>All sprints</h2>
                <div className="spacer" />
                <button className="btn primary" onClick={newSprint}>
                  <Plus size={17} />
                  New sprint
                </button>
              </div>
              <div className="sprints">
                {sprints.map((s) => {
                  const ts = db.tasks.filter((t) => t.sprint === s.id);
                  return (
                    <div key={s.id}>
                      <button
                        onClick={() => go("Sprint board", project.id, s.id)}
                      >
                        <b>{s.name}</b>
                        <span>
                          {short(s.start)} – {short(s.end)}{" "}
                          {s.closed ? " · Closed" : ""}
                        </span>
                        <span>
                          {stats(ts).done}/{ts.length} complete
                        </span>
                      </button>
                      <button
                        className="icon"
                        onClick={() => setSedit(s)}
                        aria-label={"Edit " + s.name}
                      >
                        <Pencil size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          {page === "Inbox" && unreadList}
          {page === "Team" && (
            <>
              <div className="tabs">
                <h2>{people.length} members</h2>
                <div className="spacer" />
                <button
                  className="btn primary"
                  onClick={() => setModal("Member")}
                >
                  <Plus size={17} />
                  Add member
                </button>
              </div>
              {people.map((p, i) => (
                <div className="stat member" key={i}>
                  <Avatar index={i} person={p} />
                  <div>
                    {p.name}
                    <small>{p.role}</small>
                  </div>
                  <b>
                    {
                      db.tasks.filter((t) => t.owner === i && t.status !== 3)
                        .length
                    }{" "}
                    open tasks
                  </b>
                </div>
              ))}
            </>
          )}
        </div>
      </main>
      {task && (
        <TaskEditor
          initial={task}
          db={db}
          save={save}
          close={() => setTask(undefined)}
          remove={() => {
            commit(
              {
                tasks: db.tasks.filter((t) => t.id !== task.id),
                events: db.events.filter((e) => e.task !== task.id),
              },
              "Task deleted",
            );
            setTask(undefined);
          }}
        />
      )}
      {options && (
        <Dialog title={options.title} close={() => setOptions(undefined)}>
          <div className="events">
            <button onClick={() => edit(options)}>
              <Pencil size={16} /> Edit details
            </button>
            {states.map((s, i) => (
              <button key={s} onClick={() => moveTask(options.id, i)}>
                <State n={i} />
                {s}
                {options.status === i && <Check size={16} />}
              </button>
            ))}
            {options.sprint !== 0 && (
              <button onClick={() => save({ ...options, sprint: 0 })}>
                <Layers size={16} />
                Move to backlog
              </button>
            )}
          </div>
        </Dialog>
      )}
      {sedit && (
        <SprintEditor
          initial={sedit}
          close={() => setSedit(undefined)}
          save={(s) => {
            const id = s.id || Math.max(...db.sprints.map((x) => x.id), 0) + 1;
            commit(
              {
                sprints: s.id
                  ? db.sprints.map((x) => (x.id === s.id ? s : x))
                  : [...db.sprints, { ...s, id }],
              },
              "Sprint saved",
            );
            setSedit(undefined);
            go("Sprint board", project.id, id);
          }}
          remove={() => {
            commit(
              {
                sprints: db.sprints.filter((s) => s.id !== sedit.id),
                tasks: db.tasks.map((t) =>
                  t.sprint === sedit.id ? { ...t, sprint: 0 } : t,
                ),
              },
              "Tasks returned to backlog",
            );
            setSedit(undefined);
            go("All sprints");
          }}
        />
      )}
      {pedit && (
        <ProjectEditor
          initial={pedit}
          close={() => setPedit(undefined)}
          save={(p) => {
            const id = p.id || Math.max(...db.projects.map((x) => x.id)) + 1;
            commit(
              {
                projects: p.id
                  ? db.projects.map((x) => (x.id === p.id ? p : x))
                  : [...db.projects, { ...p, id }],
              },
              "Project saved",
            );
            setPedit(undefined);
            if (!p.id) go("Backlog", id, 0);
          }}
        />
      )}
      {modal && (
        <Dialog title={modal === "Member" ? "Add member" : modal} close={close}>
          {modal === "Search" && (
            <>
              <input
                data-focus
                aria-label="Find tasks"
                placeholder="Search all projects, people and tasks…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results[0]) edit(results[0]);
                }}
              />
              <div className="events">
                {!query &&
                  db.projects
                    .filter((p) => p.star)
                    .map((p) => (
                      <button key={p.id} onClick={() => openProject(p.id)}>
                        <Star size={15} />
                        {p.name}
                      </button>
                    ))}
                {results.map((t) => (
                  <button key={t.id} onClick={() => edit(t)}>
                    <State n={t.status} />
                    <small>{code(t)}</small>
                    {t.title}
                  </button>
                ))}
                {!results.length && <p>No matching tasks</p>}
              </div>
            </>
          )}
          {modal === "Notifications" && unreadList}
          {modal === "Shortcuts" &&
            [
              ["Search workspace", "⌘ / Ctrl + K"],
              ["Create task", "N"],
              ["Switch sprint views", "1 – 4"],
              ["Move a focused card", "M"],
              ["Undo last change", "⌘ / Ctrl + Z"],
              ["Close dialog", "Esc"],
            ].map(([label, k]) => (
              <div className="stat" key={k}>
                {label}
                <kbd>{k}</kbd>
              </div>
            ))}
          {modal === "Member" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                commit(
                  {
                    people: [
                      ...people,
                      {
                        name: String(data.get("name")).trim(),
                        role: String(data.get("role")).trim(),
                      },
                    ],
                  },
                  "Member added",
                );
                close();
              }}
            >
              <p>Members are local to this demo. No invitation is sent.</p>
              <label>
                Name
                <input data-focus required name="name" maxLength={50} />
              </label>
              <label>
                Role
                <input required name="role" maxLength={50} />
              </label>
              <footer>
                <button className="btn primary">Add member</button>
              </footer>
            </form>
          )}
          {modal === "Settings" && (
            <>
              <label className="inline">
                <input
                  type="checkbox"
                  checked={compact}
                  onChange={() => setCompact(!compact)}
                />{" "}
                Compact board · hide cover images
              </label>
              <p>
                Sample data and edits stay in this browser. Reset restores the
                original projects.
              </p>
              <button
                className="btn"
                onClick={() => {
                  commit(seed(), "Workspace reset");
                  go("Sprint board", 1, 1);
                }}
              >
                <RotateCcw size={16} />
                Reset demo
              </button>
            </>
          )}
        </Dialog>
      )}
      {notice && (
        <div className="toast" role="status">
          <Check size={16} />
          {notice.msg}
          {notice.previous && <button onClick={undo}>Undo</button>}
          <button aria-label="Dismiss" onClick={() => setNotice(undefined)}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

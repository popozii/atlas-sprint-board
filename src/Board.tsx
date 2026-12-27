import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  pointerWithin,
  type CollisionDetection,
} from "@dnd-kit/core";
import {
  Check,
  Plus,
  MoreHorizontal,
  CalendarDays,
  ListChecks,
  MessageSquare,
  CheckCircle2,
  CircleDashed,
  CircleDot,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  states,
  short,
  stats,
  priorities,
  code,
  iso,
  plus,
  type Person,
  type Task,
} from "./model";
export function Avatar({ person, index }: { person: Person; index: number }) {
  return (
    <span
      title={person.name}
      aria-label={person.name}
      role="img"
      className={"avatar " + (index < 6 ? "photo" : "")}
      style={
        index < 6
          ? {
              backgroundPosition:
                (index % 3) * 50 + "% " + Math.floor(index / 3) * 100 + "%",
            }
          : {}
      }
    >
      {index >= 6 && person.name.slice(0, 1)}
    </span>
  );
}
export function State({ n }: { n: number }) {
  const Icon = [CircleDashed, CircleDot, Eye, CheckCircle2][n];
  return <Icon className={"state s" + n} size={17} strokeWidth={2.3} />;
}
function Priority({ n }: { n: number }) {
  return (
    <span
      className={"priority p" + n}
      role="img"
      aria-label={priorities[n] + " priority"}
      title={priorities[n] + " priority"}
    >
      {n === 3
        ? "!"
        : [1, 2, 3].map((i) => (
            <i
              key={i}
              style={{ height: i * 3 + 2, opacity: i > n + 1 ? 0.22 : 1 }}
            />
          ))}
    </span>
  );
}
export type Props = {
  tasks: Task[];
  people: Person[];
  edit: (task: Task) => void;
  create: (status: number, date?: string) => void;
  menu: (task: Task) => void;
  moveTask: (
    id: number,
    status: number,
    over?: number,
    after?: boolean,
  ) => void;
  compact: boolean;
  start: string;
};
function CardFace({
  t,
  b,
  overlay = false,
}: {
  t: Task;
  b: Props;
  overlay?: boolean;
}) {
  return (
    <>
      <div className="cardtop">
        <Priority n={t.priority} />
        <span>{code(t)}</span>
        <button
          className="icon more"
          aria-label={"Options for " + t.title}
          tabIndex={overlay ? -1 : 0}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            b.menu(t);
          }}
        >
          <MoreHorizontal size={17} />
        </button>
      </div>
      {t.image && !b.compact && (
        <img
          src={"/" + t.image + ".webp"}
          alt={
            t.image === "design"
              ? "Activity summary design on two phones"
              : "Runner on a mountain trail"
          }
          draggable={false}
        />
      )}
      <h3>{t.title}</h3>
      <div className="cardlabels">
        <span className={"tag " + t.tag}>{t.tag}</span>
        {t.checks.length > 0 && (
          <span className="count">
            <ListChecks size={15} />
            {t.checks.filter((c) => c.done).length}/{t.checks.length}
          </span>
        )}
        {!!t.notes.length && (
          <span className="count">
            <MessageSquare size={13} />
            {t.notes.length}
          </span>
        )}
      </div>
      <div className="cardfoot">
        <Avatar person={b.people[t.owner]} index={t.owner} />
        <span
          className={
            "due " + (t.date && t.date < iso() && t.status !== 3 ? "late" : "")
          }
        >
          {t.status === 3 ? <Check size={14} /> : <CalendarDays size={13} />}
          {short(t.date)}
        </span>
      </div>
    </>
  );
}
function Card({ t, b }: { t: Task; b: Props }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: t.id });
  const drop = useDroppable({
    id: "t" + t.id,
    data: { status: t.status, task: t.id },
  });
  return (
    <article ref={drop.setNodeRef} className={drop.isOver ? "hovered" : ""}>
      <div
        ref={setNodeRef}
        className={"task " + (isDragging ? "ghost" : "")}
        {...listeners}
        onClick={() => b.edit(t)}
      >
        <button
          className="open-card"
          onKeyDown={(e) => {
            if (e.key.toLowerCase() === "m") {
              e.preventDefault();
              b.menu(t);
            }
          }}
          aria-label={"Open " + t.title}
        />
        <CardFace t={t} b={b} />
      </div>
    </article>
  );
}
function Lane({ n, b }: { n: number; b: Props }) {
  const { setNodeRef, isOver } = useDroppable({
    id: "s" + n,
    data: { status: n },
  });
  const items = b.tasks.filter((t) => t.status === n);
  return (
    <section className={"lane " + (isOver ? "over" : "")} ref={setNodeRef}>
      <div className="lanehead">
        <State n={n} />
        <h2>{states[n]}</h2>
        <span>{items.length}</span>
        <button
          className="icon"
          aria-label={"Add to " + states[n]}
          onClick={() => b.create(n)}
        >
          <Plus size={17} />
        </button>
      </div>
      {items.map((t) => (
        <Card t={t} b={b} key={t.id} />
      ))}
      <button className="add" onClick={() => b.create(n)}>
        <Plus size={16} /> Add task
      </button>
    </section>
  );
}
const detect: CollisionDetection = (a) =>
  pointerWithin(a).sort(
    (a, b) =>
      Number(String(b.id).startsWith("t")) -
      Number(String(a.id).startsWith("t")),
  );
export function Board(b: Props) {
  const [drag, setDrag] = useState<Task>();
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 6 },
    }),
  );
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detect}
      onDragStart={(e) => setDrag(b.tasks.find((t) => t.id === e.active.id))}
      onDragCancel={() => setDrag(undefined)}
      onDragEnd={({ active, over }) => {
        setDrag(undefined);
        if (!over || !over.data.current) return;
        const r = active.rect.current.translated;
        b.moveTask(
          Number(active.id),
          over.data.current.status,
          over.data.current.task,
          !!r && r.top + r.height / 2 > over.rect.top + over.rect.height / 2,
        );
      }}
    >
      <div className={"board " + (b.compact ? "compact" : "")}>
        {states.map((_, i) => (
          <Lane n={i} b={b} key={i} />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {drag ? (
          <div className="task dragging">
            <CardFace b={b} t={drag} overlay />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
export function TaskList(b: Props) {
  return (
    <div className="list">
      {b.tasks.map((t) => (
        <button key={t.id} onClick={() => b.edit(t)}>
          <State n={t.status} />
          <small>{code(t)}</small>
          <strong>{t.title}</strong>
          <span className={"tag " + t.tag}>{t.tag}</span>
          <Priority n={t.priority} />
          <span>{short(t.date)}</span>
          <Avatar person={b.people[t.owner]} index={t.owner} />
        </button>
      ))}
      {!b.tasks.length && <p>No matching tasks</p>}
    </div>
  );
}
export function Calendar(b: Props) {
  const [month, setMonth] = useState(() => new Date(b.start + "T12:00:00"));
  const first = new Date(month.getFullYear(), month.getMonth(), 1, 12);
  const start = plus(iso(first), -(first.getDay() + 6) % 7);
  const change = (d: number) =>
    setMonth(new Date(first.getFullYear(), first.getMonth() + d, 1, 12));
  return (
    <>
      <div className="month">
        <button
          className="icon"
          aria-label="Previous month"
          onClick={() => change(-1)}
        >
          <ChevronLeft />
        </button>
        {month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        <button
          className="icon"
          aria-label="Next month"
          onClick={() => change(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="scroll">
        <div className="calendar">
          {"Mon Tue Wed Thu Fri Sat Sun".split(" ").map((day) => (
            <b key={day}>{day}</b>
          ))}
          {Array.from({ length: 42 }, (_, i) => {
            const date = plus(start, i);
            return (
              <div
                key={date}
                className={
                  date === iso()
                    ? "today"
                    : date.slice(0, 7) !== iso(first).slice(0, 7)
                      ? "other"
                      : ""
                }
              >
                <button title="Add task" onClick={() => b.create(0, date)}>
                  {Number(date.slice(-2))} <Plus size={14} />
                </button>
                {b.tasks
                  .filter((t) => t.date === date)
                  .map((t) => (
                    <button
                      key={t.id}
                      className={"event " + t.tag}
                      onClick={() => b.edit(t)}
                    >
                      {t.title}
                    </button>
                  ))}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
export function Analytics(b: Props) {
  const s = stats(b.tasks);
  return (
    <div className="report">
      <section>
        <h2>Delivery</h2>
        <h1>{s.percent}%</h1>
        <p>
          {s.earned} of {s.points} story points completed
        </p>
        <div className="track">
          {states.map((_, i) => (
            <span
              key={i}
              className={"s" + i}
              style={{
                flex: stats(b.tasks.filter((t) => t.status === i)).points,
              }}
            />
          ))}
        </div>
        {states.map((v, i) => (
          <div className="stat" key={i}>
            <State n={i} />
            {v}
            <b>{b.tasks.filter((t) => t.status === i).length} tasks</b>
          </div>
        ))}
      </section>
      <section>
        <h2>Logged hours</h2>
        {b.people.map((p, i) => {
          const hours = b.tasks
            .filter((t) => t.owner === i)
            .reduce((n, t) => n + t.hours, 0);
          return (
            <div key={i} className="stat">
              <Avatar index={i} person={p} />
              {p.name}
              <b>{hours} h</b>
            </div>
          );
        })}
      </section>
    </div>
  );
}

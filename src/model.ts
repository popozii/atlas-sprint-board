export const states = ["To do", "In progress", "In review", "Done"] as const;
export const priorities = ["Low", "Medium", "High", "Urgent"] as const;
export const tags = [
  "Design",
  "iOS",
  "Backend",
  "Research",
  "Growth",
  "QA",
  "Web",
  "Brand",
];
export type Task = {
  id: number;
  title: string;
  body: string;
  status: number;
  owner: number;
  tag: string;
  priority: number;
  points: number;
  date: string;
  sprint: number;
  project: number;
  image?: string;
  checks: { text: string; done: boolean }[];
  notes: string[];
  hours: number;
  log: string[];
};
export type Sprint = {
  id: number;
  name: string;
  project: number;
  start: string;
  end: string;
  closed: boolean;
};
export type Project = {
  id: number;
  name: string;
  desc: string;
  star: boolean;
  cover: string;
};
export type Person = { name: string; role: string };
export type Data = {
  tasks: Task[];
  people: Person[];
  projects: Project[];
  sprints: Sprint[];
  events: { text: string; task: number; read: boolean }[];
};
export function iso(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function plus(date: string, n: number) {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + n);
  return iso(d);
}
export const short = (s: string) =>
  s
    ? new Date(s + "T12:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "No date";
export function seed(): Data {
  const today = iso();
  const projects = [
    {
      id: 1,
      name: "Atlas Mobile",
      desc: "A trail running companion for iOS and Android.",
      star: true,
      cover: "range",
    },
    {
      id: 2,
      name: "Studio Website",
      desc: "A new home for the studio and its work.",
      star: false,
      cover: "design",
    },
    {
      id: 3,
      name: "Brand System",
      desc: "A shared design language across every touchpoint.",
      star: false,
      cover: "trail",
    },
  ];
  const people = [
    ["Mia Chen", "Product designer"],
    ["Noah Reed", "iOS engineer"],
    ["Zoe Davis", "Product lead"],
    ["Jun Park", "Backend engineer"],
    ["Ivy Moore", "Researcher"],
    ["Amir Ellis", "QA engineer"],
  ].map(([name, role]) => ({ name, role }));
  const sprints = [
    [1, 1, 4, -5],
    [2, 1, 5, 9],
    [3, 1, 3, -19],
    [4, 2, 2, -3],
    [5, 3, 1, -1],
  ].map(([id, project, n, start]) => ({
    id,
    name: "Sprint " + String(n).padStart(2, "0"),
    project,
    start: plus(today, start),
    end: plus(today, start + 13),
    closed: start < -14,
  }));
  const tasks: Task[] = [];
  function add(
    id: number,
    title: string,
    body: string,
    status: number,
    tag: string,
    owner: number,
    priority: number,
    day: number,
    points: number,
    checks: string[] = [],
    notes: string[] = [],
    image?: string,
    sprint = 1,
    project = 1,
  ) {
    tasks.push({
      id,
      title,
      body,
      status,
      tag,
      owner,
      priority,
      date: plus(today, day),
      points,
      checks: checks.map((t) => ({
        text: t.replace(/^\+/, " ").trim(),
        done: t.startsWith("+"),
      })),
      notes,
      image,
      sprint,
      project,
      hours: [0, 3, 5, 7][status],
      log: [],
    });
  }
  add(
    142,
    "Offline trail maps",
    "Let runners save a route before heading out of coverage. Show download size and the last sync time.",
    0,
    "iOS",
    1,
    2,
    3,
    8,
    [
      "+Define map regions",
      "Add a local cache",
      "Handle partial downloads",
      "Check low storage",
    ],
    [
      "Keep the elevation profile available offline too.",
      "Add a clear way to remove saved routes.",
    ],
  );
  add(
    143,
    "Interview first-time runners",
    "Talk to runners who completed their first trail this month. Capture where they lost confidence.",
    0,
    "Research",
    4,
    1,
    5,
    3,
    [],
    ["Include a mix of short and long routes."],
  );
  add(
    144,
    "Sync elevation data",
    "Match altitude samples to route timestamps and check for missing segments.",
    0,
    "Backend",
    3,
    1,
    6,
    5,
  );
  add(
    145,
    "Activity summary redesign",
    "Put pace, distance and the route trace together so runners can compare a recent run at a glance.",
    1,
    "Design",
    0,
    2,
    2,
    5,
    ["+Explore hierarchy", "+Review route contrast", "Check small screens"],
    [
      "The map should keep the full route in frame.",
      "Try a taller pace chart.",
      "The light map reads well.",
    ],
    "design",
  );
  add(
    146,
    "Apple Health integration",
    "Import workouts without creating duplicate activities.",
    1,
    "iOS",
    1,
    1,
    4,
    8,
    [
      "+Request permissions",
      "+Import workouts",
      "Reconcile duplicates",
      "Test offline",
    ],
  );
  add(
    147,
    "Route search endpoint",
    "Filter nearby trails by distance, ascent and difficulty.",
    1,
    "Backend",
    3,
    2,
    5,
    5,
  );
  add(
    148,
    "GPS accuracy on tight turns",
    "Compare switchbacks against a recorded trail and flag excessive smoothing.",
    2,
    "QA",
    5,
    3,
    1,
    3,
    ["+Record baseline", "+Compare route traces", "+Check battery usage"],
    ["Ready to test on the ridge loop."],
  );
  add(
    149,
    "Trail discovery artwork",
    "Review the cover treatment across the discovery feed and destination pages.",
    2,
    "Design",
    0,
    1,
    2,
    3,
    [],
    ["Check the crop on narrow screens."],
    "trail",
  );
  add(
    150,
    "Push notification copy",
    "Check weekly reminder language for clarity and tone.",
    2,
    "Growth",
    2,
    0,
    3,
    2,
  );
  add(
    151,
    "Route elevation profile",
    "Add a compact elevation chart below the route overview.",
    3,
    "Design",
    0,
    1,
    -1,
    5,
    [],
    ["The start and end markers are clear now."],
  );
  add(
    152,
    "Save favorite trails",
    "Bookmark trails from the map and access them from the profile.",
    3,
    "iOS",
    1,
    2,
    -2,
    3,
    ["+Save a trail", "+Remove a favorite", "+Sync across devices"],
  );
  add(
    153,
    "Session token refresh",
    "Keep active workouts running when a session expires.",
    3,
    "Backend",
    3,
    1,
    -2,
    5,
  );
  add(
    154,
    "Dark mode contrast audit",
    "Audit map labels and the recording screen under low light.",
    3,
    "QA",
    5,
    0,
    -4,
    2,
  );
  [
    "Group challenges",
    "Review privacy controls",
    "Export workout data",
    "Design gear tracker",
    "Segment splits",
    "Update route permissions",
    "Test map loading",
    "Set up landing page",
    "Case study grid",
    "Publish contact form",
    "Type scale",
    "Icon guidelines",
    "Color accessibility",
  ].forEach((name, i) => {
    const s = [0, 0, 0, 0, 2, 2, 3, 4, 4, 4, 5, 5, 5][i];
    add(
      155 + i,
      name,
      "Check the proposed workflow and document the acceptance criteria.",
      s === 3 ? 3 : i % 4,
      tags[i % tags.length],
      i % 6,
      i % 3,
      s === 2 ? 12 : s === 3 ? -10 : 4,
      3,
      [],
      [],
      undefined,
      s,
      s === 4 ? 2 : s === 5 ? 3 : 1,
    );
  });
  return {
    tasks,
    sprints,
    people,
    projects,
    events: [
      {
        text: "Mia updated the activity summary designs",
        task: 145,
        read: false,
      },
      { text: "Amir requested a GPS trace review", task: 148, read: false },
      { text: "Noah completed saved trails", task: 152, read: false },
    ],
  };
}
export function move(
  tasks: Task[],
  id: number,
  status: number,
  over?: number,
  after = false,
) {
  const task = tasks.find((t) => t.id === id);
  if (!task || id === over || !states[status]) return tasks;
  const rest = tasks.filter((t) => t.id !== id);
  const target = rest.findIndex(
    (t) =>
      t.id === over &&
      t.status === status &&
      t.sprint === task.sprint &&
      t.project === task.project,
  );
  rest.splice(target < 0 ? rest.length : target + Number(after), 0, {
    ...task,
    status,
    log:
      task.status === status
        ? task.log
        : [...task.log, "Moved to " + states[status]],
  });
  return rest;
}
export const stats = (ts: Task[]) => {
  const points = ts.reduce((a, t) => a + t.points, 0),
    done = ts.filter((t) => t.status === 3),
    earned = done.reduce((a, t) => a + t.points, 0);
  return {
    points,
    earned,
    done: done.length,
    percent: points ? Math.round((earned * 100) / points) : 0,
  };
};
export const code = (t: Task) =>
  ["", "ATL", "WEB", "BRD"][t.project]?.concat("-" + t.id) || "PRJ-" + t.id;
export const key = "tmp.atlas.v3";
export function read(): Data {
  try {
    const d = JSON.parse(localStorage.getItem(key) || "null");
    if (d?.projects?.length && d?.tasks && d?.people && d?.sprints && d?.events)
      return d;
  } catch {}
  return seed();
}

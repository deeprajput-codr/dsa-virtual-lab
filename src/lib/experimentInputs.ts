// What each experiment asks the student, in the same order as its Java program.
// The builder turns the answers into the exact lines the program reads from Scanner.
// Specs match the DSA Lab Manual programs in java-sources/.

export type Values = Record<string, number>;

export interface NumberField {
  kind: "number";
  id: string;
  label: string;
  def: number;
  min?: number;
  max?: number;
  hint?: string;
  // Only asked when this is true. Used for children that exist only when a parent is not -1.
  when?: (v: Values) => boolean;
}

export interface ListField {
  kind: "list";
  id: string;
  label: string;
  // How many items to ask for, from the values entered so far.
  count: (v: Values) => number;
  def: (i: number) => number;
  min?: number;
  max?: number;
  hint?: string;
  // Only asked when this is true, the same as number fields.
  when?: (v: Values) => boolean;
}

export type Field = NumberField | ListField;

export interface MenuOption {
  id: string;
  label: string;
  choice: number;
  valueLabel?: string;
  valueDef?: number;
}

export interface MenuStep {
  option: string;
  value: string;
}

interface Common {
  summary: string;
  lookFor: string;
}

export interface FieldsSpec extends Common {
  mode: "fields";
  fields: Field[];
}

export interface MenuSpec extends Common {
  mode: "menu";
  setup: NumberField[];
  options: MenuOption[];
  exitChoice: number;
  exampleSteps: MenuStep[];
}

export type ExperimentInput = FieldsSpec | MenuSpec;

export interface BuilderState {
  numbers: Record<string, string>;
  lists: Record<string, string[]>;
  steps: MenuStep[];
}

export interface Explained {
  text: string;
  value: string;
}

export interface Built {
  lines: string[];
  explained: Explained[];
  errors: string[];
}

// ---------- helpers ----------

const SORT_DEFAULTS = [64, 34, 25, 12, 22, 11, 90, 8, 40, 15, 70, 3];
const SORTED_DEFAULTS = [10, 20, 30, 40, 50, 60, 70, 80];

function sizeField(label: string, def: number, max = 20): NumberField {
  return { kind: "number", id: "n", label, def, min: 1, max };
}

function arrayFields(defaults: number[]): Field[] {
  return [
    sizeField("How many elements?", 5, 12),
    {
      kind: "list",
      id: "e",
      label: "Element",
      count: (v) => v.n ?? 0,
      def: (i) => defaults[i] ?? i + 1,
      min: -999,
      max: 999,
    },
  ];
}

const sortSummary = (name: string) =>
  `${name} reorders the numbers you enter into ascending order and prints the array after each step.`;

// ---------- the 17 experiments ----------

const SPECS: Record<string, ExperimentInput> = {
  "array-operations": {
    mode: "fields",
    summary: "Builds an array, inserts a value at a position, deletes the element at a position, then prints the array.",
    lookFor: "The array after the insertion, the array after the deletion, and the final traversal.",
    fields: [
      { kind: "number", id: "n", label: "How many elements in the array?", def: 4, min: 1, max: 10 },
      { kind: "list", id: "e", label: "Element", count: (v) => v.n ?? 0, def: (i) => (i + 1) * 10, min: -999, max: 999 },
      { kind: "number", id: "pos", label: "Insert at which position? (0 to the size)", def: 1, min: 0, max: 10 },
      { kind: "number", id: "val", label: "Value to insert", def: 99, min: -999, max: 999 },
      { kind: "number", id: "del", label: "Delete the element at which position?", def: 0, min: 0, max: 10 },
    ],
  },

  stack: {
    mode: "menu",
    summary: "A stack is last in, first out. Push adds on top, Pop removes from the top, Peek shows the top without removing it.",
    lookFor: "The top element after each push, the popped value, and the stack contents when you display it.",
    setup: [sizeField("Stack size (how many values it can hold)", 3, 10)],
    options: [
      { id: "push", label: "Push", choice: 1, valueLabel: "Value to push", valueDef: 10 },
      { id: "pop", label: "Pop", choice: 2 },
      { id: "peek", label: "Peek (show top)", choice: 3 },
      { id: "display", label: "Display", choice: 4 },
    ],
    exitChoice: 5,
    exampleSteps: [
      { option: "push", value: "10" },
      { option: "push", value: "20" },
      { option: "peek", value: "" },
      { option: "pop", value: "" },
      { option: "display", value: "" },
    ],
  },

  queue: {
    mode: "menu",
    summary: "A queue is first in, first out. Enqueue adds at the rear, Dequeue removes from the front.",
    lookFor: "Values leave in the same order they arrived. Dequeue removes the oldest value.",
    setup: [sizeField("Queue size (how many values it can hold)", 3, 10)],
    options: [
      { id: "enqueue", label: "Enqueue (add at rear)", choice: 1, valueLabel: "Value to add", valueDef: 5 },
      { id: "dequeue", label: "Dequeue (remove from front)", choice: 2 },
      { id: "display", label: "Display", choice: 3 },
    ],
    exitChoice: 4,
    exampleSteps: [
      { option: "enqueue", value: "5" },
      { option: "enqueue", value: "10" },
      { option: "display", value: "" },
      { option: "dequeue", value: "" },
    ],
  },

  "circular-queue": {
    mode: "menu",
    summary: "A circular queue reuses free space at the start, so the rear wraps back to index 0.",
    lookFor: "After a dequeue, a new enqueue can fill the space at the start again.",
    setup: [sizeField("Queue size (how many slots)", 3, 10)],
    options: [
      { id: "enqueue", label: "Enqueue (add at rear)", choice: 1, valueLabel: "Value to add", valueDef: 5 },
      { id: "dequeue", label: "Dequeue (remove from front)", choice: 2 },
      { id: "display", label: "Display", choice: 3 },
    ],
    exitChoice: 4,
    exampleSteps: [
      { option: "enqueue", value: "5" },
      { option: "enqueue", value: "10" },
      { option: "display", value: "" },
      { option: "dequeue", value: "" },
      { option: "display", value: "" },
    ],
  },

  "singly-linked-list": {
    mode: "menu",
    summary: "A singly linked list is a chain of nodes where each node points only to the next one.",
    lookFor: "Each insert adds a node at the end. Delete removes the first node. Display shows the chain with arrows.",
    setup: [],
    options: [
      { id: "insert", label: "Insert (add at end)", choice: 1, valueLabel: "Value to add", valueDef: 10 },
      { id: "delete", label: "Delete (remove first node)", choice: 2 },
      { id: "display", label: "Display", choice: 3 },
    ],
    exitChoice: 4,
    exampleSteps: [
      { option: "insert", value: "10" },
      { option: "insert", value: "20" },
      { option: "insert", value: "30" },
      { option: "display", value: "" },
      { option: "delete", value: "" },
      { option: "display", value: "" },
    ],
  },

  "doubly-linked-list": {
    mode: "menu",
    summary: "A doubly linked list has nodes that point to both the next and the previous node.",
    lookFor: "Forward shows the list from the head, backward shows it from the tail.",
    setup: [],
    options: [
      { id: "insert", label: "Insert (add at end)", choice: 1, valueLabel: "Value to add", valueDef: 10 },
      { id: "delete", label: "Delete (remove first node)", choice: 2 },
      { id: "forward", label: "Display forward", choice: 3 },
      { id: "backward", label: "Display backward", choice: 4 },
    ],
    exitChoice: 5,
    exampleSteps: [
      { option: "insert", value: "10" },
      { option: "insert", value: "20" },
      { option: "insert", value: "30" },
      { option: "forward", value: "" },
      { option: "backward", value: "" },
      { option: "delete", value: "" },
      { option: "forward", value: "" },
    ],
  },

  "binary-search-tree": {
    mode: "fields",
    summary: "A binary search tree keeps smaller values on the left and bigger values on the right. Inorder prints the values sorted.",
    lookFor: "The inorder list is sorted. Search says whether the value is in the tree.",
    fields: [
      sizeField("How many values to insert?", 5, 10),
      {
        kind: "list",
        id: "v",
        label: "Value",
        count: (v) => v.n ?? 0,
        def: (i) => [50, 30, 70, 20, 40, 60, 80, 10][i] ?? 90 + i,
        min: -999,
        max: 999,
      },
      { kind: "number", id: "s", label: "Value to search for", def: 40, min: -999, max: 999 },
    ],
  },

  "tree-traversal": {
    mode: "fields",
    summary: "Builds a small tree from the children you enter, then visits it in inorder, preorder and postorder.",
    lookFor: "Inorder is left, root, right. Preorder is root first. Postorder is root last.",
    fields: [
      { kind: "number", id: "root", label: "Root value", def: 1, min: -999, max: 999 },
      { kind: "number", id: "rl", label: "Left child of the root (-1 means no child)", def: 2, min: -1, max: 999 },
      { kind: "number", id: "rr", label: "Right child of the root (-1 means no child)", def: 3, min: -1, max: 999 },
      {
        kind: "number",
        id: "ll",
        label: "Left child of the left node (-1 means no child)",
        def: 4,
        min: -1,
        max: 999,
        when: (v) => v.rl !== undefined && v.rl !== -1,
      },
      {
        kind: "number",
        id: "lr",
        label: "Right child of the left node (-1 means no child)",
        def: -1,
        min: -1,
        max: 999,
        when: (v) => v.rl !== undefined && v.rl !== -1,
      },
      {
        kind: "number",
        id: "rlc",
        label: "Left child of the right node (-1 means no child)",
        def: -1,
        min: -1,
        max: 999,
        when: (v) => v.rr !== undefined && v.rr !== -1,
      },
      {
        kind: "number",
        id: "rrc",
        label: "Right child of the right node (-1 means no child)",
        def: 5,
        min: -1,
        max: 999,
        when: (v) => v.rr !== undefined && v.rr !== -1,
      },
    ],
  },

  "bubble-sort": {
    mode: "fields",
    summary: sortSummary("Bubble Sort"),
    lookFor: "Bubble sort moves the largest value to the end in each pass.",
    fields: arrayFields(SORT_DEFAULTS),
  },
  "selection-sort": {
    mode: "fields",
    summary: sortSummary("Selection Sort"),
    lookFor: "Each pass places the smallest remaining value at the front.",
    fields: arrayFields(SORT_DEFAULTS),
  },
  "insertion-sort": {
    mode: "fields",
    summary: sortSummary("Insertion Sort"),
    lookFor: "Each value is inserted into the sorted part on its left.",
    fields: arrayFields(SORT_DEFAULTS),
  },
  "merge-sort": {
    mode: "fields",
    summary: sortSummary("Merge Sort"),
    lookFor: "The array is split in halves, each half is sorted, then merged.",
    fields: arrayFields(SORT_DEFAULTS),
  },
  "quick-sort": {
    mode: "fields",
    summary: sortSummary("Quick Sort"),
    lookFor: "The last value is the pivot. Each partition puts smaller values before it.",
    fields: arrayFields(SORT_DEFAULTS),
  },

  "linear-search": {
    mode: "fields",
    summary: "Checks each element one by one from the start until it finds the value or reaches the end.",
    lookFor: "The position where the value is found, or a not found message.",
    fields: [
      sizeField("How many elements in the array?", 5, 12),
      { kind: "list", id: "e", label: "Element", count: (v) => v.n ?? 0, def: (i) => SORTED_DEFAULTS[i] ?? 90, min: -999, max: 999 },
      { kind: "number", id: "key", label: "Element to search for", def: 30, min: -999, max: 999 },
    ],
  },

  "binary-search": {
    mode: "fields",
    summary: "Looks at the middle element and throws away the half that cannot contain the value. The array must be sorted.",
    lookFor: "Each step shows the middle position. The search stops when the value is found.",
    fields: [
      sizeField("How many elements in the array?", 5, 12),
      { kind: "list", id: "e", label: "Element (in ascending order)", count: (v) => v.n ?? 0, def: (i) => SORTED_DEFAULTS[i] ?? 90, min: -999, max: 999 },
      { kind: "number", id: "key", label: "Element to search for", def: 40, min: -999, max: 999 },
    ],
  },

  "bfs-and-dfs": {
    mode: "fields",
    summary: "A graph is a set of nodes and edges. BFS visits neighbours level by level. DFS goes as deep as possible first.",
    lookFor: "BFS visits all close nodes first. DFS follows one path to the end before going back.",
    fields: [
      { kind: "number", id: "n", label: "How many vertices (nodes)?", def: 4, min: 1, max: 8 },
      {
        kind: "list",
        id: "m",
        label: "Adjacency matrix value (row by row, 0 or 1)",
        count: (v) => (v.n ?? 0) * (v.n ?? 0),
        def: (i) => [0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0][i] ?? 0,
        min: 0,
        max: 1,
      },
      { kind: "number", id: "start", label: "Starting vertex", def: 0, min: 0, max: 7 },
    ],
  },

  hashing: {
    mode: "fields",
    summary: "The hash of a key is key mod table size. If that slot is taken, linear probing moves to the next free slot.",
    lookFor: "Keys that collide are moved to the next free index. Search follows the same path.",
    fields: [
      { kind: "number", id: "size", label: "Hash table size", def: 7, min: 1, max: 20 },
      { kind: "number", id: "n", label: "How many elements to insert?", def: 5, min: 1, max: 20 },
      { kind: "list", id: "k", label: "Element", count: (v) => v.n ?? 0, def: (i) => [10, 17, 24, 3, 31][i] ?? 40 + i, min: -999, max: 999 },
      { kind: "number", id: "key", label: "Element to search for", def: 24, min: -999, max: 999 },
    ],
  },
};

export function experimentInputFor(slug: string): ExperimentInput | undefined {
  return SPECS[slug];
}

// ---------- building ----------

function parseWhole(text: string): number | null {
  const t = text.trim();
  return /^-?\d+$/.test(t) ? Number(t) : null;
}

// "How many elements?" reads better as "How many elements" in an error message.
const plain = (label: string) => label.replace(/[?:]\s*$/, "");

function checkRange(label: string, n: number, min: number | undefined, max: number | undefined, errors: string[]) {
  if (min !== undefined && n < min) errors.push(`${label}: use ${min} or more.`);
  if (max !== undefined && n > max) errors.push(`${label}: use ${max} or less.`);
}

// Values entered so far, for showing and hiding conditional fields.
export function currentValues(spec: FieldsSpec | MenuSpec, state: BuilderState): Values {
  const v: Values = {};
  const numberFields = spec.mode === "fields" ? spec.fields.filter((f): f is NumberField => f.kind === "number") : spec.setup;
  for (const f of numberFields) {
    const n = parseWhole(state.numbers[f.id] ?? String(f.def));
    if (n !== null) v[f.id] = n;
  }
  return v;
}

export function defaultBuilderState(spec: ExperimentInput): BuilderState {
  const numbers: Record<string, string> = {};
  const lists: Record<string, string[]> = {};
  if (spec.mode === "fields") {
    for (const f of spec.fields) if (f.kind === "number") numbers[f.id] = String(f.def);
  } else {
    for (const f of spec.setup) numbers[f.id] = String(f.def);
  }
  const state: BuilderState = { numbers, lists, steps: spec.mode === "menu" ? [...spec.exampleSteps] : [] };
  return syncLists(spec, state);
}

// Makes each list have exactly as many items as the program will ask for, keeping what was typed.
export function syncLists(spec: ExperimentInput, state: BuilderState): BuilderState {
  if (spec.mode !== "fields") return state;
  const v = currentValues(spec, state);
  const lists: Record<string, string[]> = { ...state.lists };
  for (const f of spec.fields) {
    if (f.kind !== "list") continue;
    const count = Math.max(0, Math.min(20, f.count(v)));
    const old = lists[f.id] ?? [];
    lists[f.id] = Array.from({ length: count }, (_, i) => old[i] ?? String(f.def(i)));
  }
  return { ...state, lists };
}

export function buildLines(spec: ExperimentInput, state: BuilderState): Built {
  const lines: string[] = [];
  const explained: Explained[] = [];
  const errors: string[] = [];

  if (spec.mode === "fields") {
    const v: Values = {};
    for (const f of spec.fields) {
      if (f.when && !f.when(v)) continue;
      if (f.kind === "number") {
        const raw = state.numbers[f.id] ?? String(f.def);
        const n = parseWhole(raw);
        if (n === null) errors.push(`${plain(f.label)}: type a whole number.`);
        else {
          checkRange(f.label, n, f.min, f.max, errors);
          v[f.id] = n;
        }
        lines.push(n === null ? raw : String(n));
        explained.push({ text: f.label, value: raw });
      } else {
        const count = Math.max(0, f.count(v));
        const items = state.lists[f.id] ?? [];
        for (let i = 0; i < count; i++) {
          const raw = items[i] ?? String(f.def(i));
          const n = parseWhole(raw);
          if (n === null) errors.push(`${plain(f.label)} ${i + 1}: type a whole number.`);
          else checkRange(`${plain(f.label)} ${i + 1}`, n, f.min, f.max, errors);
          lines.push(n === null ? raw : String(n));
          explained.push({ text: `${f.label} ${i + 1}`, value: raw });
        }
      }
    }
    return { lines, explained, errors };
  }

  for (const f of spec.setup) {
    const raw = state.numbers[f.id] ?? String(f.def);
    const n = parseWhole(raw);
    if (n === null) errors.push(`${plain(f.label)}: type a whole number.`);
    else checkRange(plain(f.label), n, f.min, f.max, errors);
    lines.push(n === null ? raw : String(n));
    explained.push({ text: f.label, value: raw });
  }

  if (state.steps.length === 0) errors.push("Add at least one step from the menu.");

  state.steps.forEach((step, i) => {
    const opt = spec.options.find((o) => o.id === step.option);
    if (!opt) {
      errors.push(`Step ${i + 1}: choose an operation.`);
      return;
    }
    lines.push(String(opt.choice));
    explained.push({ text: `Step ${i + 1}: menu choice for "${opt.label}"`, value: String(opt.choice) });
    if (opt.valueLabel) {
      const n = parseWhole(step.value);
      if (n === null) errors.push(`Step ${i + 1} (${opt.label}): type a whole number for ${opt.valueLabel.toLowerCase()}.`);
      lines.push(n === null ? step.value : String(n));
      explained.push({ text: `   ${opt.valueLabel}`, value: step.value });
    }
  });

  lines.push(String(spec.exitChoice));
  explained.push({ text: "Exit the program (menu choice)", value: String(spec.exitChoice) });
  return { lines, explained, errors };
}

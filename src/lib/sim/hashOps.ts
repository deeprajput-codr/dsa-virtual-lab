import type { Step } from "./types";

export const HASH_SIZE = 7;

export type HashFn = "division" | "multiplicative";

export const HASH_FN_NAMES: Record<HashFn, string> = {
  division: "Division method: key mod 7",
  multiplicative: "Multiplicative method: floor(7 × frac(key × 0.618…))",
};

export function hashOf(key: number, fn: HashFn): number {
  const k = Math.abs(key);
  if (fn === "division") return k % HASH_SIZE;
  const frac = (k * 0.6180339887) % 1;
  return Math.floor(HASH_SIZE * frac);
}

// ---------- Linear probing ----------

export interface LinearState {
  table: (number | null)[];
  // Slot being examined right now.
  probe: number | null;
  // The key's home slot (its hash value).
  home: number | null;
}

export type ProbeOp = { kind: "insert"; key: number } | { kind: "search"; key: number };

export function emptyLinearTable(): LinearState {
  return { table: Array(HASH_SIZE).fill(null), probe: null, home: null };
}

export function buildLinearProbeSteps(initial: LinearState, op: ProbeOp, fn: HashFn): Step<LinearState>[] {
  const steps: Step<LinearState>[] = [];
  const table = [...initial.table];
  let probe: number | null = null;
  let home: number | null = null;

  const push = (title: string, explanation: string) =>
    steps.push({ state: { table: [...table], probe, home }, highlight: probe, title, explanation });

  const h = hashOf(op.key, fn);
  home = h;
  push("Compute hash", `hash(${op.key}) = ${h} using the ${fn} method. Start looking at slot ${h}.`);

  for (let i = 0; i < HASH_SIZE; i++) {
    const idx = (h + i) % HASH_SIZE;
    probe = idx;
    const occupant = table[idx];

    if (op.kind === "insert") {
      if (occupant === null) {
        table[idx] = op.key;
        push("Insert", `Slot ${idx} is empty, so ${op.key} is stored there${i > 0 ? ` after ${i} collision${i > 1 ? "s" : ""}` : ""}.`);
        probe = null;
        push("Insert complete", `${op.key} is in slot ${idx}.`);
        return steps;
      }
      if (occupant === op.key) {
        push("Duplicate", `${op.key} is already in slot ${idx}. Duplicates are not stored.`);
        return steps;
      }
      push("Collision", `Slot ${idx} holds ${occupant}. Collision, so probe the next slot: (${h} + ${i + 1}) mod ${HASH_SIZE} = ${(h + i + 1) % HASH_SIZE}.`);
    } else {
      if (occupant === op.key) {
        push("Found", `${op.key} is in slot ${idx}, found after ${i + 1} probe${i > 0 ? "s" : ""}.`);
        return steps;
      }
      if (occupant === null) {
        push("Not found", `Slot ${idx} is empty, so ${op.key} cannot be in the table.`);
        return steps;
      }
      push("Probe", `Slot ${idx} holds ${occupant}, not ${op.key}. Keep probing.`);
    }
  }

  probe = null;
  push(op.kind === "insert" ? "Table full" : "Not found", op.kind === "insert"
    ? `Every slot has been checked and none is free, so ${op.key} cannot be inserted.`
    : `Every slot has been checked, so ${op.key} is not in the table.`);
  return steps;
}

// ---------- Separate chaining ----------

export interface ChainState {
  buckets: number[][];
  // Bucket being examined right now.
  bucket: number | null;
  // Item inside that bucket being compared, or null.
  item: number | null;
}

export function emptyChainTable(): ChainState {
  return { buckets: Array.from({ length: HASH_SIZE }, () => []), bucket: null, item: null };
}

export function buildChainingSteps(initial: ChainState, op: ProbeOp, fn: HashFn): Step<ChainState>[] {
  const steps: Step<ChainState>[] = [];
  const buckets = initial.buckets.map((b) => [...b]);
  let bucket: number | null = null;
  let item: number | null = null;

  const push = (title: string, explanation: string) =>
    steps.push({
      state: { buckets: buckets.map((b) => [...b]), bucket, item },
      highlight: bucket,
      title,
      explanation,
    });

  const h = hashOf(op.key, fn);
  bucket = h;
  push("Compute hash", `hash(${op.key}) = ${h}. The key belongs in bucket ${h}.`);

  const chain = buckets[h];
  for (let i = 0; i < chain.length; i++) {
    item = i;
    if (chain[i] === op.key) {
      push(op.kind === "insert" ? "Duplicate" : "Found", op.kind === "insert"
        ? `${op.key} is already in bucket ${h}. Duplicates are not stored.`
        : `${op.key} is in bucket ${h} at chain position ${i + 1}.`);
      item = null;
      return steps;
    }
    push("Walk chain", `Bucket ${h} chain position ${i + 1} holds ${chain[i]}, not ${op.key}.`);
  }
  item = null;

  if (op.kind === "search") {
    push("Not found", `${op.key} is not in bucket ${h}, so it is not in the table.`);
    return steps;
  }

  if (chain.length > 0) {
    push("Collision", `Bucket ${h} already has ${chain.length} item${chain.length > 1 ? "s" : ""}. Add ${op.key} to the end of the chain.`);
  }
  chain.push(op.key);
  item = chain.length - 1;
  push("Insert", `${op.key} is appended to bucket ${h}. Chain length is now ${chain.length}.`);
  item = null;
  bucket = null;
  push("Insert complete", `${op.key} is stored in bucket ${h}.`);
  return steps;
}

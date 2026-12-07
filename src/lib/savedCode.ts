// Saves a student's own edits in this browser, so they survive a page reload.
// Each experiment has its own key. Reset removes the saved edit and restores the original program.

const CODE_KEY = (slug: string) => `dsa-lab:code:${slug}`;
const INPUT_KEY = (slug: string) => `dsa-lab:input:${slug}`;

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be full or disabled. Editing still works, it just will not survive a reload.
  }
}

function remove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to remove if storage is unavailable.
  }
}

export const loadCode = (slug: string) => read(CODE_KEY(slug));
export const saveCode = (slug: string, code: string) => write(CODE_KEY(slug), code);
export const clearCode = (slug: string) => remove(CODE_KEY(slug));

export const loadInput = (slug: string) => read(INPUT_KEY(slug));
export const saveInput = (slug: string, input: string) => write(INPUT_KEY(slug), input);

// The input form's answers, so they survive a reload.
const BUILDER_KEY = (slug: string) => `dsa-lab:builder:${slug}`;

export function loadBuilder<T>(slug: string): T | null {
  const raw = read(BUILDER_KEY(slug));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveBuilder(slug: string, state: unknown) {
  write(BUILDER_KEY(slug), JSON.stringify(state));
}

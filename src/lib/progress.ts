import { useEffect, useState } from 'react';

const STORAGE_KEY = 'linear-algebra-course-progress-v1';

function loadProgress(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return new Set<string>(arr.map(String));
    }
  } catch {
    // ignore storage errors
  }
  return new Set<string>();
}

let completed = loadProgress();
const listeners = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  } catch {
    // ignore quota errors
  }
}

function emit() {
  listeners.forEach((fn) => fn());
}

export function markCompleted(id: string) {
  if (completed.has(id)) return;
  completed.add(id);
  save();
  emit();
}

export function clearProgress() {
  completed = new Set<string>();
  save();
  emit();
}

/** Subscribe to the in-browser progress store; returns the live Set. */
export function useProgress(): Set<string> {
  const [, setTick] = useState(0);
  useEffect(() => {
    const onChange = () => setTick((t) => t + 1);
    listeners.add(onChange);
    // Child effects (markCompleted) can run before this subscription mounts,
    // so refresh once on subscribe to pick up any changes made during mount.
    setTick((t) => t + 1);
    return () => {
      listeners.delete(onChange);
    };
  }, []);
  return completed;
}

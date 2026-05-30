import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'taskping_tasks';

// ─── Load tasks from storage ──────────────────────────────────────────────────
export async function loadTasks() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ─── Save tasks to storage ────────────────────────────────────────────────────
export async function saveTasks(tasks) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ─── Add a task ───────────────────────────────────────────────────────────────
export async function addTask(task) {
  const tasks = await loadTasks();
  const updated = [...tasks, task];
  await saveTasks(updated);
  return updated;
}

// ─── Update a task (e.g. attach notificationId after scheduling) ──────────────
export async function updateTask(taskId, changes) {
  const tasks = await loadTasks();
  const updated = tasks.map((t) => (t.id === taskId ? { ...t, ...changes } : t));
  await saveTasks(updated);
  return updated;
}

// ─── Delete a task ────────────────────────────────────────────────────────────
export async function deleteTask(taskId) {
  const tasks = await loadTasks();
  const updated = tasks.filter((t) => t.id !== taskId);
  await saveTasks(updated);
  return updated;
}

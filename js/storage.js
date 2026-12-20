const STORAGE_TEAM = 'team_planner_team';
const STORAGE_TASKS = 'team_planner_tasks';

function loadTeam() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_TEAM)) || { name: '', members: [] };
  } catch {
    return { name: '', members: [] };
  }
}

function saveTeam(team) {
  localStorage.setItem(STORAGE_TEAM, JSON.stringify(team));
}

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_TASKS)) || [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasks));
}

const STORAGE_TEAMS = 'tp_teams';
const STORAGE_TASKS = 'tp_tasks';
const STORAGE_ACTIVE = 'tp_active_team';

function loadTeams() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_TEAMS)) || [];
  } catch {
    return [];
  }
}

function saveTeams(teams) {
  localStorage.setItem(STORAGE_TEAMS, JSON.stringify(teams));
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

function getActiveTeamId() {
  return localStorage.getItem(STORAGE_ACTIVE);
}

function setActiveTeamId(id) {
  localStorage.setItem(STORAGE_ACTIVE, id);
}

function getActiveTeam() {
  const id = getActiveTeamId();
  return loadTeams().find((t) => String(t.id) === String(id)) || null;
}

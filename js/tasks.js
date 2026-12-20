function renderTasks() {
  const list = document.getElementById('tasks-list');
  const filter = document.getElementById('task-filter');
  if (!list) return;

  const tasks = loadTasks();
  const status = filter ? filter.value : 'all';

  const filtered = tasks.filter((t) => status === 'all' || t.status === status);

  list.textContent = '';

  if (!filtered.length) {
    const li = document.createElement('li');
    li.textContent = 'Задач нет.';
    li.classList.add('empty');
    list.append(li);
    return;
  }

  const sorted = [...filtered].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  sorted.forEach((task) => {
    const li = document.createElement('li');

    const title = document.createElement('strong');
    title.textContent = task.title;

    const meta = document.createElement('p');
    meta.classList.add('muted');
    meta.textContent = `Навыки: ${task.skills.join(', ')}. Дедлайн: ${task.deadline}. Статус: ${task.status}. Исполнитель: ${
      task.assignedTo || 'не назначен'
    }`;

    li.append(title, meta);
    list.append(li);
  });
}

function findMatches(team, skills) {
  return team.members.filter((member) =>
    skills.some((skill) =>
      member.skills.some((s) => s.name.toLowerCase() === skill.toLowerCase())
    )
  );
}

function renderMatches(team, skills) {
  const container = document.getElementById('match-result');
  if (!container) return;

  container.textContent = '';
  const matches = findMatches(team, skills);

  if (!matches.length) {
    const p = document.createElement('p');
    p.textContent = `Нет участников с навыками: ${skills.join(', ')}.`;
    container.append(p);
    return;
  }

  const title = document.createElement('p');
  title.textContent = 'Подходящие участники:';
  container.append(title);

  const ul = document.createElement('ul');
  ul.classList.add('list');

  matches.forEach((member) => {
    const li = document.createElement('li');

    const name = document.createElement('strong');
    name.textContent = `${member.name} (${member.role})`;

    const btn = document.createElement('button');
    btn.classList.add('btn', 'btn--secondary');
    btn.type = 'button';
    btn.textContent = 'Назначить';
    btn.addEventListener('click', () => assignTask(member.name));

    li.append(name, btn);
    ul.append(li);
  });

  container.append(ul);
}

function assignTask(memberName) {
  const tasks = loadTasks();
  const task = tasks.find((t) => !t.assignedTo);
  if (!task) return;

  task.assignedTo = memberName;
  task.status = 'assigned';
  saveTasks(tasks);
  renderTasks();
}

function initTasks() {
  const taskForm = document.getElementById('task-form');
  const filter = document.getElementById('task-filter');

  renderTasks();

  if (filter) {
    filter.addEventListener('change', renderTasks);
  }

  if (taskForm) {
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const title = document.getElementById('task-title').value.trim();
      const description = document.getElementById('task-description').value.trim();
      const skills = document.getElementById('task-skills').value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const deadline = document.getElementById('task-deadline').value;

      if (!title || !skills.length || !deadline) return;

      const tasks = loadTasks();
      tasks.push({
        id: Date.now(),
        title,
        description,
        skills,
        deadline,
        assignedTo: null,
        status: 'new'
      });
      saveTasks(tasks);

      const team = loadTeam();
      renderMatches(team, skills);
      renderTasks();
      taskForm.reset();
    });
  }
}

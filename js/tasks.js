function renderTeamPage() {
  const team = getActiveTeam();
  const header = document.getElementById('team-header');
  const membersList = document.getElementById('members-list');
  const tasksList = document.getElementById('tasks-list');

  if (!team) {
    if (header) header.textContent = 'Команда не выбрана. Вернитесь на главную.';
    return;
  }

  if (header) {
    header.textContent = '';
    const h = document.createElement('h1');
    h.textContent = team.name;

    const p = document.createElement('p');
    p.textContent = `Проект: ${team.project}. ${team.description || ''}`;

    header.append(h, p);
  }

  if (membersList) {
    membersList.textContent = '';
    team.members.forEach((member) => {
      const col = document.createElement('div');
      col.className = 'col-12 col-md-6';

      const card = document.createElement('div');
      card.className = 'card p-3 h-100';

      const name = document.createElement('h3');
      name.className = 'h6';
      name.textContent = `${member.name} — ${member.role}`;

      const skills = document.createElement('div');
      member.skills.forEach((skill) => {
        const badge = document.createElement('span');
        badge.className = 'badge-soft me-1';
        badge.textContent = `${skill.name} (ур. ${skill.level})`;
        skills.append(badge);
      });

      card.append(name, skills);
      col.append(card);
      membersList.append(col);
    });
  }

  if (tasksList) {
    tasksList.textContent = '';
    const tasks = loadTasks().filter((t) => String(t.teamId) === String(team.id));

    if (!tasks.length) {
      const p = document.createElement('p');
      p.className = 'text-muted';
      p.textContent = 'Задач пока нет.';
      tasksList.append(p);
      return;
    }

    tasks.forEach((task) => {
      const col = document.createElement('div');
      col.className = 'col-12 col-md-6';

      const card = document.createElement('div');
      card.className = 'card p-3 h-100';

      const title = document.createElement('h3');
      title.className = 'h6';
      title.textContent = task.title;

      const meta = document.createElement('p');
      meta.className = 'mb-1 text-muted';
      meta.textContent = `Навыки: ${task.skills.join(', ')}. Дедлайн: ${task.deadline}.`;

      const who = document.createElement('p');
      who.className = 'mb-0';
      who.textContent = `Исполнитель: ${task.assignedTo || 'не назначен'}`;

      card.append(title, meta, who);
      col.append(card);
      tasksList.append(col);
    });
  }
}

function renderMatches(team, skills) {
  const container = document.getElementById('match-result');
  if (!container) return;

  container.textContent = '';
  if (!team) return;

  const matches = team.members.filter((member) =>
    skills.some((skill) =>
      member.skills.some((s) => s.name.toLowerCase() === skill.toLowerCase())
    )
  );

  const title = document.createElement('h2');
  title.className = 'h5';
  title.textContent = 'Подходящие участники';
  container.append(title);

  if (!matches.length) {
    const p = document.createElement('p');
    p.className = 'text-muted';
    p.textContent = `Нет участников с навыками: ${skills.join(', ')}.`;
    container.append(p);
    return;
  }

  const list = document.createElement('div');
  list.className = 'row g-3';

  matches.forEach((member) => {
    const col = document.createElement('div');
    col.className = 'col-12 col-md-6';

    const card = document.createElement('div');
    card.className = 'card p-3 d-flex justify-content-between align-items-center flex-row';

    const name = document.createElement('strong');
    name.textContent = `${member.name} (${member.role})`;

    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.type = 'button';
    btn.textContent = 'Назначить';
    btn.addEventListener('click', () => {
      const tasks = loadTasks();
      const unassigned = tasks.find(
        (t) => String(t.teamId) === String(team.id) && !t.assignedTo
      );
      if (!unassigned) return;

      unassigned.assignedTo = member.name;
      unassigned.status = 'assigned';
      saveTasks(tasks);
      window.location.href = 'team.html';
    });

    card.append(name, btn);
    col.append(card);
    list.append(col);
  });

  container.append(list);
}

function initCreateTask() {
  const form = document.getElementById('task-form');
  if (!form) return;

  const team = getActiveTeam();

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();
    const skills = document.getElementById('task-skills').value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const deadline = document.getElementById('task-deadline').value;

    if (!title || !skills.length || !deadline || !team) return;

    const tasks = loadTasks();
    tasks.push({
      id: Date.now(),
      teamId: team.id,
      title,
      description,
      skills,
      deadline,
      assignedTo: null,
      status: 'new'
    });
    saveTasks(tasks);

    renderMatches(team, skills);
    form.reset();
  });
}

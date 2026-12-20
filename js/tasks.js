function renderTeamPage() {
  const team = getActiveTeam();
  const header = document.getElementById('team-header');
  const membersList = document.getElementById('members-list');
  const tasksList = document.getElementById('tasks-list');

  if (!header) return;

  if (!team) {
    header.textContent = 'Команда не выбрана. Вернитесь на главную.';
    return;
  }

  /* --- Заголовок команды --- */
  header.textContent = '';

  const title = document.createElement('h1');
  title.textContent = team.name;

  const project = document.createElement('p');
  project.className = 'mb-1';
  project.textContent = `Проект: ${team.project}`;

  const desc = document.createElement('p');
  desc.className = 'text-muted';
  desc.textContent = team.description || '';

  const editTeamBtn = document.createElement('button');
  editTeamBtn.type = 'button';
  editTeamBtn.className = 'btn btn-outline-primary btn-sm';
  editTeamBtn.textContent = 'Редактировать команду';
  editTeamBtn.addEventListener('click', openTeamEdit);

  header.append(title, project, desc, editTeamBtn);

  /* --- Участники --- */
  if (membersList) {
    membersList.textContent = '';

    team.members.forEach((member) => {
      const col = document.createElement('div');
      col.className = 'col-12 col-md-6';

      const card = document.createElement('div');
      card.className = 'card p-3 h-100';

      const headerRow = document.createElement('div');
      headerRow.className = 'member-card__header';

      const name = document.createElement('h3');
      name.className = 'h6 mb-0';
      name.textContent = `${member.name} — ${member.role}`;

      const actions = document.createElement('div');
      actions.className = 'member-card__actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-sm btn-outline-primary';
      editBtn.textContent = '✎';
      editBtn.title = 'Редактировать';
      editBtn.addEventListener('click', () => openMemberEdit(member.id));

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-sm btn-outline-danger';
      removeBtn.textContent = '✕';
      removeBtn.title = 'Удалить';
      removeBtn.addEventListener('click', () => removeMember(member.id));

      actions.append(editBtn, removeBtn);
      headerRow.append(name, actions);

      const skills = document.createElement('div');
      skills.className = 'mt-2';
      member.skills.forEach((skill) => {
        const badge = document.createElement('span');
        badge.className = 'badge-soft';
        badge.textContent = `${skill.name} (ур. ${skill.level})`;
        skills.append(badge);
      });

      card.append(headerRow, skills);
      col.append(card);
      membersList.append(col);
    });
  }

  /* --- Задачи --- */
  if (tasksList) {
    tasksList.textContent = '';

    const tasks = loadTasks().filter((t) => String(t.teamId) === String(team.id));

    if (!tasks.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Задач пока нет. Создайте первую!';
      tasksList.append(empty);
      return;
    }

    tasks.forEach((task) => {
      const col = document.createElement('div');
      col.className = 'col-12 col-md-6';

      const card = document.createElement('div');
      card.className = 'card p-3 h-100';

      const headerRow = document.createElement('div');
      headerRow.className = 'member-card__header';

      const title = document.createElement('h3');
      title.className = 'h6 mb-0';
      title.textContent = task.title;

      const actions = document.createElement('div');
      actions.className = 'member-card__actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-sm btn-outline-primary';
      editBtn.textContent = '✎';
      editBtn.title = 'Редактировать';
      editBtn.addEventListener('click', () => openTaskEdit(task.id));

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-sm btn-outline-danger';
      removeBtn.textContent = '✕';
      removeBtn.title = 'Удалить';
      removeBtn.addEventListener('click', () => removeTask(task.id));

      actions.append(editBtn, removeBtn);
      headerRow.append(title, actions);

      const meta = document.createElement('p');
      meta.className = 'task-card__meta mb-1';
      meta.textContent = `Навыки: ${task.skills.join(', ')}. Дедлайн: ${task.deadline}.`;

      const who = document.createElement('p');
      who.className = 'mb-1';
      who.textContent = `Исполнитель: ${task.assignedTo || 'не назначен'}`;

      const status = document.createElement('span');
      status.className = 'badge-soft';
      status.textContent = task.status;

      card.append(headerRow, meta, who, status);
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

/* ===== Редактирование и удаление задач ===== */

function openTaskEdit(taskId) {
  const tasks = loadTasks();
  const task = tasks.find((t) => String(t.id) === String(taskId));
  if (!task) return;

  const title = prompt('Название задачи', task.title);
  if (title === null) return;

  const description = prompt('Описание', task.description || '');
  if (description === null) return;

  const skillsText = prompt('Навыки через запятую', task.skills.join(', '));
  if (skillsText === null) return;

  const deadline = prompt('Дедлайн (YYYY-MM-DD)', task.deadline);
  if (deadline === null) return;

  const assignedTo = prompt('Исполнитель (оставьте пустым, если не назначен)', task.assignedTo || '');
  if (assignedTo === null) return;

  const status = prompt('Статус (new / assigned / done)', task.status);
  if (status === null) return;

  task.title = title.trim();
  task.description = description.trim();
  task.skills = skillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  task.deadline = deadline.trim();
  task.assignedTo = assignedTo.trim() || null;
  task.status = status.trim() || 'new';

  saveTasks(tasks);
  renderTeamPage();
}

function removeTask(taskId) {
  const tasks = loadTasks().filter((t) => String(t.id) !== String(taskId));
  saveTasks(tasks);
  renderTeamPage();
}

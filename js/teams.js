function renderTeamsList() {
  const container = document.getElementById('teams-list');
  if (!container) return;

  const teams = loadTeams();
  container.textContent = '';

  if (!teams.length) {
    const empty = document.createElement('p');
    empty.classList.add('text-muted');
    empty.textContent = 'Команд пока нет. Создайте первую!';
    container.append(empty);
    return;
  }

  teams.forEach((team) => {
    const col = document.createElement('div');
    col.className = 'col-12 col-md-6 col-lg-4';

    const card = document.createElement('div');
    card.className = 'card h-100 p-3 d-flex flex-column';

    const title = document.createElement('h3');
    title.className = 'h5';
    title.textContent = team.name;

    const project = document.createElement('p');
    project.className = 'mb-1';
    project.textContent = `Проект: ${team.project}`;

    const desc = document.createElement('p');
    desc.className = 'text-muted';
    desc.textContent = team.description || 'Без описания';

    const btn = document.createElement('a');
    btn.className = 'btn btn-primary mt-auto';
    btn.href = 'team.html';
    btn.textContent = 'Открыть';
    btn.addEventListener('click', () => setActiveTeamId(team.id));

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn btn-outline-danger btn-sm mt-2';
    remove.textContent = 'Удалить команду';
    remove.addEventListener('click', () => {
      const teamsNow = loadTeams().filter((t) => t.id !== team.id);
      saveTeams(teamsNow);
      renderTeamsList();
    });

    card.append(title, project, desc, btn, remove);
    col.append(card);
    container.append(col);
  });
}

function initCreateTeam() {
  const form = document.getElementById('create-team-form');
  if (!form) return;

  const membersBuilder = document.getElementById('members-builder');
  const addMemberBtn = document.getElementById('add-member-btn');

  function addMemberBlock() {
    const block = document.createElement('div');
    block.className = 'border rounded p-3 mb-3';

    block.innerHTML = `
      <div class="row g-2">
        <div class="col-12 col-md-6">
          <input class="form-control member-name" placeholder="Имя" required>
        </div>
        <div class="col-12 col-md-6">
          <input class="form-control member-role" placeholder="Роль" required>
        </div>
        <div class="col-12 col-md-6">
          <input class="form-control member-skill-name" placeholder="Навык">
        </div>
        <div class="col-12 col-md-3">
          <select class="form-select member-skill-level">
            <option value="1">1 — новичок</option>
            <option value="2">2 — базово</option>
            <option value="3" selected>3 — уверенно</option>
            <option value="4">4 — хорошо</option>
            <option value="5">5 — эксперт</option>
          </select>
        </div>
        <div class="col-12 col-md-3">
          <button type="button" class="btn btn-outline-primary add-skill">+ навык</button>
        </div>
      </div>
      <ul class="list-unstyled mt-2 skills-list"></ul>
    `;

    const skillsList = block.querySelector('.skills-list');
    const skillBtn = block.querySelector('.add-skill');

    skillBtn.addEventListener('click', () => {
      const nameInput = block.querySelector('.member-skill-name');
      const levelSelect = block.querySelector('.member-skill-level');
      const name = nameInput.value.trim();
      if (!name) return;

      const li = document.createElement('li');
      li.className = 'd-flex justify-content-between align-items-center border rounded px-2 py-1 mt-1';
      li.dataset.skillName = name;
      li.dataset.skillLevel = levelSelect.value;

      const text = document.createElement('span');
      text.textContent = `${name} — уровень ${levelSelect.value}`;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn btn-sm btn-outline-danger';
      remove.textContent = '✕';
      remove.addEventListener('click', () => li.remove());

      li.append(text, remove);
      skillsList.append(li);
      nameInput.value = '';
    });

    membersBuilder.append(block);
  }

  addMemberBtn.addEventListener('click', addMemberBlock);
  addMemberBlock();

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('team-name').value.trim();
    const project = document.getElementById('team-project').value.trim();
    const description = document.getElementById('team-description').value.trim();

    if (!name || !project) return;

    const members = [];
    membersBuilder.querySelectorAll('.border.rounded.p-3.mb-3').forEach((block) => {
      const mName = block.querySelector('.member-name').value.trim();
      const mRole = block.querySelector('.member-role').value.trim();
      const skills = [];

      block.querySelectorAll('.skills-list li').forEach((li) => {
        skills.push({
          name: li.dataset.skillName,
          level: Number(li.dataset.skillLevel)
        });
      });

      if (mName && mRole) {
        members.push({
          id: Date.now() + Math.random(),
          name: mName,
          role: mRole,
          skills
        });
      }
    });

    const teams = loadTeams();
    const team = {
      id: Date.now(),
      name,
      project,
      description,
      members
    };
    teams.push(team);
    saveTeams(teams);
    setActiveTeamId(team.id);
    window.location.href = 'team.html';
  });
}

/* ===== Редактирование команды и участников ===== */

function openTeamEdit() {
  const team = getActiveTeam();
  if (!team) return;

  const name = prompt('Название команды', team.name);
  if (name === null) return;

  const project = prompt('Проект', team.project);
  if (project === null) return;

  const description = prompt('Описание', team.description || '');
  if (description === null) return;

  const teams = loadTeams();
  const target = teams.find((t) => String(t.id) === String(team.id));
  if (!target) return;

  target.name = name.trim();
  target.project = project.trim();
  target.description = description.trim();
  saveTeams(teams);
  renderTeamPage();
}

function openMemberEdit(memberId) {
  const team = getActiveTeam();
  if (!team) return;

  const member = team.members.find((m) => String(m.id) === String(memberId));
  if (!member) return;

  const name = prompt('Имя участника', member.name);
  if (name === null) return;

  const role = prompt('Роль', member.role);
  if (role === null) return;

  const skillsText = prompt(
    'Навыки через запятую с уровнем (например: JS:4, HTML:3)',
    member.skills.map((s) => `${s.name}:${s.level}`).join(', ')
  );
  if (skillsText === null) return;

  const skills = skillsText
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [skillName, levelRaw] = part.split(':').map((x) => x.trim());
      return { name: skillName, level: Number(levelRaw) || 3 };
    });

  const teams = loadTeams();
  const targetTeam = teams.find((t) => String(t.id) === String(team.id));
  if (!targetTeam) return;

  const targetMember = targetTeam.members.find((m) => String(m.id) === String(memberId));
  if (!targetMember) return;

  targetMember.name = name.trim();
  targetMember.role = role.trim();
  targetMember.skills = skills;

  saveTeams(teams);
  renderTeamPage();
}

function removeMember(memberId) {
  const team = getActiveTeam();
  if (!team) return;

  const teams = loadTeams();
  const targetTeam = teams.find((t) => String(t.id) === String(team.id));
  if (!targetTeam) return;

  targetTeam.members = targetTeam.members.filter((m) => String(m.id) !== String(memberId));
  saveTeams(teams);
  renderTeamPage();
}

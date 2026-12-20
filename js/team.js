let pendingSkills = [];

function renderPendingSkills() {
  const list = document.getElementById('pending-skills');
  if (!list) return;
  list.textContent = '';

  pendingSkills.forEach((skill, index) => {
    const li = document.createElement('li');

    const text = document.createElement('span');
    text.textContent = `${skill.name} — уровень ${skill.level}`;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.classList.add('btn', 'btn--secondary');
    remove.textContent = '✕';
    remove.addEventListener('click', () => {
      pendingSkills.splice(index, 1);
      renderPendingSkills();
    });

    li.append(text, remove);
    list.append(li);
  });
}

function renderTeam(team) {
  const info = document.getElementById('team-info');
  if (!info) return;
  if (!team.name) {
    info.textContent = 'Команда ещё не создана.';
    return;
  }
  info.textContent = `Команда: ${team.name}. Участников: ${team.members.length}.`;
}

function renderMembers(team) {
  const list = document.getElementById('members-list');
  if (!list) return;
  list.textContent = '';

  if (!team.members.length) {
    const li = document.createElement('li');
    li.textContent = 'Пока нет участников.';
    li.classList.add('empty');
    list.append(li);
    return;
  }

  team.members.forEach((member) => {
    const li = document.createElement('li');

    const name = document.createElement('strong');
    name.textContent = member.name;
    li.append(name);

    const role = document.createElement('span');
    role.classList.add('badge');
    role.textContent = member.role;
    li.append(role);

    member.skills.forEach((skill) => {
      const badge = document.createElement('span');
      badge.classList.add('badge');
      badge.textContent = `${skill.name} (ур. ${skill.level})`;
      li.append(badge);
    });

    list.append(li);
  });
}

function initTeam() {
  const team = loadTeam();
  const teamForm = document.getElementById('team-form');
  const memberForm = document.getElementById('member-form');
  const teamName = document.getElementById('team-name');
  const addSkillBtn = document.getElementById('add-skill-btn');

  if (teamName) teamName.value = team.name;

  renderTeam(team);
  renderMembers(team);

  if (addSkillBtn) {
    addSkillBtn.addEventListener('click', () => {
      const nameInput = document.getElementById('skill-name');
      const levelSelect = document.getElementById('skill-level');

      const name = nameInput.value.trim();
      const level = Number(levelSelect.value);

      if (!name) return;

      pendingSkills.push({ name, level });
      nameInput.value = '';
      renderPendingSkills();
    });
  }

  if (teamForm) {
    teamForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('team-name');
      team.name = input.value.trim();
      saveTeam(team);
      renderTeam(team);
    });
  }

  if (memberForm) {
    memberForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('member-name');
      const roleInput = document.getElementById('member-role');

      const name = nameInput.value.trim();
      const role = roleInput.value.trim();

      if (!name || !role || !pendingSkills.length) return;

      team.members.push({
        id: Date.now(),
        name,
        role,
        skills: [...pendingSkills]
      });

      pendingSkills = [];
      renderPendingSkills();

      saveTeam(team);
      renderTeam(team);
      renderMembers(team);
      memberForm.reset();
    });
  }
}

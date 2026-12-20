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
      badge.textContent = skill;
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

  if (teamName) teamName.value = team.name;

  renderTeam(team);
  renderMembers(team);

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
      const skillsInput = document.getElementById('member-skills');

      const name = nameInput.value.trim();
      const role = roleInput.value.trim();
      const skills = skillsInput.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (!name || !role || !skills.length) return;

      team.members.push({
        id: Date.now(),
        name,
        role,
        skills
      });

      saveTeam(team);
      renderTeam(team);
      renderMembers(team);
      memberForm.reset();
    });
  }
}

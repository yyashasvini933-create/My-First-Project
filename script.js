
const USERS_KEY = "projectHubUsers";
const DATA_KEY = "projectHubData";
const CURRENT_KEY = "projectHubCurrentEmail";

let currentEmail = localStorage.getItem(CURRENT_KEY);
let data = {};
let activeTeamId = null;

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
}

function getAllData() {
  return JSON.parse(localStorage.getItem(DATA_KEY) || "{}");
}

function saveData() {
  const all = getAllData();
  all[currentEmail] = data;
  localStorage.setItem(DATA_KEY, JSON.stringify(all));
  updateDashboard();
}

function loadData() {
  const all = getAllData();
  data = all[currentEmail] || {};
  data.projects = data.projects || [];
  data.teams = data.teams || [];
  data.portfolio = data.portfolio || {};
  data.teams.forEach(team => {
    team.members = team.members || [];
    team.tasks = team.tasks || [];
    team.files = team.files || [];
    team.updates = team.updates || [];
  });
}

function showAuth(type) {
  document.getElementById("loginForm").classList.toggle("hidden", type !== "login");
  document.getElementById("signupForm").classList.toggle("hidden", type !== "signup");
  document.getElementById("authMessage").textContent = "";
}

function signup() {
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;

  if (!name || !email || !password) {
    return message("Please fill all fields.");
  }

  const users = getUsers();
  if (users[email]) return message("Account already exists. Please login.");

  users[email] = { name, password };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  currentEmail = email;
  localStorage.setItem(CURRENT_KEY, email);
  loadData();
  openApp();
}

function login() {
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const users = getUsers();

  if (!users[email] || users[email].password !== password) {
    return message("Invalid email or password.");
  }

  currentEmail = email;
  localStorage.setItem(CURRENT_KEY, email);
  loadData();
  openApp();
}

function message(text) {
  document.getElementById("authMessage").textContent = text;
}

function openApp() {
  document.getElementById("authScreen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  const user = getUsers()[currentEmail];
  document.getElementById("userDisplay").textContent = user.name;
  renderPortfolio();
  renderProjects();
  renderTeams();
  renderStudents();
  updateDashboard();
  showPage("dashboard");
}

function logout() {
  localStorage.removeItem(CURRENT_KEY);
  location.reload();
}

function showPage(page) {
  document.querySelectorAll(".page").forEach(section => section.classList.add("hidden"));
  document.getElementById(page).classList.remove("hidden");

  document.querySelectorAll(".sidebar nav a").forEach(a => a.classList.remove("active"));
  const link = [...document.querySelectorAll(".sidebar nav a")]
    .find(a => a.getAttribute("onclick")?.includes(`'${page}'`));
  if (link) link.classList.add("active");

  const names = {
    dashboard: "Dashboard",
    portfolio: "My Portfolio",
    projects: "My Projects",
    students: "Explore Students",
    collaboration: "Project Collaboration",
    github: "GitHub Activity",
    analytics: "Analytics",
    chatbot: "AI Chatbot"
  };
  document.getElementById("pageTitle").textContent = names[page] || page;
  if (page === "collaboration") renderTeams();
  if (page === "analytics") updateDashboard();
}

/* PORTFOLIO */

function renderPortfolio() {
  const p = data.portfolio;
  document.getElementById("portfolioName").value = p.name || getUsers()[currentEmail].name;
  document.getElementById("portfolioAbout").value = p.about || "";
  document.getElementById("portfolioDept").value = p.department || "";
  document.getElementById("portfolioSkills").value = p.skills || "";
}

function savePortfolio() {
  data.portfolio = {
    name: document.getElementById("portfolioName").value,
    about: document.getElementById("portfolioAbout").value,
    department: document.getElementById("portfolioDept").value,
    skills: document.getElementById("portfolioSkills").value
  };
  saveData();
  document.getElementById("portfolioMessage").textContent = "Portfolio saved successfully!";
}

/* MY PROJECTS */

function addProject() {
  const name = document.getElementById("projectName").value.trim();
  const description = document.getElementById("projectDescription").value.trim();
  const tech = document.getElementById("projectTech").value.trim();

  if (!name) return alert("Enter project name.");

  data.projects.push({
    id: Date.now(),
    name,
    description,
    tech,
    progress: 0
  });

  saveData();
  renderProjects();
  document.getElementById("projectName").value = "";
  document.getElementById("projectDescription").value = "";
  document.getElementById("projectTech").value = "";
}

function renderProjects() {
  const list = document.getElementById("projectList");
  list.innerHTML = "";

  data.projects.forEach(project => {
    const card = document.createElement("div");
    card.className = "project-card";
    card.innerHTML = `
      <h3>${escapeHTML(project.name)}</h3>
      <p>${escapeHTML(project.description || "No description added.")}</p>
      <p><b>Technologies:</b> ${escapeHTML(project.tech || "Not specified")}</p>
      <p><b>Progress:</b> ${project.progress || 0}%</p>
      <button class="danger-btn" onclick="deleteProject(${project.id})">Delete</button>
    `;
    list.appendChild(card);
  });
}

function deleteProject(id) {
  if (!confirm("Delete this project?")) return;
  data.projects = data.projects.filter(p => p.id !== id);
  saveData();
  renderProjects();
}

/* EXPLORE STUDENTS */

const sampleStudents = [
  ["Aarav Sharma", "Python, Java, AI/ML"],
  ["Ananya Rao", "HTML, CSS, JavaScript"],
  ["Rahul Kumar", "C, C++, DSA"],
  ["Priya Nair", "Python, Data Science"],
  ["Rohan Shetty", "Java, SQL, Web Development"],
  ["Sneha Patil", "UI/UX, Figma, HTML"],
  ["Kiran Gowda", "Python, Machine Learning"],
  ["Megha R", "Java, React, CSS"],
  ["Aditya Verma", "C, Python, DSA"],
  ["Divya S", "SQL, Data Analytics"],
  ["Vikram H", "JavaScript, Node.js"],
  ["Nisha K", "AI, Python, Deep Learning"]
];

function renderStudents() {
  const list = document.getElementById("studentList");
  list.innerHTML = "";
  sampleStudents.forEach(student => {
    const card = document.createElement("div");
    card.className = "student-card";
    card.innerHTML = `
      <h3>${student[0]}</h3>
      <p><b>Skills:</b> ${student[1]}</p>
      <p>Student community member</p>
    `;
    list.appendChild(card);
  });
}

/* PROJECT COLLABORATION */

function createTeam() {
  const name = document.getElementById("teamProjectName").value.trim();
  const description = document.getElementById("teamDescription").value.trim();
  const deadline = document.getElementById("teamDeadline").value;
  const membersText = document.getElementById("teamMembers").value.trim();

  if (!name) return alert("Enter your team project name.");

  const members = membersText
    ? membersText.split(",").map(m => m.trim()).filter(Boolean)
    : [];

  data.teams.push({
    id: Date.now(),
    name,
    description,
    deadline,
    members,
    tasks: [],
    files: [],
    updates: []
  });

  saveData();
  renderTeams();

  document.getElementById("teamProjectName").value = "";
  document.getElementById("teamDescription").value = "";
  document.getElementById("teamDeadline").value = "";
  document.getElementById("teamMembers").value = "";
}

function renderTeams() {
  const list = document.getElementById("teamList");
  if (!list) return;
  list.innerHTML = "";

  data.teams.forEach(team => {
    const completed = team.tasks.filter(t => t.done).length;
    const total = team.tasks.length;
    const progress = total ? Math.round(completed / total * 100) : 0;

    const card = document.createElement("div");
    card.className = "team-card";
    card.innerHTML = `
      <h3>${escapeHTML(team.name)}</h3>
      <p>${escapeHTML(team.description || "No project description added.")}</p>
      <p><b>Deadline:</b> ${team.deadline || "Not set"}</p>
      <p><b>Members:</b> ${team.members.length ? team.members.map(escapeHTML).join(", ") : "No members added"}</p>
      <div class="team-progress"><div style="width:${progress}%"></div></div>
      <p>${completed}/${total} tasks completed · ${progress}%</p>
      <button class="primary-btn" onclick="openTeam(${team.id})">Manage Project</button>
      <button class="danger-btn" onclick="deleteTeam(${team.id})">Delete</button>
    `;
    list.appendChild(card);
  });
}

function findTeam(id) {
  return data.teams.find(t => t.id === id);
}

function openTeam(id) {
  activeTeamId = id;
  const team = findTeam(id);
  if (!team) return;

  const completed = team.tasks.filter(t => t.done).length;
  const progress = team.tasks.length
    ? Math.round(completed / team.tasks.length * 100)
    : 0;

  document.getElementById("teamModal").classList.remove("hidden");

  document.getElementById("teamModalContent").innerHTML = `
    <h2>${escapeHTML(team.name)}</h2>
    <p>${escapeHTML(team.description || "No description added.")}</p>
    <p><b>Deadline:</b> ${team.deadline || "Not set"}</p>

    <h3>Project Progress: ${progress}%</h3>
    <div class="team-progress"><div style="width:${progress}%"></div></div>

    <h3>Team Members</h3>
    <div id="memberList"></div>
    <input id="newMember" placeholder="Enter member name">
    <button class="small-btn" onclick="addMember()">Add Member</button>

    <hr style="margin:20px 0;border-color:#40334f">

    <h3>Project Tasks</h3>
    <div id="taskList"></div>
    <input id="newTask" placeholder="Enter new task">
    <input id="taskAssignee" placeholder="Assign to member (optional)">
    <button class="primary-btn" onclick="addTask()">Add Task</button>

    <hr style="margin:20px 0;border-color:#40334f">

    <h3>Project Documents</h3>
    <p>Upload PDF, PPT, PPTX or other project files.</p>
    <input type="file" id="teamFile" accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.zip">
    <button class="small-btn" onclick="uploadTeamFile()">Upload Document</button>
    <div id="fileList"></div>

    <hr style="margin:20px 0;border-color:#40334f">

    <h3>Project Updates</h3>
    <textarea id="newUpdate" placeholder="Write your project progress update..."></textarea>
    <button class="primary-btn" onclick="addUpdate()">Post Update</button>
    <div id="updateList"></div>
  `;

  renderTeamDetails();
}

function renderTeamDetails() {
  const team = findTeam(activeTeamId);
  if (!team) return;

  const memberList = document.getElementById("memberList");
  memberList.innerHTML = team.members.length
    ? team.members.map(m => `<div class="file-row">${escapeHTML(m)}</div>`).join("")
    : "<p>No members added yet.</p>";

  const taskList = document.getElementById("taskList");
  taskList.innerHTML = team.tasks.length ? "" : "<p>No tasks added yet.</p>";

  team.tasks.forEach(task => {
    const item = document.createElement("div");
    item.className = "task-item";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.addEventListener("change", () => {
      task.done = check.checked;
      saveData();
      renderTeamDetails();
      renderTeams();
      openTeam(activeTeamId);
    });

    const label = document.createElement("span");
    label.textContent = task.name + (task.assignee ? " — Assigned to: " + task.assignee : "");
    if (task.done) label.className = "task-done";

    const remove = document.createElement("button");
    remove.className = "danger-btn";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteTask(task.id));

    item.append(check, label, remove);
    taskList.appendChild(item);
  });

  const fileList = document.getElementById("fileList");
  fileList.innerHTML = team.files.length
    ? team.files.map((file, i) => `
      <div class="file-row">
        📄 ${escapeHTML(file.name)}
        <button class="danger-btn" onclick="deleteFile(${i})">Remove</button>
      </div>
    `).join("")
    : "<p>No documents uploaded yet.</p>";

  const updateList = document.getElementById("updateList");
  updateList.innerHTML = team.updates.length
    ? team.updates.map(update => `
      <div class="update-row">
        <b>${escapeHTML(update.date)}</b>
        <p>${escapeHTML(update.text)}</p>
      </div>
    `).join("")
    : "<p>No project updates yet.</p>";
}

function addMember() {
  const team = findTeam(activeTeamId);
  const input = document.getElementById("newMember");
  const name = input.value.trim();
  if (!name) return alert("Enter member name.");
  team.members.push(name);
  saveData();
  openTeam(activeTeamId);
}

function addTask() {
  const team = findTeam(activeTeamId);
  const name = document.getElementById("newTask").value.trim();
  const assignee = document.getElementById("taskAssignee").value.trim();

  if (!name) return alert("Enter task name.");
  if (assignee && !team.members.some(m => m.toLowerCase() === assignee.toLowerCase())) {
    return alert("Add this person to team members first.");
  }

  team.tasks.push({
    id: Date.now(),
    name,
    assignee,
    done: false
  });

  saveData();
  openTeam(activeTeamId);
}

function deleteTask(taskId) {
  const team = findTeam(activeTeamId);
  team.tasks = team.tasks.filter(t => t.id !== taskId);
  saveData();
  openTeam(activeTeamId);
}

function uploadTeamFile() {
  const team = findTeam(activeTeamId);
  const input = document.getElementById("teamFile");
  const file = input.files[0];

  if (!file) return alert("Choose a document first.");
  if (file.size > 2 * 1024 * 1024) {
    return alert("Please upload a file smaller than 2 MB.");
  }

  const reader = new FileReader();
  reader.onload = () => {
    team.files.push({
      name: file.name,
      type: file.type,
      data: reader.result
    });
    saveData();
    openTeam(activeTeamId);
  };
  reader.readAsDataURL(file);
}

function deleteFile(index) {
  const team = findTeam(activeTeamId);
  team.files.splice(index, 1);
  saveData();
  openTeam(activeTeamId);
}

function addUpdate() {
  const team = findTeam(activeTeamId);
  const input = document.getElementById("newUpdate");
  const text = input.value.trim();
  if (!text) return alert("Write an update first.");

  team.updates.unshift({
    text,
    date: new Date().toLocaleString()
  });

  saveData();
  openTeam(activeTeamId);
}

function deleteTeam(id) {
  if (!confirm("Delete this team project and its details?")) return;
  data.teams = data.teams.filter(t => t.id !== id);
  saveData();
  renderTeams();
}

function closeTeamModal() {
  document.getElementById("teamModal").classList.add("hidden");
  activeTeamId = null;
}

/* DASHBOARD AND ANALYTICS */

function updateDashboard() {
  const projects = data.projects || [];
  const teams = data.teams || [];
  const allTasks = teams.flatMap(t => t.tasks || []);
  const completed = allTasks.filter(t => t.done).length;
  const progress = allTasks.length
    ? Math.round(completed / allTasks.length * 100)
    : 0;

  document.getElementById("totalProjects").textContent = projects.length;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("teamProjects").textContent = teams.length;
  document.getElementById("overallProgress").textContent = progress + "%";

  document.getElementById("analyticsProjects").textContent = projects.length + teams.length;
  document.getElementById("analyticsTasks").textContent = completed;
  document.getElementById("analyticsProgress").textContent = progress + "%";

  const analytics = document.getElementById("analyticsTeams");
  if (analytics) {
    analytics.innerHTML = teams.length ? "" : "<p>No team projects available.</p>";
    teams.forEach(team => {
      const done = team.tasks.filter(t => t.done).length;
      const total = team.tasks.length;
      const percent = total ? Math.round(done / total * 100) : 0;
      const row = document.createElement("div");
      row.className = "file-row";
      row.innerHTML = `
        <b>${escapeHTML(team.name)}</b>
        <div class="team-progress"><div style="width:${percent}%"></div></div>
        <p>${percent}% complete (${done}/${total} tasks)</p>
      `;
      analytics.appendChild(row);
    });
  }
}

/* GITHUB */

async function connectGithub() {
  const username = document.getElementById("githubUsername").value.trim();
  const status = document.getElementById("githubStatus");
  const repos = document.getElementById("githubRepos");

  if (!username) return alert("Enter GitHub username.");
  status.textContent = "Loading repositories...";
  repos.innerHTML = "";

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=20`);
    if (!response.ok) throw new Error("GitHub user not found.");
    const list = await response.json();

    status.textContent = `Found ${list.length} public repositories.`;
    list.forEach(repo => {
      const item = document.createElement("div");
      item.className = "file-row";
      item.innerHTML = `<b>${escapeHTML(repo.name)}</b><p>${escapeHTML(repo.description || "No description")}</p>`;
      const link = document.createElement("a");
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "View on GitHub";
      item.appendChild(link);
      repos.appendChild(item);
    });
  } catch (error) {
    status.textContent = error.message;
  }
}

/* CHATBOT - DEMO */

function sendChat() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  const messages = document.getElementById("chatMessages");
  const user = document.createElement("div");
  user.className = "user-message";
  user.textContent = text;
  messages.appendChild(user);

  const q = text.toLowerCase();
  let answer = "You can break your project into smaller tasks, assign each task to a team member, and update progress regularly.";

  if (q.includes("task")) answer = "Open Project Collaboration, select Manage Project, enter a task, choose a team member and click Add Task.";
  else if (q.includes("deadline")) answer = "Set a project deadline while creating your team project.";
  else if (q.includes("document") || q.includes("upload")) answer = "Open Manage Project and use the Project Documents section to upload your PDF or PPT file.";
  else if (q.includes("progress")) answer = "Mark tasks as completed. Your project progress percentage will update automatically.";
  else if (q.includes("team")) answer = "Create a team project and add your teammates using their names.";

  const bot = document.createElement("div");
  bot.className = "bot-message";
  bot.textContent = answer;
  messages.appendChild(bot);

  input.value = "";
  messages.scrollTop = messages.scrollHeight;
}

/* SAFE TEXT DISPLAY */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

/* START APP */

if (currentEmail && getUsers()[currentEmail]) {
  loadData();
  openApp();
} else {
  document.getElementById("authScreen").classList.remove("hidden");
  document.getElementById("app").classList.add("hidden");
}

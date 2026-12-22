
const USERS_KEY = "projecthub_users_v2";
const SESSION_KEY = "projecthub_session_v2";

let currentUser = null;
let projects = [];
let teams = [];

const demoStudents = [
    { name: "Aaradhya", department: "AI & ML", year: "2nd Year", skills: ["Python", "HTML", "CSS"], about: "Interested in AI and web development." },
    { name: "Ananya", department: "Computer Science", year: "2nd Year", skills: ["Java", "SQL", "Python"], about: "Enjoys building software applications." },
    { name: "Kavya", department: "AI & ML", year: "2nd Year", skills: ["C", "Java", "Web Development"], about: "Passionate about technology." },
    { name: "Vidyashree", department: "Information Science", year: "2nd Year", skills: ["Python", "Data Science"], about: "Interested in data and analytics." },
    { name: "Sukruthi", department: "Computer Science", year: "2nd Year", skills: ["JavaScript", "React"], about: "Learning modern web development." },
    { name: "Riya", department: "AI & ML", year: "2nd Year", skills: ["Machine Learning", "Python"], about: "Exploring artificial intelligence." },
    { name: "Pooja", department: "Electronics", year: "2nd Year", skills: ["C", "Arduino"], about: "Interested in electronics projects." },
    { name: "Sneha", department: "Computer Science", year: "2nd Year", skills: ["Java", "HTML", "CSS"], about: "Enjoys collaborative projects." },
    { name: "Meghana", department: "AI & ML", year: "2nd Year", skills: ["Python", "SQL"], about: "Interested in building useful applications." },
    { name: "Divya", department: "Information Science", year: "2nd Year", skills: ["JavaScript", "Python"], about: "Learning full-stack development." },
    { name: "Nandini", department: "Computer Science", year: "2nd Year", skills: ["C++", "Java"], about: "Interested in problem solving." },
    { name: "Harshitha", department: "AI & ML", year: "2nd Year", skills: ["Python", "AI"], about: "Exploring AI-based solutions." }
];

function readUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
}

function getUserKey(type) {
    return "projecthub_" + type + "_" + currentUser.email.toLowerCase();
}

function saveUserData() {
    localStorage.setItem(getUserKey("projects"), JSON.stringify(projects));
    localStorage.setItem(getUserKey("teams"), JSON.stringify(teams));
}

function loadUserData() {
    try {
        projects = JSON.parse(localStorage.getItem(getUserKey("projects"))) || [
            {
                id: 1,
                title: "AI Chatbot",
                description: "A chatbot project to answer student questions.",
                progress: 65,
                github: ""
            },
            {
                id: 2,
                title: "Student Management System",
                description: "A project to organize student information.",
                progress: 35,
                github: ""
            },
            {
                id: 3,
                title: "ProjectHub Website",
                description: "Student project portfolio and progress tracking system.",
                progress: 100,
                github: ""
            }
        ];

        teams = JSON.parse(localStorage.getItem(getUserKey("teams"))) || [];
    } catch {
        projects = [];
        teams = [];
    }
}

function switchAuth(type) {
    const login = type === "login";

    document.getElementById("loginForm").classList.toggle("hidden", !login);
    document.getElementById("signupForm").classList.toggle("hidden", login);
    document.getElementById("loginTab").classList.toggle("active", login);
    document.getElementById("signupTab").classList.toggle("active", !login);
    document.getElementById("authMessage").textContent = "";
}

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;

    if (!name || !email || password.length < 6) {
        document.getElementById("authMessage").textContent =
            "Enter all details. Password must have at least 6 characters.";
        return;
    }

    const users = readUsers();

    if (users.some(user => user.email === email)) {
        document.getElementById("authMessage").textContent =
            "This email is already registered. Please login.";
        return;
    }

    users.push({ name, email, password });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    document.getElementById("loginEmail").value = email;
    document.getElementById("loginPassword").value = password;
    switchAuth("login");
    document.getElementById("authMessage").textContent =
        "Account created! Please login.";
    document.getElementById("authMessage").style.color = "#54d6a0";
}

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = readUsers().find(item =>
        item.email === email && item.password === password
    );

    if (!user) {
        document.getElementById("authMessage").textContent =
            "Incorrect email or password. Please try again.";
        document.getElementById("authMessage").style.color = "#ff737d";
        return;
    }

    currentUser = user;
    sessionStorage.setItem(SESSION_KEY, email);
    openApplication();
}

function openApplication() {
    document.getElementById("authScreen").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");

    const name = currentUser.name;
    const firstLetter = name.charAt(0).toUpperCase();

    document.getElementById("sidebarName").textContent = name;
    document.getElementById("topbarName").textContent = name;
    document.getElementById("sidebarAvatar").textContent = firstLetter;
    document.getElementById("topbarAvatar").textContent = firstLetter;
    document.getElementById("welcomeName").textContent = name.split(" ")[0];

    loadUserData();
    loadPortfolio();
    showPage("dashboard");
    updateDashboard();
}

function logoutUser() {
    sessionStorage.removeItem(SESSION_KEY);
    currentUser = null;
    document.getElementById("app").classList.add("hidden");
    document.getElementById("authScreen").classList.remove("hidden");
    document.getElementById("loginPassword").value = "";
    switchAuth("login");
}

const pageDetails = {
    dashboard: ["Dashboard", "Welcome back to your workspace."],
    portfolio: ["My Portfolio", "Showcase your skills and achievements."],
    projects: ["My Projects", "Manage and track your work."],
    explore: ["Explore Students", "Discover student profiles and skills."],
    collaboration: ["Project Collaboration", "Build and manage projects together."],
    github: ["GitHub Activity", "Explore public GitHub repositories."],
    analytics: ["Analytics", "Understand your project progress."],
    chatbot: ["AI Chatbot", "Your ProjectHub assistant."]
};

function showPage(pageId, button) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const page = document.getElementById(pageId);
    if (!page) return;

    page.classList.add("active");

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    const activeButton = button || document.querySelector(
        `.nav-btn[onclick*="'${pageId}'"]`
    );

    if (activeButton) activeButton.classList.add("active");

    document.getElementById("pageTitle").textContent = pageDetails[pageId][0];
    document.getElementById("pageSubtitle").textContent = pageDetails[pageId][1];

    if (pageId === "dashboard") renderDashboardProjects();
    if (pageId === "projects") renderProjects();
    if (pageId === "explore") renderExploreStudents();
    if (pageId === "collaboration") renderTeams();
    if (pageId === "analytics") renderAnalytics();

    updateDashboard();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function updateDashboard() {
    const total = projects.length;
    const completed = projects.filter(project => Number(project.progress) === 100).length;
    const average = total
        ? Math.round(projects.reduce((sum, project) => sum + Number(project.progress), 0) / total)
        : 0;

    document.getElementById("dashProjects").textContent = total;
    document.getElementById("dashCompleted").textContent = completed;
    document.getElementById("dashProgress").textContent = average + "%";
    document.getElementById("dashTeams").textContent = teams.length;
}

function projectCard(project) {
    const progress = Math.max(0, Math.min(100, Number(project.progress) || 0));
    const status = progress === 100 ? "Completed" : "In Progress";

    return `
        <div class="project-card">
            <div class="card-top">
                <div class="card-icon">▤</div>
                <span class="status ${progress === 100 ? "" : "ongoing"}">${status}</span>
            </div>
            <h3>${escapeHTML(project.title)}</h3>
            <p>${escapeHTML(project.description || "No description added.")}</p>
            <div class="progress-info"><span>Progress</span><strong>${progress}%</strong></div>
            <div class="progress-track">
                <div class="progress-fill" style="width:${progress}%"></div>
            </div>
        </div>
    `;
}

function renderDashboardProjects() {
    const container = document.getElementById("dashboardProjects");
    const recent = projects.slice(-3).reverse();

    container.innerHTML = recent.length
        ? recent.map(projectCard).join("")
        : '<div class="empty-state">No projects yet. Add your first project!</div>';
}

function renderProjects() {
    const container = document.getElementById("projectList");

    if (!projects.length) {
        container.innerHTML = '<div class="empty-state">No projects added yet. Click Add New Project to start.</div>';
        renderDashboardProjects();
        return;
    }

    container.innerHTML = projects.map(project => `
        <div class="project-card">
            <div class="card-top">
                <div class="card-icon">▤</div>
                <span class="status ${Number(project.progress) === 100 ? "" : "ongoing"}">
                    ${Number(project.progress) === 100 ? "Completed" : "In Progress"}
                </span>
            </div>
            <h3>${escapeHTML(project.title)}</h3>
            <p>${escapeHTML(project.description || "No description added.")}</p>
            <div class="progress-info"><span>Project Progress</span><strong>${project.progress}%</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${project.progress}%"></div></div>
            ${project.github ? `<p>GitHub: <a href="${escapeHTML(project.github)}" target="_blank" rel="noopener">Open repository</a></p>` : ""}
            <div class="card-actions">
                <button class="small-btn" onclick="editProject(${project.id})">Edit</button>
                <button class="small-btn" onclick="updateProjectProgress(${project.id})">Update Progress</button>
                <button class="small-btn danger" onclick="deleteProject(${project.id})">Delete</button>
            </div>
        </div>
    `).join("");

    renderDashboardProjects();
}

function addProject() {
    const title = prompt("Enter project title:");
    if (!title || !title.trim()) return;

    const description = prompt("Enter project description:") || "";
    const github = prompt("Enter GitHub repository URL (optional):") || "";

    projects.push({
        id: Date.now(),
        title: title.trim(),
        description: description.trim(),
        progress: 0,
        github: github.trim()
    });

    saveUserData();
    renderProjects();
    updateDashboard();
}

function editProject(id) {
    const project = projects.find(item => item.id === id);
    if (!project) return;

    const title = prompt("Edit project title:", project.title);
    if (title === null || !title.trim()) return;

    const description = prompt("Edit project description:", project.description);
    if (description === null) return;

    project.title = title.trim();
    project.description = description.trim();

    saveUserData();
    renderProjects();
}

function updateProjectProgress(id) {
    const project = projects.find(item => item.id === id);
    if (!project) return;

    const value = prompt("Enter progress from 0 to 100:", project.progress);
    if (value === null) return;

    const progress = Number(value);

    if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
        alert("Please enter a number between 0 and 100.");
        return;
    }

    project.progress = progress;
    saveUserData();
    renderProjects();
    updateDashboard();
}

function deleteProject(id) {
    if (!confirm("Are you sure you want to delete this project?")) return;

    projects = projects.filter(project => project.id !== id);
    saveUserData();
    renderProjects();
    updateDashboard();
}

function savePortfolio() {
    const portfolio = {
        name: document.getElementById("portfolioName").value.trim(),
        department: document.getElementById("portfolioDepartment").value.trim(),
        about: document.getElementById("portfolioAbout").value.trim(),
        skills: document.getElementById("portfolioSkills").value.trim(),
        achievements: document.getElementById("portfolioAchievements").value.trim()
    };

    localStorage.setItem(getUserKey("portfolio"), JSON.stringify(portfolio));

    document.getElementById("previewName").textContent = portfolio.name || currentUser.name;
    document.getElementById("previewDepartment").textContent = portfolio.department || "Student";
    document.getElementById("portfolioAvatar").textContent =
        (portfolio.name || currentUser.name).charAt(0).toUpperCase();

    document.getElementById("portfolioMessage").textContent = "✓ Portfolio saved successfully!";
}

function loadPortfolio() {
    let portfolio = {};

    try {
        portfolio = JSON.parse(localStorage.getItem(getUserKey("portfolio"))) || {};
    } catch {
        portfolio = {};
    }

    document.getElementById("portfolioName").value = portfolio.name || currentUser.name;
    document.getElementById("portfolioDepartment").value = portfolio.department || "";
    document.getElementById("portfolioAbout").value = portfolio.about || "";
    document.getElementById("portfolioSkills").value = portfolio.skills || "";
    document.getElementById("portfolioAchievements").value = portfolio.achievements || "";

    document.getElementById("previewName").textContent = portfolio.name || currentUser.name;
    document.getElementById("previewDepartment").textContent = portfolio.department || "Student";
    document.getElementById("portfolioAvatar").textContent =
        (portfolio.name || currentUser.name).charAt(0).toUpperCase();
}

function renderExploreStudents() {
    const container = document.getElementById("exploreList");
    const search = document.getElementById("exploreSearch").value.toLowerCase().trim();

    const filtered = demoStudents.filter(student =>
        [student.name, student.department, student.skills.join(" "), student.about]
            .join(" ").toLowerCase().includes(search)
    );

    if (!filtered.length) {
        container.innerHTML = '<div class="empty-state">No students found.</div>';
        return;
    }

    container.innerHTML = filtered.map((student, index) => `
        <div class="student-card" onclick="viewStudent(${index})">
            <div class="student-avatar">${escapeHTML(student.name.charAt(0))}</div>
            <h3>${escapeHTML(student.name)}</h3>
            <p>${escapeHTML(student.department)} • ${escapeHTML(student.year)}</p>
            <div>${student.skills.map(skill => `<span class="skill-tag">${escapeHTML(skill)}</span>`).join("")}</div>
            <div class="card-actions"><button class="small-btn">View Profile →</button></div>
        </div>
    `).join("");
}

function viewStudent(index) {
    const student = demoStudents[index];
    if (!student) return;

    document.getElementById("studentModalDetails").innerHTML = `
        <div class="student-avatar">${escapeHTML(student.name.charAt(0))}</div>
        <h2>${escapeHTML(student.name)}</h2>
        <p><b>Department:</b> ${escapeHTML(student.department)}</p>
        <p><b>Year:</b> ${escapeHTML(student.year)}</p>
        <p><b>About:</b> ${escapeHTML(student.about)}</p>
        <p><b>Skills:</b></p>
        <div>${student.skills.map(skill => `<span class="skill-tag">${escapeHTML(skill)}</span>`).join("")}</div>
    `;

    document.getElementById("studentModal").style.display = "flex";
}

function closeStudentModal() {
    document.getElementById("studentModal").style.display = "none";
}

function createTeam() {
    const name = prompt("Enter team name:");
    if (!name || !name.trim()) return;

    const project = prompt("Enter the project your team is working on:");
    if (!project || !project.trim()) return;

    const memberText = prompt("Enter team member names separated by commas:", currentUser.name);
    const members = (memberText || currentUser.name)
        .split(",")
        .map(member => member.trim())
        .filter(Boolean);

    teams.push({
        id: Date.now(),
        name: name.trim(),
        project: project.trim(),
        members,
        tasks: []
    });

    saveUserData();
    renderTeams();
    updateDashboard();
}

function renderTeams() {
    const container = document.getElementById("teamList");

    if (!teams.length) {
        container.innerHTML = '<div class="empty-state">No teams created yet. Create your first collaboration team!</div>';
        return;
    }

    container.innerHTML = teams.map(team => `
        <div class="team-card">
            <div class="card-top"><div class="card-icon">♧</div><span class="status ongoing">Team Project</span></div>
            <h3>${escapeHTML(team.name)}</h3>
            <p><b>Project:</b> ${escapeHTML(team.project)}</p>
            <p class="team-member">Members: ${team.members.map(escapeHTML).join(", ")}</p>
            <div class="task-list">
                <strong>Team Tasks</strong>
                ${team.tasks.length ? team.tasks.map((task, index) => `
                    <label class="task-row">
                        <input type="checkbox" ${task.done ? "checked" : ""} onchange="toggleTask(${team.id},${index},this.checked)">
                        <span>${escapeHTML(task.name)}</span>
                    </label>
                `).join("") : '<p>No tasks yet.</p>'}
            </div>
            <div class="card-actions">
                <button class="small-btn" onclick="addTask(${team.id})">＋ Add Task</button>
                <button class="small-btn" onclick="addTeamMember(${team.id})">＋ Add Member</button>
                <button class="small-btn danger" onclick="deleteTeam(${team.id})">Delete Team</button>
            </div>
        </div>
    `).join("");
}

function addTask(id) {
    const team = teams.find(item => item.id === id);
    if (!team) return;

    const task = prompt("Enter task name:");
    if (!task || !task.trim()) return;

    team.tasks.push({ name: task.trim(), done: false });
    saveUserData();
    renderTeams();
}

function toggleTask(teamId, taskIndex, checked) {
    const team = teams.find(item => item.id === teamId);
    if (!team || !team.tasks[taskIndex]) return;

    team.tasks[taskIndex].done = checked;
    saveUserData();
}

function addTeamMember(id) {
    const team = teams.find(item => item.id === id);
    if (!team) return;

    const name = prompt("Enter new team member name:");
    if (!name || !name.trim()) return;

    team.members.push(name.trim());
    saveUserData();
    renderTeams();
}

function deleteTeam(id) {
    if (!confirm("Delete this team?")) return;

    teams = teams.filter(team => team.id !== id);
    saveUserData();
    renderTeams();
    updateDashboard();
}

async function loadGithub() {
    const username = document.getElementById("githubUsername").value.trim();
    const container = document.getElementById("githubResults");

    if (!username) {
        alert("Please enter a GitHub username.");
        return;
    }

    container.innerHTML = '<p>Loading repositories...</p>';

    try {
        const response = await fetch(
            "https://api.github.com/users/" + encodeURIComponent(username) + "/repos?sort=updated&per_page=30"
        );

        if (!response.ok) {
            throw new Error(response.status === 404 ? "GitHub user not found." : "Unable to load GitHub repositories.");
        }

        const repositories = await response.json();

        if (!repositories.length) {
            container.innerHTML = '<div class="empty-state">No public repositories found.</div>';
            return;
        }

        container.innerHTML = `<p style="margin:18px 0;color:#bca9d2;font-size:12px;">Found ${repositories.length} public repositories.</p>` +
            repositories.map(repo => `
                <div class="repo-card">
                    <h3>${escapeHTML(repo.name)}</h3>
                    <p>${escapeHTML(repo.description || "No description available.")}</p>
                    <p>⭐ ${repo.stargazers_count} &nbsp; • &nbsp; Forks: ${repo.forks_count} &nbsp; • &nbsp; Language: ${escapeHTML(repo.language || "Not specified")}</p>
                    <a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener">View on GitHub ↗</a>
                </div>
            `).join("");
    } catch (error) {
        container.innerHTML = `<p style="color:#ff929b;margin-top:15px;">${escapeHTML(error.message)} Check your internet connection and try again.</p>`;
    }
}

function renderAnalytics() {
    const total = projects.length;
    const completed = projects.filter(project => Number(project.progress) === 100).length;
    const ongoing = total - completed;
    const average = total
        ? Math.round(projects.reduce((sum, project) => sum + Number(project.progress), 0) / total)
        : 0;

    document.getElementById("analyticsTotal").textContent = total;
    document.getElementById("analyticsCompleted").textContent = completed;
    document.getElementById("analyticsOngoing").textContent = ongoing;
    document.getElementById("analyticsAverage").textContent = average + "%";

    const container = document.getElementById("analyticsList");

    container.innerHTML = total ? projects.map(project => `
        <div class="analytics-row">
            <strong>${escapeHTML(project.title)}</strong>
            <div class="progress-info"><span>Progress</span><span>${project.progress}%</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${project.progress}%"></div></div>
        </div>
    `).join("") : '<p style="color:#a49ab6;margin-top:15px;">Add projects to view analytics.</p>';
}

function sendMessage() {
    const input = document.getElementById("chatInput");
    const message = input.value.trim();

    if (!message) return;

    const chat = document.getElementById("chatMessages");

    const userMessage = document.createElement("div");
    userMessage.className = "user-message";
    userMessage.textContent = message;
    chat.appendChild(userMessage);

    const text = message.toLowerCase();
    let answer = "I can help you with ProjectHub! Ask me about your projects, portfolio, student profiles, collaboration, GitHub or analytics.";

    if (text.includes("hello") || text.includes("hi") || text.includes("hey")) {
        answer = "Hello! 👋 Welcome to ProjectHub. What would you like to explore today?";
    } else if (text.includes("project")) {
        answer = "Open My Projects to add a project, edit its details, update its progress or delete it.";
    } else if (text.includes("portfolio")) {
        answer = "Go to My Portfolio to add your name, department, about section, skills and achievements. Don't forget to save!";
    } else if (text.includes("student") || text.includes("explore")) {
        answer = "Explore Students lets you discover sample student profiles, departments and technical skills.";
    } else if (text.includes("collaboration") || text.includes("team") || text.includes("task")) {
        answer = "Open Project Collaboration to create a team, add members and create or complete team tasks.";
    } else if (text.includes("github")) {
        answer = "Open GitHub Activity and enter a public GitHub username to explore repositories, programming languages and stars.";
    } else if (text.includes("analytics") || text.includes("progress")) {
        answer = "Analytics shows your total projects, completed projects and average progress. Update project progress to refresh these figures.";
    } else if (text.includes("login") || text.includes("account")) {
        answer = "You can create an account using Sign Up, then log in using your registered email and password.";
    } else if (text.includes("thank")) {
        answer = "You're welcome! Keep building amazing projects. 💜";
    }

    const botMessage = document.createElement("div");
    botMessage.className = "bot-message";
    botMessage.textContent = answer;
    chat.appendChild(botMessage);

    input.value = "";
    chat.scrollTop = chat.scrollHeight;
}

function initialize() {
    const sessionEmail = sessionStorage.getItem(SESSION_KEY);

    if (sessionEmail) {
        const user = readUsers().find(item => item.email === sessionEmail);

        if (user) {
            currentUser = user;
            openApplication();
            return;
        }

        sessionStorage.removeItem(SESSION_KEY);
    }

    document.getElementById("authScreen").classList.remove("hidden");
    document.getElementById("app").classList.add("hidden");
    switchAuth("login");
}

initialize();

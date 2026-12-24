
const USERS_KEY = "projecthub_users_v2";
const SESSION_KEY = "projecthub_session_v2";

let currentUser = null;
let projects = [];
let teams = [];
let activity = [];
let teamView = "list";

const demoStudents = [
    {name:"Aaradhya",department:"AI & ML",year:"2nd Year",skills:["Python","HTML","CSS"],about:"Interested in AI and web development."},
    {name:"Ananya",department:"Computer Science",year:"2nd Year",skills:["Java","SQL","Python"],about:"Enjoys building software applications."},
    {name:"Kavya",department:"AI & ML",year:"2nd Year",skills:["C","Java","Web Development"],about:"Passionate about technology."},
    {name:"Vidyashree",department:"Information Science",year:"2nd Year",skills:["Python","Data Science"],about:"Interested in data and analytics."},
    {name:"Sukruthi",department:"Computer Science",year:"2nd Year",skills:["JavaScript","React"],about:"Learning modern web development."},
    {name:"Riya",department:"AI & ML",year:"2nd Year",skills:["Machine Learning","Python"],about:"Exploring artificial intelligence."}
];

function readUsers(){
    try{return JSON.parse(localStorage.getItem(USERS_KEY))||[]}
    catch{return []}
}

function getUserKey(type){
    return "projecthub_"+type+"_"+currentUser.email.toLowerCase();
}

function saveUserData(){
    localStorage.setItem(getUserKey("projects"),JSON.stringify(projects));
    localStorage.setItem(getUserKey("teams"),JSON.stringify(teams));
    localStorage.setItem(getUserKey("activity"),JSON.stringify(activity));
}

function recordActivity(){
    activity.push(new Date().toLocaleDateString("en-CA"));
    if(activity.length>2000)activity=activity.slice(-2000);
    localStorage.setItem(getUserKey("activity"),JSON.stringify(activity));
}

function loadUserData(){
    try{
        projects=JSON.parse(localStorage.getItem(getUserKey("projects")))||[];
        teams=JSON.parse(localStorage.getItem(getUserKey("teams")))||[];
        activity=JSON.parse(localStorage.getItem(getUserKey("activity")))||[];
    }catch{
        projects=[];teams=[];activity=[];
    }
}

function switchAuth(type){
    const login=type==="login";
    document.getElementById("loginForm").classList.toggle("hidden",!login);
    document.getElementById("signupForm").classList.toggle("hidden",login);
    document.getElementById("loginTab").classList.toggle("active",login);
    document.getElementById("signupTab").classList.toggle("active",!login);
    document.getElementById("authMessage").textContent="";
}

function registerUser(event){
    event.preventDefault();
    const name=document.getElementById("signupName").value.trim();
    const email=document.getElementById("signupEmail").value.trim().toLowerCase();
    const password=document.getElementById("signupPassword").value;
    const message=document.getElementById("authMessage");

    if(!name||!email||password.length<6){
        message.textContent="Enter all details. Password must have at least 6 characters.";
        return;
    }

    const users=readUsers();
    if(users.some(user=>user.email===email)){
        message.textContent="This email is already registered. Please login.";
        return;
    }

    users.push({name,email,password});
    localStorage.setItem(USERS_KEY,JSON.stringify(users));

    document.getElementById("loginEmail").value=email;
    document.getElementById("loginPassword").value="";
    switchAuth("login");
    message.textContent="Account created! Please login.";
    message.style.color="#54d6a0";
}

function loginUser(event){
    event.preventDefault();
    const email=document.getElementById("loginEmail").value.trim().toLowerCase();
    const password=document.getElementById("loginPassword").value;
    const user=readUsers().find(item=>item.email===email&&item.password===password);

    if(!user){
        document.getElementById("authMessage").textContent="Incorrect email or password. Please try again.";
        return;
    }

    currentUser=user;
    sessionStorage.setItem(SESSION_KEY,email);
    openApplication();
}

function openApplication(){
    document.getElementById("authScreen").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");

    const name=currentUser.name;
    const first=name.charAt(0).toUpperCase();

    document.getElementById("sidebarName").textContent=name;
    document.getElementById("topbarName").textContent=name;
    document.getElementById("sidebarAvatar").textContent=first;
    document.getElementById("topbarAvatar").textContent=first;
    document.getElementById("welcomeName").textContent=name.split(" ")[0];

    loadUserData();
    loadPortfolio();
    showPage("dashboard");
    updateDashboard();
}

function logoutUser(){
    sessionStorage.removeItem(SESSION_KEY);
    currentUser=null;
    document.getElementById("app").classList.add("hidden");
    document.getElementById("authScreen").classList.remove("hidden");
    document.getElementById("loginPassword").value="";
    switchAuth("login");
}

const pageDetails={
    dashboard:["Dashboard","Welcome back to your workspace."],
    portfolio:["My Portfolio","Showcase your skills and achievements."],
    projects:["My Projects","Manage and track your work."],
    explore:["Explore Students","Discover student profiles and skills."],
    collaboration:["Project Collaboration","Build and manage projects together."],
    github:["GitHub Activity","Explore public GitHub repositories."],
    analytics:["Analytics","Understand your project progress."],
    chatbot:["AI Chatbot","Your ProjectHub assistant."]
};

function showPage(pageId,button){
    document.querySelectorAll(".page").forEach(page=>page.classList.remove("active"));
    const page=document.getElementById(pageId);
    if(!page)return;
    page.classList.add("active");

    document.querySelectorAll(".nav-btn").forEach(btn=>btn.classList.remove("active"));
    const active=button||document.querySelector(`.nav-btn[onclick*="'${pageId}'"]`);
    if(active)active.classList.add("active");

    document.getElementById("pageTitle").textContent=pageDetails[pageId][0];
    document.getElementById("pageSubtitle").textContent=pageDetails[pageId][1];

    if(pageId==="dashboard")renderDashboardProjects();
    if(pageId==="projects")renderProjects();
    if(pageId==="explore")renderExploreStudents();
    if(pageId==="collaboration")renderTeams();
    if(pageId==="analytics")renderAnalytics();
    updateDashboard();
}

function escapeHTML(value){
    return String(value??"").replace(/[&<>"']/g,char=>({
        "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
    })[char]);
}

function safeURL(value){
    try{
        const url=new URL(value);
        return ["http:","https:"].includes(url.protocol)?url.href:"";
    }catch{return "";}
}

function updateDashboard(){
    const total=projects.length;
    const completed=projects.filter(p=>Number(p.progress)===100).length;
    const average=total?Math.round(projects.reduce((sum,p)=>sum+Number(p.progress||0),0)/total):0;

    document.getElementById("dashProjects").textContent=total;
    document.getElementById("dashCompleted").textContent=completed;
    document.getElementById("dashProgress").textContent=average+"%";
    document.getElementById("dashTeams").textContent=teams.length;
}

function projectCard(project){
    const progress=Math.max(0,Math.min(100,Number(project.progress)||0));
    return `
    <div class="project-card">
        <div class="card-top">
            <div class="card-icon">▤</div>
            <span class="status ${progress===100?"":"ongoing"}">${progress===100?"Completed":"In Progress"}</span>
        </div>
        <h3>${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.description||"No description added.")}</p>
        <div class="progress-info"><span>Progress</span><strong>${progress}%</strong></div>
        <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
    </div>`;
}

function renderDashboardProjects(){
    const container=document.getElementById("dashboardProjects");
    const recent=projects.slice(-3).reverse();
    container.innerHTML=recent.length?recent.map(projectCard).join():
        '<div class="empty-state">No projects yet. Add your first project!</div>';
}

function renderProjects(){
    const container=document.getElementById("projectList");
    if(!projects.length){
        container.innerHTML='<div class="empty-state">No projects added yet. Click Add New Project to start.</div>';
        renderDashboardProjects();
        return;
    }

    container.innerHTML=projects.map(project=>`
    <div class="project-card">
        <div class="card-top">
            <div class="card-icon">▤</div>
            <span class="status ${Number(project.progress)===100?"":"ongoing"}">${Number(project.progress)===100?"Completed":"In Progress"}</span>
        </div>
        <h3>${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.description||"No description added.")}</p>
        <p><b>Technologies:</b> ${escapeHTML(project.technologies||"Not added")}</p>
        ${project.github?`<p><a href="${escapeHTML(safeURL(project.github))}" target="_blank" rel="noopener">GitHub Repository ↗</a></p>`:""}
        ${project.live?`<p><a href="${escapeHTML(safeURL(project.live))}" target="_blank" rel="noopener">Live Project ↗</a></p>`:""}
        <div class="progress-info"><span>Project Progress</span><strong>${Number(project.progress)||0}%</strong></div>
        <div class="progress-track"><div class="progress-fill" style="width:${Number(project.progress)||0}%"></div></div>
        <div class="card-actions">
            <button class="small-btn" onclick="editProject(${project.id})">Edit</button>
            <button class="small-btn" onclick="updateProjectProgress(${project.id})">Update Progress</button>
            <button class="small-btn danger" onclick="deleteProject(${project.id})">Delete</button>
        </div>
    </div>`).join("");

    renderDashboardProjects();
}

function addProject(){
    const title=prompt("Enter project title:");
    if(!title||!title.trim())return;
    const description=prompt("Enter project description:")||"";
    const technologies=prompt("Technologies used (comma separated):")||"";
    const github=prompt("GitHub repository URL (optional):")||"";
    const live=prompt("Live project URL (optional):")||"";

    projects.push({
        id:Date.now(),title:title.trim(),description:description.trim(),
        technologies:technologies.trim(),github:github.trim(),live:live.trim(),progress:0
    });

    recordActivity();
    saveUserData();
    renderProjects();
    updateDashboard();
    renderAnalytics();
}

function editProject(id){
    const project=projects.find(p=>p.id===id);
    if(!project)return;

    const title=prompt("Edit project title:",project.title);
    if(title===null||!title.trim())return;
    const description=prompt("Edit description:",project.description||"");
    if(description===null)return;
    const technologies=prompt("Edit technologies:",project.technologies||"");
    if(technologies===null)return;
    const github=prompt("Edit GitHub URL:",project.github||"");
    if(github===null)return;
    const live=prompt("Edit live project URL:",project.live||"");
    if(live===null)return;

    Object.assign(project,{title:title.trim(),description:description.trim(),technologies:technologies.trim(),github:github.trim(),live:live.trim()});
    recordActivity();saveUserData();renderProjects();renderAnalytics();
}

function updateProjectProgress(id){
    const project=projects.find(p=>p.id===id);
    if(!project)return;
    const value=prompt("Enter progress from 0 to 100:",project.progress);
    if(value===null)return;
    const progress=Number(value);
    if(!Number.isFinite(progress)||progress<0||progress>100){
        alert("Please enter a number between 0 and 100.");return;
    }
    project.progress=progress;
    recordActivity();saveUserData();renderProjects();updateDashboard();renderAnalytics();
}

function deleteProject(id){
    if(!confirm("Are you sure you want to delete this project?"))return;
    projects=projects.filter(p=>p.id!==id);
    recordActivity();saveUserData();renderProjects();updateDashboard();renderAnalytics();
}

function getPortfolio(email){
    try{return JSON.parse(localStorage.getItem("projecthub_portfolio_"+email.toLowerCase()))||{}}
    catch{return {}}
}

function savePortfolio(){
    const portfolio={
        name:document.getElementById("portfolioName").value.trim(),
        department:document.getElementById("portfolioDepartment").value.trim(),
        about:document.getElementById("portfolioAbout").value.trim(),
        skills:document.getElementById("portfolioSkills").value.trim(),
        achievements:document.getElementById("portfolioAchievements").value.trim(),
        github:document.getElementById("portfolioGithub").value.trim(),
        linkedin:document.getElementById("portfolioLinkedin").value.trim(),
        resume:document.getElementById("portfolioResume").value.trim()
    };

    localStorage.setItem(getUserKey("portfolio"),JSON.stringify(portfolio));
    document.getElementById("previewName").textContent=portfolio.name||currentUser.name;
    document.getElementById("previewDepartment").textContent=portfolio.department||"Student";
    document.getElementById("portfolioAvatar").textContent=(portfolio.name||currentUser.name).charAt(0).toUpperCase();
    document.getElementById("portfolioMessage").textContent="✓ Portfolio saved successfully!";
    recordActivity();
}

function loadPortfolio(){
    const portfolio=getPortfolio(currentUser.email);
    const fields={
        portfolioName:portfolio.name||currentUser.name,
        portfolioDepartment:portfolio.department||"",
        portfolioAbout:portfolio.about||"",
        portfolioSkills:portfolio.skills||"",
        portfolioAchievements:portfolio.achievements||"",
        portfolioGithub:portfolio.github||"",
        portfolioLinkedin:portfolio.linkedin||"",
        portfolioResume:portfolio.resume||""
    };

    Object.entries(fields).forEach(([id,value])=>{
        const element=document.getElementById(id);
        if(element)element.value=value;
    });

    document.getElementById("previewName").textContent=portfolio.name||currentUser.name;
    document.getElementById("previewDepartment").textContent=portfolio.department||"Student";
    document.getElementById("portfolioAvatar").textContent=(portfolio.name||currentUser.name).charAt(0).toUpperCase();
}

function copyPortfolioLink(){
    const link=location.origin+location.pathname+"?student="+encodeURIComponent(currentUser.email);
    if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(link).then(()=>alert("Portfolio link copied. It works in this browser only."));
    }else{
        prompt("Copy this local portfolio link:",link);
    }
}

function renderExploreStudents(){
    const container=document.getElementById("exploreList");
    const search=document.getElementById("exploreSearch").value.toLowerCase().trim();
    const users=readUsers().filter(user=>user.email!==currentUser.email).map(user=>{
        const portfolio=getPortfolio(user.email);
        const userProjects=JSON.parse(localStorage.getItem("projecthub_projects_"+user.email.toLowerCase())||"[]");
        return {
            name:portfolio.name||user.name,
            email:user.email,
            department:portfolio.department||"Student",
            year:"ProjectHub Student",
            skills:(portfolio.skills||"").split(",").map(s=>s.trim()).filter(Boolean),
            about:portfolio.about||"ProjectHub student",
            projects:userProjects
        };
    });

    const all=[...users,...demoStudents.map(student=>({...student,demo:true}))];
    const filtered=all.filter(student=>
        [student.name,student.department,student.skills.join(" "),student.about].join(" ").toLowerCase().includes(search)
    );

    if(!filtered.length){
        container.innerHTML='<div class="empty-state">No students found.</div>';return;
    }

    container.innerHTML=filtered.map((student,index)=>`
        <div class="student-card" onclick="viewStudent(${index})">
            <div class="student-avatar">${escapeHTML(student.name.charAt(0))}</div>
            <h3>${escapeHTML(student.name)}</h3>
            <p>${escapeHTML(student.department)} • ${escapeHTML(student.year)}</p>
            <div>${student.skills.map(skill=>`<span class="skill-tag">${escapeHTML(skill)}</span>`).join("")}</div>
            <p>${student.projects?student.projects.length:0} projects</p>
            <div class="card-actions"><button class="small-btn">View Profile →</button></div>
        </div>`).join("");

    window.visibleStudents=filtered;
}

function viewStudent(index){
    const student=(window.visibleStudents||[])[index];
    if(!student)return;

    const projectsHTML=(student.projects||[]).map(project=>`
        <div class="portfolio-project">
            <h4>${escapeHTML(project.title)}</h4>
            <p>${escapeHTML(project.description||"No description provided.")}</p>
            <p><b>Technologies:</b> ${escapeHTML(project.technologies||"Not specified")}</p>
            <p><b>Status:</b> ${Number(project.progress)===100?"Completed":"In Progress"}</p>
            ${project.github?`<a href="${escapeHTML(safeURL(project.github))}" target="_blank" rel="noopener">GitHub Repository ↗</a>`:""}
            ${project.live?`<br><a href="${escapeHTML(safeURL(project.live))}" target="_blank" rel="noopener">Live Project ↗</a>`:""}
        </div>`).join("");

    const portfolio=student.email?getPortfolio(student.email):{};
    const links=[
        portfolio.github?`<a href="${escapeHTML(safeURL(portfolio.github))}" target="_blank" rel="noopener">GitHub Profile ↗</a>`:"",
        portfolio.linkedin?`<a href="${escapeHTML(safeURL(portfolio.linkedin))}" target="_blank" rel="noopener">LinkedIn ↗</a>`:"",
        portfolio.resume?`<a href="${escapeHTML(safeURL(portfolio.resume))}" target="_blank" rel="noopener">Resume ↗</a>`:""
    ].filter(Boolean).join(" • ");

    document.getElementById("studentModalDetails").innerHTML=`
        <div class="student-avatar">${escapeHTML(student.name.charAt(0))}</div>
        <h2>${escapeHTML(student.name)}</h2>
        <p><b>Department:</b> ${escapeHTML(student.department)}</p>
        <p><b>About:</b> ${escapeHTML(student.about)}</p>
        <p><b>Skills:</b></p>
        <div>${student.skills.map(skill=>`<span class="skill-tag">${escapeHTML(skill)}</span>`).join("")}</div>
        ${links?`<p style="margin-top:15px">${links}</p>`:""}
        <h3 style="margin-top:20px">Student Projects</h3>
        ${projectsHTML||'<p>No projects have been added to this portfolio yet.</p>'}
    `;
    document.getElementById("studentModal").style.display="flex";
}

function closeStudentModal(){
    document.getElementById("studentModal").style.display="none";
}

function createTeam(){
    const name=prompt("Enter team name:");
    if(!name||!name.trim())return;
    const project=prompt("Enter the project your team is working on:");
    if(!project||!project.trim())return;
    const memberText=prompt("Enter team member names separated by commas:",currentUser.name);
    const members=(memberText||currentUser.name).split(",").map(x=>x.trim()).filter(Boolean);

    teams.push({id:Date.now(),name:name.trim(),project:project.trim(),members,tasks:[]});
    saveUserData();renderTeams();updateDashboard();
}

function setTeamView(view){
    teamView=view;
    ["list","board","calendar"].forEach(name=>{
        const button=document.getElementById("team"+name.charAt(0).toUpperCase()+name.slice(1)+"View");
        if(button)button.classList.toggle("active",name===view);
    });
    renderTeams();
}

function renderTeams(){
    const container=document.getElementById("teamList");
    if(!teams.length){
        container.innerHTML='<div class="empty-state">No teams created yet. Create your first collaboration team!</div>';return;
    }

    if(teamView==="board"){
        container.innerHTML=teams.map(team=>{
            const tasks=team.tasks||[];
            const groups=["To Do","In Progress","Completed"];
            return `<div class="team-card" style="grid-column:1/-1">
                <h3>${escapeHTML(team.name)} — ${escapeHTML(team.project)}</h3>
                <p>Members: ${team.members.map(escapeHTML).join(", ")}</p>
                <div class="board-columns">
                    ${groups.map(status=>`<div class="board-column">
                        <h4>${status}</h4>
                        ${tasks.filter(t=>(t.status|| (t.done?"Completed":"To Do"))===status).map(task=>`
                            <div class="board-task">
                                <strong>${escapeHTML(task.name)}</strong>
                                <div class="task-meta">Assigned to: ${escapeHTML(task.assignee||"Not assigned")}</div>
                                <select onchange="changeTaskStatus(${team.id},${team.tasks.indexOf(task)},this.value)">
                                    ${groups.map(g=>`<option ${g===status?"selected":""}>${g}</option>`).join("")}
                                </select>
                            </div>`).join("")||"<p>No tasks</p>"}
                    </div>`).join("")}
                </div>
                <div class="card-actions">
                    <button class="small-btn" onclick="addTask(${team.id})">＋ Add Task</button>
                    <button class="small-btn" onclick="addTeamMember(${team.id})">＋ Add Member</button>
                    <button class="small-btn danger" onclick="deleteTeam(${team.id})">Delete Team</button>
                </div>
            </div>`;
        }).join("");
        return;
    }

    if(teamView==="calendar"){
        container.innerHTML=teams.map(team=>`
            <div class="team-card">
                <h3>${escapeHTML(team.name)}</h3>
                <p>${escapeHTML(team.project)}</p>
                ${(team.tasks||[]).map(task=>`
                    <div class="calendar-item">
                        <strong>${escapeHTML(task.name)}</strong>
                        <p>${escapeHTML(task.dueDate||"No due date")}</p>
                        <span class="task-status">${escapeHTML(task.status||"To Do")}</span>
                    </div>`).join("")||"<p>No scheduled tasks.</p>"}
                <button class="small-btn" onclick="addTask(${team.id})">＋ Add Task</button>
            </div>`).join("");
        return;
    }

    container.innerHTML=teams.map(team=>`
        <div class="team-card">
            <div class="card-top"><div class="card-icon">♧</div><span class="status ongoing">Team Project</span></div>
            <h3>${escapeHTML(team.name)}</h3>
            <p><b>Project:</b> ${escapeHTML(team.project)}</p>
            <p class="team-member">Members: ${team.members.map(escapeHTML).join(", ")}</p>
            <div class="task-list"><strong>Team Tasks</strong>
                ${(team.tasks||[]).map((task,index)=>`
                    <label class="task-row">
                        <input type="checkbox" ${task.status==="Completed"||task.done?"checked":""} onchange="toggleTask(${team.id},${index},this.checked)">
                        <span>${escapeHTML(task.name)} <small>(${escapeHTML(task.status|| (task.done?"Completed":"To Do"))})</small></span>
                    </label>
                    <div class="task-meta">Assigned to: ${escapeHTML(task.assignee||"Not assigned")} ${task.dueDate?" • Due: "+escapeHTML(task.dueDate):""}</div>
                `).join("")||"<p>No tasks yet.</p>"}
            </div>
            <div class="card-actions">
                <button class="small-btn" onclick="addTask(${team.id})">＋ Add Task</button>
                <button class="small-btn" onclick="addTeamMember(${team.id})">＋ Add Member</button>
                <button class="small-btn danger" onclick="deleteTeam(${team.id})">Delete Team</button>
            </div>
        </div>`).join("");
}

function addTask(id){
    const team=teams.find(t=>t.id===id);
    if(!team)return;
    const name=prompt("Enter task name:");
    if(!name||!name.trim())return;
    const assignee=prompt("Assign task to (member name):",currentUser.name)||"";
    const dueDate=prompt("Due date (YYYY-MM-DD, optional):")||"";
    const category=prompt("Task category (Planning / Project Tasks / Meetings / Information):","Project Tasks")||"Project Tasks";
    team.tasks.push({name:name.trim(),assignee:assignee.trim(),dueDate,category,status:"To Do",done:false});
    saveUserData();renderTeams();
}

function toggleTask(teamId,taskIndex,checked){
    const team=teams.find(t=>t.id===teamId);
    if(!team||!team.tasks[taskIndex])return;
    team.tasks[taskIndex].done=checked;
    team.tasks[taskIndex].status=checked?"Completed":"To Do";
    saveUserData();renderTeams();
}

function changeTaskStatus(teamId,taskIndex,status){
    const team=teams.find(t=>t.id===teamId);
    if(!team||!team.tasks[taskIndex])return;
    team.tasks[taskIndex].status=status;
    team.tasks[taskIndex].done=status==="Completed";
    saveUserData();renderTeams();
}

function addTeamMember(id){
    const team=teams.find(t=>t.id===id);
    if(!team)return;
    const name=prompt("Enter new team member name:");
    if(!name||!name.trim())return;
    team.members.push(name.trim());
    saveUserData();renderTeams();
}

function deleteTeam(id){
    if(!confirm("Delete this team?"))return;
    teams=teams.filter(t=>t.id!==id);
    saveUserData();renderTeams();updateDashboard();
}

async function loadGithub(){
    const username=document.getElementById("githubUsername").value.trim();
    const container=document.getElementById("githubResults");
    if(!username){alert("Please enter a GitHub username.");return;}
    container.innerHTML="<p>Loading repositories...</p>";

    try{
        const response=await fetch("https://api.github.com/users/"+encodeURIComponent(username)+"/repos?sort=updated&per_page=30");
        if(!response.ok)throw new Error(response.status===404?"GitHub user not found.":"Unable to load GitHub repositories.");
        const repositories=await response.json();
        if(!repositories.length){container.innerHTML='<div class="empty-state">No public repositories found.</div>';return;}

        container.innerHTML=`<p style="margin:18px 0;color:#bca9d2;font-size:12px">Found ${repositories.length} public repositories.</p>`+
        repositories.map(repo=>`
            <div class="repo-card">
                <h3>${escapeHTML(repo.name)}</h3>
                <p>${escapeHTML(repo.description||"No description available.")}</p>
                <p>⭐ ${repo.stargazers_count} • Forks: ${repo.forks_count} • Language: ${escapeHTML(repo.language||"Not specified")}</p>
                <a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener">View on GitHub ↗</a>
            </div>`).join("");
    }catch(error){
        container.innerHTML=`<p style="color:#ff929b;margin-top:15px">${escapeHTML(error.message)} Check your internet connection.</p>`;
    }
}

function renderAnalytics(){
    const total=projects.length;
    const completed=projects.filter(p=>Number(p.progress)===100).length;
    const ongoing=total-completed;
    const average=total?Math.round(projects.reduce((sum,p)=>sum+Number(p.progress||0),0)/total):0;

    document.getElementById("analyticsTotal").textContent=total;
    document.getElementById("analyticsCompleted").textContent=completed;
    document.getElementById("analyticsOngoing").textContent=ongoing;
    document.getElementById("analyticsAverage").textContent=average+"%";

    const counts={};
    activity.forEach(date=>counts[date]=(counts[date]||0)+1);
    const days=[];
    for(let i=181;i>=0;i--){
        const date=new Date();
        date.setDate(date.getDate()-i);
        const key=date.toLocaleDateString("en-CA");
        days.push({date:key,count:counts[key]||0});
    }

    const max=Math.max(1,...days.map(d=>d.count));
    const colors=count=>count===0?"#211b30":count===1?"#55318a":count<=Math.ceil(max*.4)?"#7945bd":count<=Math.ceil(max*.7)?"#a66af0":"#d2a8ff";
    const cells=days.map(day=>`<div title="${day.count} activities on ${day.date}" style="width:12px;height:12px;border-radius:3px;background:${colors(day.count)};margin:2px"></div>`).join("");
    const activeDays=days.filter(d=>d.count>0).length;

    const container=document.getElementById("analyticsList");
    container.innerHTML=`
        <div style="background:#171225;border:1px solid #34244b;border-radius:14px;padding:20px;margin-top:18px;overflow-x:auto">
            <h3 style="margin-bottom:7px">Contribution Activity</h3>
            <p style="color:#a99bbd;font-size:12px;margin-bottom:15px">Your project activity over the last 6 months</p>
            <div style="display:grid;grid-template-columns:repeat(26,1fr);grid-template-rows:repeat(7,1fr);grid-auto-flow:column;width:max-content;gap:2px">${cells}</div>
            <p style="color:#bca9d2;font-size:12px;margin-top:15px">${activeDays} active days • ${activity.length} total activities</p>
        </div>
        ${projects.map(p=>`
            <div class="analytics-row">
                <strong>${escapeHTML(p.title)}</strong>
                <div class="progress-info"><span>Progress</span><span>${Number(p.progress)||0}%</span></div>
                <div class="progress-track"><div class="progress-fill" style="width:${Number(p.progress)||0}%"></div></div>
            </div>`).join("")||'<p style="color:#a49ab6;margin-top:20px">Add projects to view your project progress.</p>'}
    `;
}

function sendMessage(){
    const input=document.getElementById("chatInput");
    const message=input.value.trim();
    if(!message)return;

    const chat=document.getElementById("chatMessages");
    const user=document.createElement("div");
    user.className="user-message";
    user.textContent=message;
    chat.appendChild(user);

    const text=message.toLowerCase();
    let answer="I can help with ProjectHub projects, portfolio, student profiles, collaboration, GitHub and analytics.";

    if(/hello|hi|hey/.test(text))answer="Hello! 👋 Welcome to ProjectHub. What would you like to explore?";
    else if(text.includes("project"))answer="Open My Projects to add a project, enter technologies, GitHub URL, live link and update progress.";
    else if(text.includes("portfolio"))answer="Open My Portfolio to add your profile details, skills, achievements and profile links.";
    else if(text.includes("student")||text.includes("explore"))answer="Explore Students displays student profiles and the projects saved in their accounts in this browser.";
    else if(text.includes("collaboration")||text.includes("team")||text.includes("task"))answer="Project Collaboration lets you create teams, add members, assign tasks and track their statuses.";
    else if(text.includes("github"))answer="Open GitHub Activity and enter a public GitHub username to explore repositories.";
    else if(text.includes("analytics")||text.includes("progress"))answer="Analytics shows your personal project statistics and contribution activity.";
    else if(text.includes("thank"))answer="You're welcome! Keep building amazing projects. 💜";

    const bot=document.createElement("div");
    bot.className="bot-message";
    bot.textContent=answer;
    chat.appendChild(bot);
    input.value="";
    chat.scrollTop=chat.scrollHeight;
}

function initialize(){
    const email=sessionStorage.getItem(SESSION_KEY);
    if(email){
        const user=readUsers().find(item=>item.email===email);
        if(user){currentUser=user;openApplication();return;}
    }
    document.getElementById("authScreen").classList.remove("hidden");
    document.getElementById("app").classList.add("hidden");
}

initialize();

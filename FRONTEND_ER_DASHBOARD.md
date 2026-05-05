# Modern Frontend ER Dashboard Reference

The frontend remains a simple HTML/CSS/JavaScript app served from `/app`.
It uses the existing JWT login flow and `fetch` calls in `frontend/script.js`.

## Page Structure

```txt
frontend/
  index.html            Login page
  dashboard.html        HR analytics dashboard with KPI cards and charts
  employees.html        Employee list with supervisor
  projects.html         Employee-project assignments
  dependents.html       Employee-dependent relationships
  departments.html      Department locations
  add-employee.html     Employee creation form
  profile.html          Current user profile
  script.js             Auth, API calls, table rendering, canvas charts
  style.css             Dashboard shell, cards, charts, badges, loading states
```

Every dashboard page uses the same basic layout:

```html
<div class="app-shell">
  <aside class="sidebar">Collapsible navigation links</aside>
  <div class="main-area">
    <header class="topbar">User, profile, logout</header>
    <main class="content">Page table or form</main>
  </div>
</div>
```

## Dashboard Analytics

`frontend/dashboard.html` now shows:

```txt
Summary cards:
Total Employees, Departments, Projects, Assignments

Charts:
Employees per Department
Project Distribution by Department
Hours per Project

Insight panel:
Department location counts
```

Charts are rendered with dependency-free canvas helpers in `frontend/script.js`.
This keeps the demo simple to run: no React build, npm install, CDN, or Chart.js
download is required.

## API Integration Example

`frontend/script.js` has one reusable authenticated request helper:

```js
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: options.method || "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token,
            ...(options.headers || {})
        },
        body: options.body
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.error || "Request failed.");
    }
    return data;
}
```

## Full Page Implementation Example

`frontend/projects.html` is a complete join-table page. It renders:

```txt
Employee Name | Project Name | Hours
```

It is powered by:

```js
async function loadProjects() {
    const tbody = document.getElementById("projectsTableBody");
    const data = await apiRequest("/api/employees-with-projects");
    const employees = Array.isArray(data.data) ? data.data : [];

    const rows = employees.flatMap((employee) => {
        const projects = Array.isArray(employee.projects) ? employee.projects : [];
        return projects.map((project) => ({
            employeeName: employee.name,
            projectName: project.name,
            hours: project.hours
        }));
    });

    // The current implementation renders these rows with hour progress bars.
}
```

## Reusable Table Helper

The static frontend does not use React, so the reusable table component is a
plain JavaScript renderer:

```js
function renderTableRows(tbody, rows, keys, colspan, emptyMessage) {
    if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan="${colspan}" class="empty-cell">${emptyMessage}</td></tr>`;
        return;
    }

    tbody.innerHTML = rows.map((row) => `
        <tr>
            ${keys.map((key) => `<td>${escapeHtml(row[key] ?? "-")}</td>`).join("")}
        </tr>
    `).join("");
}
```

## Pages and Endpoints

```txt
Employees Page
GET /api/employees
Columns: Name, Email, Department, Supervisor

Projects Page
GET /api/employees-with-projects
Columns: Employee Name, Project Name, Hours with progress bars

Dependents Page
GET /api/employees-with-dependents
Columns: Employee Name, Dependent Name, Relationship

Departments Page
GET /api/departments-with-locations
Columns: Department Name, Location badges, Employee Count
```

The goal is demo clarity: each page directly maps to one ER relationship or
join query from the upgraded backend.

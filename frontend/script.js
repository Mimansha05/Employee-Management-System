const API_BASE_URL = window.location.port === "5000"
    ? window.location.origin
    : "http://localhost:5000";
const TOKEN_KEY = "token";
const USER_KEY = "user";

let dashboardState = null;

document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;

    if (page === "login") {
        initializeLoginPage();
        return;
    }

    const user = requireAuth();
    if (!user) {
        return;
    }

    bindLogout();
    initializeShell(page, user);

    if (page === "dashboard") {
        initializeDashboardPage(user);
    }

    if (page === "profile") {
        initializeProfilePage();
    }

    if (page === "employees") {
        if (!requireRoles(["Admin", "HR"])) {
            return;
        }
        initializeEmployeesPage();
    }

    if (page === "projects") {
        if (!requireRoles(["Admin", "HR"])) {
            return;
        }
        initializeProjectsPage();
    }

    if (page === "dependents") {
        if (!requireRoles(["Admin", "HR"])) {
            return;
        }
        initializeDependentsPage();
    }

    if (page === "departments") {
        if (!requireRoles(["Admin", "HR"])) {
            return;
        }
        initializeDepartmentsPage();
    }

    if (page === "add-employee") {
        if (!requireRoles(["Admin"])) {
            return;
        }
        initializeAddEmployeePage();
    }
});

function initializeLoginPage() {
    const flashMessage = sessionStorage.getItem("loginMessage");
    if (flashMessage) {
        sessionStorage.removeItem("loginMessage");
        setMessage("loginMessage", "error", flashMessage);
    }

    clearAuth();

    const form = document.getElementById("loginForm");
    if (form) {
        form.addEventListener("submit", handleLogin);
    }

    checkBackendStatus();
}

async function checkBackendStatus() {
    try {
        await fetch(`${API_BASE_URL}/api/status`);
    } catch (error) {
        setMessage(
            "loginMessage",
            "error",
            "Backend is not reachable. Start the server with npm start and open http://localhost:5000/app/index.html."
        );
    }
}

async function handleLogin(event) {
    event.preventDefault();
    clearMessage("loginMessage");

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const button = document.getElementById("loginButton");

    if (!username || !password) {
        setMessage("loginMessage", "error", "Username and password are required.");
        return;
    }

    button.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.error || "Login failed.");
        }

        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        window.location.href = "dashboard.html";
    } catch (error) {
        setMessage("loginMessage", "error", error.message || "Login failed.");
    } finally {
        button.disabled = false;
    }
}

function initializeDashboardPage(user) {
    console.log("Initializing dashboard page for user:", user);

    const roleText = document.getElementById("roleText");
    if (roleText) {
        roleText.textContent = user.role ? `Role: ${user.role}` : "";
    }

    const addEmployeeLink = document.getElementById("addEmployeeLink");
    if (addEmployeeLink && user.role !== "Admin") {
        addEmployeeLink.remove();
    }

    const flashMessage = sessionStorage.getItem("dashboardMessage");
    if (flashMessage) {
        sessionStorage.removeItem("dashboardMessage");
        setMessage("dashboardMessage", "error", flashMessage);
    }

    console.log("Calling loadDashboardData");
    loadDashboardData();
}

async function loadDashboardData() {
    clearMessage("dashboardMessage");
    setDashboardLoading(true);

    try {
        const data = await apiRequest("/api/dashboard");
        dashboardState = data;
        renderDashboard();
    } catch (error) {
        console.error("Dashboard fetch error:", error);
        resetDashboardDisplay();
        setMessage("dashboardMessage", "error", error.message || "Unable to load dashboard data.");
    } finally {
        setDashboardLoading(false);
    }
}

function renderDashboard() {
    if (!dashboardState) {
        console.warn("No dashboard state available");
        return;
    }

    const summary = dashboardState.summary || {};

    const totalEmployeesEl = document.getElementById("totalEmployees");
    const totalDepartmentsEl = document.getElementById("totalDepartments");
    const totalProjectsEl = document.getElementById("totalProjects");
    const totalAssignmentsEl = document.getElementById("totalAssignments");

    if (totalEmployeesEl) totalEmployeesEl.textContent = String(summary.employees ?? 0);
    if (totalDepartmentsEl) totalDepartmentsEl.textContent = String(summary.departments ?? 0);
    if (totalProjectsEl) totalProjectsEl.textContent = String(summary.projects ?? 0);
    if (totalAssignmentsEl) totalAssignmentsEl.textContent = String(summary.assignments ?? 0);

    renderLocationSummary(dashboardState.locations || []);
    renderDashboardInsights(dashboardState);
}

function renderLocationSummary(locations) {
    const container = document.getElementById("departmentLocationSummary");
    if (!container) {
        return;
    }

    if (!locations.length) {
        container.innerHTML = `<p class="empty-cell">No department location data available.</p>`;
        return;
    }

    container.innerHTML = locations
        .map((item) => `
            <div class="insight-item">
                <span>${escapeHtml(item.department_name)}</span>
                <strong>${escapeHtml(item.location_count)}</strong>
            </div>
        `)
        .join("");
}

function renderDashboardInsights(data) {
    const container = document.getElementById("dashboardInsights");
    if (!container) {
        return;
    }

    const topDepartment = (data.employeesPerDept || []).reduce((best, item) => {
        if (!best || Number(item.employee_count) > Number(best.employee_count)) {
            return item;
        }
        return best;
    }, null);

    const topProject = (data.projectDistribution || []).reduce((best, item) => {
        if (!best || Number(item.assignment_count) > Number(best.assignment_count)) {
            return item;
        }
        return best;
    }, null);

    const hoursProject = (data.hoursPerProject || []).reduce((best, item) => {
        if (!best || Number(item.total_hours) > Number(best.total_hours)) {
            return item;
        }
        return best;
    }, null);

    container.innerHTML = [
        {
            title: topDepartment ? topDepartment.department_name : "No data",
            description: topDepartment ? `Largest workforce with ${topDepartment.employee_count} employees` : "No department insight available"
        },
        {
            title: topProject ? topProject.project_name : "No data",
            description: topProject ? `Most active project with ${topProject.assignment_count} assignments` : "No project insight available"
        },
        {
            title: hoursProject ? `${hoursProject.total_hours} hrs` : "No hours",
            description: hoursProject ? `Highest effort: ${hoursProject.project_name}` : "No hours insight available"
        }
    ]
    .map((item) => `
        <div class="insight-item">
            <div>
                <strong>${escapeHtml(item.title)}</strong>
                <span>${escapeHtml(item.description)}</span>
            </div>
        </div>
    `)
    .join("");
}

function resetDashboardDisplay() {
    ["totalEmployees", "totalDepartments", "totalProjects", "totalAssignments"].forEach((id) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = "—";
        }
    });

    const summary = document.querySelectorAll(".insight-list, .insight-grid");
    summary.forEach((section) => {
        section.innerHTML = "";
    });
}

function setDashboardLoading(isLoading) {
    const loader = document.getElementById("dashboardLoading");
    if (loader) {
        loader.style.display = isLoading ? "grid" : "none";
    }
}

async function initializeProfilePage() {
    clearMessage("profileMessage");

    try {
        const data = await apiRequest("/api/profile");
        const profile = data.data;
        document.getElementById("profileName").textContent = profile.name || "-";
        document.getElementById("profileEmail").textContent = profile.email || "-";
        document.getElementById("profileRole").textContent = profile.role || "-";
        document.getElementById("profileDepartment").textContent = profile.department || "-";
        document.getElementById("profileJob").textContent = profile.job || "-";
    } catch (error) {
        setMessage("profileMessage", "error", error.message || "Failed to load profile.");
        document.getElementById("profileName").textContent = "-";
        document.getElementById("profileEmail").textContent = "-";
        document.getElementById("profileRole").textContent = "-";
        document.getElementById("profileDepartment").textContent = "-";
        document.getElementById("profileJob").textContent = "-";
    }
}

async function initializeEmployeesPage() {
    const tbody = document.getElementById("employeesTableBody");
    clearMessage("employeesMessage");
    bindEmployeeFilters();
    await loadDepartmentFilters();
    await loadEmployees();
}

function bindEmployeeFilters() {
    const filterButton = document.getElementById("filterButton");
    const searchInput = document.getElementById("searchInput");
    const departmentFilter = document.getElementById("departmentFilter");

    if (!filterButton || !searchInput || !departmentFilter) {
        return;
    }

    filterButton.addEventListener("click", loadEmployees);
    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            loadEmployees();
        }
    });
    departmentFilter.addEventListener("change", loadEmployees);
}

async function loadDepartmentFilters() {
    try {
        const data = await apiRequest("/api/departments");
        populateSelect(
            "departmentFilter",
            data.data,
            "department_id",
            "department_name"
        );
    } catch (error) {
        setMessage("employeesMessage", "error", error.message || "Failed to load departments.");
    }
}

async function loadEmployees() {
    const tbody = document.getElementById("employeesTableBody");
    if (!tbody) {
        return;
    }

    clearMessage("employeesMessage");

    try {
        const search = document.getElementById("searchInput").value.trim();
        const departmentId = document.getElementById("departmentFilter").value;
        const query = new URLSearchParams();

        if (search) {
            query.set("search", search);
        }

        if (departmentId) {
            query.set("department_id", departmentId);
        }

        const endpoint = query.toString()
            ? `/api/employees?${query.toString()}`
            : "/api/employees";
        const data = await apiRequest(endpoint);
        const employees = Array.isArray(data.data) ? data.data : [];

        if (!employees.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4" class="empty-cell">No employees found.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = employees.map((employee) => `
            <tr>
                <td>${escapeHtml(employee.name)}</td>
                <td>${escapeHtml(employee.email)}</td>
                <td>${escapeHtml(employee.department_name)}</td>
                <td>${escapeHtml(employee.supervisor_name || "No supervisor")}</td>
            </tr>
        `).join("");
    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-cell">Unable to load employees.</td>
            </tr>
        `;
        setMessage("employeesMessage", "error", error.message || "Failed to load employees.");
    }
}

async function initializeProjectsPage() {
    await loadProjects();
}

async function loadProjects() {
    const tbody = document.getElementById("projectsTableBody");
    if (!tbody) {
        return;
    }

    clearMessage("projectsMessage");

    try {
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

        renderTableRows(tbody, rows, ["employeeName", "projectName", "hours"], 3, "No project assignments found.");
    } catch (error) {
        renderTableError(tbody, 3, "Unable to load project assignments.");
        setMessage("projectsMessage", "error", error.message || "Failed to load project assignments.");
    }
}

async function initializeDependentsPage() {
    await loadDependents();
}

async function loadDependents() {
    const tbody = document.getElementById("dependentsTableBody");
    if (!tbody) {
        return;
    }

    clearMessage("dependentsMessage");

    try {
        const data = await apiRequest("/api/employees-with-dependents");
        const employees = Array.isArray(data.data) ? data.data : [];
        const rows = employees.flatMap((employee) => {
            const dependents = Array.isArray(employee.dependents) ? employee.dependents : [];
            return dependents.map((dependent) => ({
                employeeName: employee.name,
                dependentName: dependent.dependent_name,
                relationship: dependent.relationship
            }));
        });

        renderTableRows(tbody, rows, ["employeeName", "dependentName", "relationship"], 3, "No dependents found.");
    } catch (error) {
        renderTableError(tbody, 3, "Unable to load dependents.");
        setMessage("dependentsMessage", "error", error.message || "Failed to load dependents.");
    }
}

async function initializeDepartmentsPage() {
    await loadDepartmentLocations();
}

async function loadDepartmentLocations() {
    const tbody = document.getElementById("departmentsTableBody");
    if (!tbody) {
        return;
    }

    clearMessage("departmentsMessage");

    try {
        const data = await apiRequest("/api/departments-with-locations");
        const departments = Array.isArray(data.data) ? data.data : [];
        const rows = departments.map((department) => ({
            departmentName: department.department_name,
            locations: Array.isArray(department.locations) && department.locations.length
                ? department.locations.join(", ")
                : "No locations"
        }));

        renderTableRows(tbody, rows, ["departmentName", "locations"], 2, "No departments found.");
    } catch (error) {
        renderTableError(tbody, 2, "Unable to load departments.");
        setMessage("departmentsMessage", "error", error.message || "Failed to load departments.");
    }
}

function initializeAddEmployeePage() {
    loadEmployeeFormOptions();
    const form = document.getElementById("addEmployeeForm");
    if (form) {
        form.addEventListener("submit", handleAddEmployee);
    }
}

async function loadEmployeeFormOptions() {
    clearMessage("addEmployeeMessage");

    try {
        const [optionsData, employeesData] = await Promise.all([
            apiRequest("/api/employee-form-options"),
            apiRequest("/api/employees")
        ]);
        populateSelect(
            "department_id",
            optionsData.data.departments,
            "department_id",
            "department_name"
        );
        populateSelect(
            "job_id",
            optionsData.data.jobs,
            "job_id",
            "job_title"
        );
        populateSelect(
            "user_id",
            optionsData.data.users,
            "user_id",
            "username"
        );
        if (document.getElementById("supervisor_id")) {
            populateSelect(
                "supervisor_id",
                employeesData.data || [],
                "employee_id",
                "name"
            );
        }
    } catch (error) {
        setMessage("addEmployeeMessage", "error", error.message || "Failed to load form options.");
    }
}

async function handleAddEmployee(event) {
    event.preventDefault();
    clearMessage("addEmployeeMessage");

    const button = document.getElementById("addEmployeeButton");
    const supervisorSelect = document.getElementById("supervisor_id");
    const payload = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        department_id: Number(document.getElementById("department_id").value),
        job_id: Number(document.getElementById("job_id").value),
        user_id: Number(document.getElementById("user_id").value),
        supervisor_id: supervisorSelect && supervisorSelect.value
            ? Number(supervisorSelect.value)
            : null
    };

    if (!payload.name || !payload.email) {
        setMessage("addEmployeeMessage", "error", "Name and email are required.");
        return;
    }

    if (!validateEmail(payload.email)) {
        setMessage("addEmployeeMessage", "error", "Enter a valid email address.");
        return;
    }

    if ([payload.department_id, payload.job_id, payload.user_id].some((value) => !Number.isInteger(value) || value <= 0)) {
        setMessage("addEmployeeMessage", "error", "Department ID, Job ID, and User ID must be valid numbers.");
        return;
    }

    if (payload.supervisor_id !== null && (!Number.isInteger(payload.supervisor_id) || payload.supervisor_id <= 0)) {
        setMessage("addEmployeeMessage", "error", "Supervisor ID must be a valid number.");
        return;
    }

    button.disabled = true;

    try {
        const data = await apiRequest("/api/employees", {
            method: "POST",
            body: JSON.stringify(payload)
        });

        setMessage("addEmployeeMessage", "success", data.message || "Employee added successfully.");
        document.getElementById("addEmployeeForm").reset();
    } catch (error) {
        setMessage("addEmployeeMessage", "error", error.message || "Failed to add employee.");
    } finally {
        button.disabled = false;
    }
}

function bindLogout() {
    const button = document.getElementById("logoutButton");
    if (button) {
        button.addEventListener("click", logout);
    }
}

function initializeShell(page, user) {
    document.querySelectorAll("[data-nav]").forEach((link) => {
        if (link.dataset.nav === page) {
            link.classList.add("is-active");
        }
    });

    document.querySelectorAll("[data-user-name]").forEach((element) => {
        element.textContent = user.username || "User";
    });
}

function requireAuth() {
    const token = getToken();
    const user = getCurrentUser();

    if (!token || !user) {
        clearAuth();
        redirectToLogin("Please login to continue.");
        return null;
    }

    return user;
}

function requireRoles(allowedRoles) {
    const user = getCurrentUser();

    if (!user || !allowedRoles.includes(user.role)) {
        sessionStorage.setItem("dashboardMessage", "You do not have permission to access that page.");
        window.location.href = "dashboard.html";
        return false;
    }

    return true;
}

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

    if (response.status === 401) {
        clearAuth();
        redirectToLogin("Session expired. Please login again.");
        throw new Error(data.error || "Unauthorized.");
    }

    if (!response.ok) {
        throw new Error(data.error || "Request failed.");
    }

    return data;
}

function logout() {
    clearAuth();
    redirectToLogin();
}

function clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

function redirectToLogin(message = "") {
    if (message) {
        sessionStorage.setItem("loginMessage", message);
    }
    window.location.href = "index.html";
}

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY));
    } catch (error) {
        return null;
    }
}

function setMessage(elementId, type, text) {
    const element = document.getElementById(elementId);
    if (!element) {
        return;
    }

    element.className = `message message-${type}`;
    element.textContent = text;
}

function clearMessage(elementId) {
    const element = document.getElementById(elementId);
    if (!element) {
        return;
    }

    element.className = "message";
    element.textContent = "";
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function populateSelect(elementId, items, valueKey, labelKey) {
    const select = document.getElementById(elementId);
    if (!select) {
        return;
    }

    const firstOption = select.querySelector("option");

    select.innerHTML = "";
    if (firstOption) {
        select.appendChild(firstOption);
    }

    items.forEach((item) => {
        const option = document.createElement("option");
        option.value = item[valueKey];
        option.textContent = `${item[valueKey]} - ${item[labelKey]}`;
        select.appendChild(option);
    });
}

function renderTableRows(tbody, rows, keys, colspan, emptyMessage) {
    if (!tbody) {
        return;
    }

    if (!rows.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="${colspan}" class="empty-cell">${escapeHtml(emptyMessage)}</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = rows.map((row) => `
        <tr>
            ${keys.map((key) => `<td>${escapeHtml(row[key] ?? "-")}</td>`).join("")}
        </tr>
    `).join("");
}

function renderTableError(tbody, colspan, message) {
    if (!tbody) {
        return;
    }

    tbody.innerHTML = `
        <tr>
            <td colspan="${colspan}" class="empty-cell">${escapeHtml(message)}</td>
        </tr>
    `;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        const map = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#39;"
        };

        return map[character];
    });
}

/**
 * Modern dashboard utilities.
 * These functions intentionally keep the app static and dependency-free while
 * providing reusable dashboard components.
 */
function initializeShell(page, user) {
    document.querySelectorAll("[data-nav]").forEach((link) => {
        if (link.dataset.nav === page) {
            link.classList.add("is-active");
        }
    });

    document.querySelectorAll("[data-user-name]").forEach((element) => {
        element.textContent = user.username || "User";
    });

    const toggle = document.getElementById("sidebarToggle");
    if (toggle) {
        toggle.addEventListener("click", () => {
            document.body.classList.toggle("sidebar-collapsed");
        });
    }
}

async function loadProjects() {
    const tbody = document.getElementById("projectsTableBody");
    if (!tbody) {
        return;
    }

    clearMessage("projectsMessage");
    renderTableLoading(tbody, 3);

    try {
        const data = await apiRequest("/api/employees-with-projects");
        const rows = flattenAssignments(Array.isArray(data.data) ? data.data : []);
        const maxHours = Math.max(...rows.map((row) => row.hours), 1);

        if (!rows.length) {
            renderTableError(tbody, 3, "No project assignments found.");
            return;
        }

        tbody.innerHTML = rows.map((row) => {
            const percent = Math.min(100, Math.round((row.hours / maxHours) * 100));
            return `
                <tr>
                    <td>
                        <strong>${escapeHtml(row.employeeName)}</strong>
                        <span class="table-subtext">${escapeHtml(row.departmentName)}</span>
                    </td>
                    <td>${escapeHtml(row.projectName)}</td>
                    <td>
                        <div class="progress-cell">
                            <span>${escapeHtml(row.hours)} hrs</span>
                            <div class="progress-track"><span style="width: ${percent}%"></span></div>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");
    } catch (error) {
        renderTableError(tbody, 3, "Unable to load project assignments.");
        setMessage("projectsMessage", "error", error.message || "Failed to load project assignments.");
    }
}

async function loadDependents() {
    const tbody = document.getElementById("dependentsTableBody");
    if (!tbody) {
        return;
    }

    clearMessage("dependentsMessage");
    renderTableLoading(tbody, 3);

    try {
        const data = await apiRequest("/api/employees-with-dependents");
        const employees = Array.isArray(data.data) ? data.data : [];
        const rows = employees.flatMap((employee) => {
            const dependents = Array.isArray(employee.dependents) ? employee.dependents : [];
            return dependents.map((dependent) => ({
                employeeName: employee.name,
                dependentName: dependent.dependent_name,
                relationship: dependent.relationship || "-"
            }));
        });

        if (!rows.length) {
            renderTableError(tbody, 3, "No dependents found.");
            return;
        }

        tbody.innerHTML = rows.map((row) => `
            <tr class="group-row">
                <td><strong>${escapeHtml(row.employeeName)}</strong></td>
                <td>${escapeHtml(row.dependentName)}</td>
                <td><span class="tag tag-indigo">${escapeHtml(row.relationship)}</span></td>
            </tr>
        `).join("");
    } catch (error) {
        renderTableError(tbody, 3, "Unable to load dependents.");
        setMessage("dependentsMessage", "error", error.message || "Failed to load dependents.");
    }
}

async function loadDepartmentLocations() {
    const tbody = document.getElementById("departmentsTableBody");
    if (!tbody) {
        return;
    }

    clearMessage("departmentsMessage");
    renderTableLoading(tbody, 3);

    try {
        const [departmentsData, employeesData] = await Promise.all([
            apiRequest("/api/departments-with-locations"),
            apiRequest("/api/employees")
        ]);

        const departments = Array.isArray(departmentsData.data) ? departmentsData.data : [];
        const employees = Array.isArray(employeesData.data) ? employeesData.data : [];
        const employeeCounts = countBy(employees.map((employee) => ({
            departmentName: employee.department_name
        })), "departmentName");

        if (!departments.length) {
            renderTableError(tbody, 3, "No departments found.");
            return;
        }

        tbody.innerHTML = departments.map((department) => {
            const locations = Array.isArray(department.locations) && department.locations.length
                ? department.locations
                : ["No locations"];

            return `
                <tr>
                    <td><strong>${escapeHtml(department.department_name)}</strong></td>
                    <td>${locations.map((location) => `<span class="tag">${escapeHtml(location)}</span>`).join("")}</td>
                    <td><span class="count-pill">${escapeHtml(employeeCounts[department.department_name] || 0)} employees</span></td>
                </tr>
            `;
        }).join("");
    } catch (error) {
        renderTableError(tbody, 3, "Unable to load departments.");
        setMessage("departmentsMessage", "error", error.message || "Failed to load departments.");
    }
}

function flattenAssignments(employeeProjects) {
    return employeeProjects.flatMap((employee) => {
        const projects = Array.isArray(employee.projects) ? employee.projects : [];
        return projects.map((project) => ({
            employeeName: employee.name,
            departmentName: employee.department_name || "Unassigned",
            projectId: project.project_id,
            projectName: project.name || "Unnamed project",
            hours: Number(project.hours || 0)
        }));
    });
}

function countBy(items, key) {
    return items.reduce((acc, item) => {
        const label = item[key] || "Unassigned";
        acc[label] = (acc[label] || 0) + 1;
        return acc;
    }, {});
}

function sumBy(items, groupKey, valueKey) {
    return items.reduce((acc, item) => {
        const label = item[groupKey] || "Unassigned";
        acc[label] = (acc[label] || 0) + Number(item[valueKey] || 0);
        return acc;
    }, {});
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function setDashboardLoading(isLoading) {
    const loader = document.getElementById("dashboardLoading");
    if (loader) {
        loader.style.display = isLoading ? "grid" : "none";
    }
}

function renderTableLoading(tbody, colspan) {
    tbody.innerHTML = `
        <tr>
            <td colspan="${colspan}" class="empty-cell">
                <span class="spinner"></span> Loading data...
            </td>
        </tr>
    `;
}

function renderDepartmentLocationSummary(departments) {
    const container = document.getElementById("departmentLocationSummary");
    if (!container) {
        return;
    }

    if (!departments.length) {
        container.innerHTML = `<div class="empty-state">No department locations available.</div>`;
        return;
    }

    container.innerHTML = departments.map((department) => `
        <div class="insight-item">
            <strong>${escapeHtml(department.department_name)}</strong>
            <span>${escapeHtml((department.locations || []).length)} locations</span>
        </div>
    `).join("");
}

function shortLabel(label) {
    const text = String(label || "-");
    return text.length > 14 ? `${text.slice(0, 12)}...` : text;
}

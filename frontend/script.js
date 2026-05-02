const API_BASE_URL = window.location.port === "5000"
    ? window.location.origin
    : "http://localhost:5000";
const TOKEN_KEY = "token";
const USER_KEY = "user";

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

    loadStats();
}

async function loadStats() {
    clearMessage("statsMessage");

    try {
        const data = await apiRequest("/api/stats");
        const totalEmployees = document.getElementById("totalEmployees");
        const departmentStats = document.getElementById("departmentStats");

        if (totalEmployees) {
            totalEmployees.textContent = String(data.data.total_employees);
        }

        if (departmentStats) {
            departmentStats.innerHTML = data.data.employees_per_department
            .map((item) => `<li>${escapeHtml(item.department_name)}: ${escapeHtml(item.employee_count)}</li>`)
            .join("");
        }
    } catch (error) {
        const totalEmployees = document.getElementById("totalEmployees");
        const departmentStats = document.getElementById("departmentStats");

        if (totalEmployees) {
            totalEmployees.textContent = "Unavailable";
        }

        if (departmentStats) {
            departmentStats.innerHTML = "<li>Unable to load stats.</li>";
        }

        setMessage("statsMessage", "error", error.message || "Failed to load stats.");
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

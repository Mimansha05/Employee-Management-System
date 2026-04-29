const API_BASE_URL = "http://localhost:5000";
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

    if (getToken() && getCurrentUser()) {
        window.location.href = "dashboard.html";
        return;
    }

    document.getElementById("loginForm").addEventListener("submit", handleLogin);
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
    document.getElementById("roleText").textContent = `Role: ${user.role}`;

    const addEmployeeLink = document.getElementById("addEmployeeLink");
    if (user.role !== "Admin") {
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
        document.getElementById("totalEmployees").textContent = String(data.data.total_employees);
        document.getElementById("departmentStats").innerHTML = data.data.employees_per_department
            .map((item) => `<li>${escapeHtml(item.department_name)}: ${escapeHtml(item.employee_count)}</li>`)
            .join("");
    } catch (error) {
        document.getElementById("totalEmployees").textContent = "Unavailable";
        document.getElementById("departmentStats").innerHTML = "<li>Unable to load stats.</li>";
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
    document.getElementById("filterButton").addEventListener("click", loadEmployees);
    document.getElementById("searchInput").addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            loadEmployees();
        }
    });
    document.getElementById("departmentFilter").addEventListener("change", loadEmployees);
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
                    <td colspan="3" class="empty-cell">No employees found.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = employees.map((employee) => `
            <tr>
                <td>${escapeHtml(employee.name)}</td>
                <td>${escapeHtml(employee.department_name)}</td>
                <td>${escapeHtml(employee.job_title)}</td>
            </tr>
        `).join("");
    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="3" class="empty-cell">Unable to load employees.</td>
            </tr>
        `;
        setMessage("employeesMessage", "error", error.message || "Failed to load employees.");
    }
}

function initializeAddEmployeePage() {
    loadEmployeeFormOptions();
    document.getElementById("addEmployeeForm").addEventListener("submit", handleAddEmployee);
}

async function loadEmployeeFormOptions() {
    clearMessage("addEmployeeMessage");

    try {
        const data = await apiRequest("/api/employee-form-options");
        populateSelect(
            "department_id",
            data.data.departments,
            "department_id",
            "department_name"
        );
        populateSelect(
            "job_id",
            data.data.jobs,
            "job_id",
            "job_title"
        );
        populateSelect(
            "user_id",
            data.data.users,
            "user_id",
            "username"
        );
    } catch (error) {
        setMessage("addEmployeeMessage", "error", error.message || "Failed to load form options.");
    }
}

async function handleAddEmployee(event) {
    event.preventDefault();
    clearMessage("addEmployeeMessage");

    const button = document.getElementById("addEmployeeButton");
    const payload = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        department_id: Number(document.getElementById("department_id").value),
        job_id: Number(document.getElementById("job_id").value),
        user_id: Number(document.getElementById("user_id").value)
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

function requireAuth() {
    const token = getToken();
    const user = getCurrentUser();

    if (!token || !user) {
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
        redirectToLogin("Session expired. Please login again.");
        throw new Error(data.error || "Unauthorized.");
    }

    if (!response.ok) {
        throw new Error(data.error || "Request failed.");
    }

    return data;
}

function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    redirectToLogin();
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

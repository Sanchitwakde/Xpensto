const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/$/, '').replace(/\/api$/, '');

const authHeaders = () => {
    try {
        const stored = JSON.parse(localStorage.getItem('xpensto-user') || '{}');
        return stored.token ? { Authorization: `Bearer ${stored.token}` } : {};
    } catch {
        return {};
    }
};

export async function registerUser(user) {
    const response = await fetch(`${API_URL}/api/users/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
    });
    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || body.error || "Could not register user");
    }
    return response.json();
}
export async function loginUser(credentials) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error("Login is not available yet. The backend needs a JWT login endpoint.");
        }
        throw new Error(body.message || body.error || "Invalid email or password");
    }
    return body;
}

export async function getExenses(userId){
    const response = await fetch(`${API_URL}/api/expenses/user/${userId}`, { headers: authHeaders() });

    if (!response.ok){
        throw new Error("Could not load expenses");
    }
    return response.json();
}
export async function addExpense(expense) {
    const response = await fetch(`${API_URL}/api/expenses`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
        },
        body: JSON.stringify(expense),
    });
    if (!response.ok) {
        throw new Error("Could not add expense");
    }
    return response.json();
}

export const logoutUser = async () => {
    const response = await fetch(`${API_URL}/api/auth/logout`, { method: "POST" });
    if (!response.ok && response.status !== 404) {
        throw new Error("Could not log out");
    }
};

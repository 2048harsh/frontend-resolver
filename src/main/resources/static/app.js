let CONFIG = null;

// Initialize config on page load
async function initializeConfig() {
    try {
        const response = await fetch('/config.json');
        if (!response.ok) {
            throw new Error('Failed to load config: ' + response.status);
        }
        CONFIG = await response.json();
        console.log('✓ Config loaded successfully:', CONFIG);
        return true;
    } catch (error) {
        console.error('✗ Configuration load error:', error);
        alert('Unable to load server configuration. Please ensure frontend-resolver (port 8081) is running.');
        return false;
    }
}

// Global initialization
document.addEventListener('DOMContentLoaded', async () => {
    const configLoaded = await initializeConfig();
    if (!configLoaded) return;

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", handleLogin);
    }
});

// Handle Login Submission
async function handleLogin(e) {
    e.preventDefault();

    if (!CONFIG) {
        alert("Configuration not initialized.");
        return;
    }

    const usernameInput = document.getElementById("username").value;
    const passwordInput = document.getElementById("password").value;

    try {
        const response = await fetch(CONFIG.endpoints.login, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: usernameInput, password: passwordInput }),
        });

        if (response.status === 401 || response.status === 400) {
            alert("Invalid credentials. Please try again.");
            return;
        }

        if (!response.ok) {
            alert("Login failed with status: " + response.status);
            return;
        }

        const data = await response.json();

        if (!data.access_token) {
            alert("Login failed: Response did not include access_token.");
            return;
        }

        // Save token in browser session
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("tokenType", data.token_type || "Bearer");

        console.log("✓ Login successful, JWT saved.");

        // Redirect to homepage
        window.location.href = "home.html";

    } catch (error) {
        console.error("Login request error:", error);
        alert("Network error during login: " + error.message);
    }
}

// Navigation helper
async function navigateTo(pageUrl, endpointName) {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Session expired. Please log in.");
        window.location.href = "index.html";
        return;
    }
    try {
        // 2. Call the Gateway to authorize the request and get required initial data
        // Example endpoint: 'http://localhost:8083/api/v1/accounts/me'
        const targetUrl = CONFIG.endpoints[endpointName];

        const response = await fetch(targetUrl, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (!response.ok) {
            handleApiError(response);
            return;
        }

        // 4. Extract data returned by downstream service (optional)
        const data = await response.json();
        console.log("Pre-navigation data loaded successfully:", data);

        // Store required page data in sessionStorage if the destination page needs it
        sessionStorage.setItem("pageData", JSON.stringify(data));

        // 5. Authorization successful -> Perform Navigation
        window.location.href = pageUrl;

    } catch (error) {
        console.error("Navigation authorization error:", error);
        alert("Authorization check failed or gateway unreachable.");
    }
}

/**
 * Helper method to parse JSON error responses and display formatted alerts.
 */
async function handleApiError(response) {
    let errorData;

    try {
        // Asynchronously parse the error response body sent by GatewayResponseUtils
        errorData = await response.json();
    } catch (e) {
        // Fallback for non-JSON errors (e.g., raw HTML pages from proxy crashes or 502/504s)
        errorData = {
            status: response.status,
            error: response.statusText,
            message: "An unexpected server error occurred."
        };
    }

    // Extract fields from your backend ErrorResponse DTO with safe fallbacks
    const status = errorData.status || response.status;
    const errorTitle = errorData.error || response.statusText;
    const message = errorData.message || "No error details provided.";
    const path = errorData.path;
    const details = errorData.details ? JSON.stringify(errorData.details, null, 2) : null;

    // Construct the notification string
    let alertMessage = `Error ${status} (${errorTitle}):\n${message}`;
    if (details) {
        alertMessage += `\n\nDetails:\n${details}`;
    }

    alert(alertMessage);

    // Return structured error data if caller code needs to inspect it
    return errorData;
}

// Logout helper
function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}
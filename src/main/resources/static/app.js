// Navigate between pages
function navigate(page) {
  window.location.href = page;
}

// Handle login
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const res = await fetch("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: document.getElementById("username").value,
      password: document.getElementById("password").value,
    }),
  });
  const data = await res.json();
  localStorage.setItem("token", data.token);
  window.location.href = "homepage.html";
});

// Load page data from backend
async function loadPageData(endpoint) {
  const token = localStorage.getItem("token");
  const res = await fetch(endpoint, {
    headers: { "Authorization": "Bearer " + token }
  });
  const data = await res.json();
  document.getElementById("content").innerText = JSON.stringify(data, null, 2);
}

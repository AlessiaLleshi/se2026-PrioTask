const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    try {
      const response = await fetch("/taskboard/backend/api/auth/login.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const result = await response.json();

      if (result.success) {

        // redirect sipas role
        if (result.role === "manager") {
          window.location.href = "dashboard.html?role=manager";
        } else {
          window.location.href = "dashboard.html?role=employee";
        }

      } else {
        document.getElementById("message").textContent = result.error;
      }

    } catch (err) {
      console.error(err);
      showToast("Error ne lidhje me serverin", "error");
    }
  });
}
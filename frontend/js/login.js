import { showToast } from "./ui/toast.js";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
      showToast("Email dhe password janë të detyrueshme", "error");
      return;
    }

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
        showToast("Login u krye me sukses", "success");

        setTimeout(() => {
          if (result.role === "manager") {
            window.location.href = "dashboard.html?role=manager";
          } else {
            window.location.href = "dashboard.html?role=employee";
          }
        }, 500);

      } else {
        showToast(result.error || "Email ose password i gabuar", "error");
      }

    } catch (err) {
      console.error(err);
      showToast("Gabim në lidhje me serverin", "error");
    }
  });
}
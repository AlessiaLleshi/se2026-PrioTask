function showToast(message, type = "info") {
  const toastContainer = document.getElementById("toastContainer");

  if (!toastContainer) {
    console.error("toastContainer not found");
    return;
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(30px)";

    setTimeout(() => {
      toast.remove();
    }, 250);
  }, 3000);
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const full_name = document.getElementById("full_name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value;

    if (!full_name || !email || !password || !role) {
      showToast("Të gjitha fushat janë të detyrueshme", "error");
      return;
    }

    try {
      const response = await fetch("/taskboard/backend/api/auth/register.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          full_name,
          email,
          password,
          role
        })
      });

      const result = await response.json();

      if (result.success) {
        showToast("Regjistrimi u krye me sukses", "success");

        setTimeout(() => {
          window.location.href = "login.html";
        }, 700);
      } else {
        showToast(result.error || "Regjistrimi dështoi", "error");
      }

    } catch (err) {
      console.error(err);
      showToast("Gabim në lidhje me serverin", "error");
    }
  });
}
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

      const text = await response.text();
      console.log("Login raw response:", text);

      let result;

      try {
        result = JSON.parse(text);
      } catch (error) {
        showToast("Login.php nuk po kthen JSON të saktë", "error");
        return;
      }

      console.log("Login result:", result);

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
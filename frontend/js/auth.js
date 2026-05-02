const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const full_name = document.getElementById("full_name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value;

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

    const message = document.getElementById("message");

    if (result.success) {
      message.textContent = "Regjistrimi u krye me sukses!";
      message.style.color = "green";

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1000);
    } else {
      message.textContent = result.error;
      message.style.color = "red";
    }
  });
}
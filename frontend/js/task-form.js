const params = new URLSearchParams(window.location.search);
const taskId = params.get("id");

const formTitle = document.getElementById("formTitle");
const taskForm = document.getElementById("taskForm");

const projectSelect = document.getElementById("project_id");
const assignedSelect = document.getElementById("assigned_to");
const reviewerSelect = document.getElementById("reviewer_id");

if (taskId) {
  formTitle.textContent = "Edit Task";
}

loadFormData();

async function loadFormData() {
  await loadProjects();
  await loadUsers();

  if (taskId) {
    await loadTask();
  }
}

async function loadProjects() {
  const response = await fetch("/taskboard/backend/api/projects/get_projects.php");
  const projects = await response.json();

  projectSelect.innerHTML = `<option value="">Select Project</option>`;

  projects.forEach(project => {
    projectSelect.innerHTML += `
      <option value="${project.project_id}">
        ${project.name}
      </option>
    `;
  });
}

async function loadUsers() {
  const response = await fetch("/taskboard/backend/api/users/get_users.php");
  const users = await response.json();

  assignedSelect.innerHTML = `<option value="">No assignee</option>`;
  reviewerSelect.innerHTML = `<option value="">No reviewer</option>`;

  users.forEach(user => {
    assignedSelect.innerHTML += `
      <option value="${user.user_id}">${user.full_name}</option>
    `;

    reviewerSelect.innerHTML += `
      <option value="${user.user_id}">${user.full_name}</option>
    `;
  });
}

async function loadTask() {
  const response = await fetch(`/taskboard/backend/api/tasks/get_task_details.php?id=${taskId}`);
  const task = await response.json();

  projectSelect.value = task.project_id;
  document.getElementById("title").value = task.title;
  document.getElementById("description").value = task.description || "";
  document.getElementById("priority").value = task.priority;
  document.getElementById("status").value = task.status;
  assignedSelect.value = task.assigned_to || "";
  reviewerSelect.value = task.reviewer_id || "";
  document.getElementById("due_date").value = task.due_date || "";
}

taskForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const taskData = {
    task_id: taskId,
    project_id: projectSelect.value,
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    priority: document.getElementById("priority").value,
    status: document.getElementById("status").value,
    assigned_to: assignedSelect.value || null,
    reviewer_id: reviewerSelect.value || null,
    due_date: document.getElementById("due_date").value || null
  };

  const url = taskId
    ? "/taskboard/backend/api/tasks/update_task.php"
    : "/taskboard/backend/api/tasks/create_task.php";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(taskData)
  });

  const result = await response.json();

  if (result.success) {
    showToast(result.message || "Diçka shkoi gabim", "error");
    window.location.href = "dashboard.html";
  } else {
    showToast(result.error || "Diçka shkoi gabim", "error");
  }
});
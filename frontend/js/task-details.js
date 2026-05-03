const params = new URLSearchParams(window.location.search);
const taskId = params.get("id");

const taskDetails = document.getElementById("taskDetails");

loadTaskDetails();

async function loadTaskDetails() {
  const response = await fetch(`/taskboard/backend/api/tasks/get_task_details.php?id=${taskId}`);
  const task = await response.json();

  if (task.error) {
    taskDetails.innerHTML = `<p>${task.error}</p>`;
    return;
  }

  taskDetails.innerHTML = `
    <a href="dashboard.html" class="back-btn">← Back to board</a>
    <a href="task-form.html?id=${task.task_id}" class="create-btn">Edit Task</a>
    <br><br>
    <div class="detail-row">
      <span>Task Title</span>
      <strong>${task.title}</strong>
    </div>

    <div class="detail-row">
      <span>Description</span>
      <strong>${task.description || "Pa përshkrim"}</strong>
    </div>

    <div class="detail-row">
      <span>Priority</span>
      <strong>${task.priority}</strong>
    </div>

    <div class="detail-row">
      <span>Status</span>
      <strong>${task.status}</strong>
    </div>

    <div class="detail-row">
      <span>Assigned To</span>
      <strong>${task.assigned_to_name || "Pa person të caktuar"}</strong>
    </div>

    <div class="detail-row">
      <span>Reviewer</span>
      <strong>${task.reviewer_name || "Pa reviewer"}</strong>
    </div>

    <div class="detail-row">
      <span>Project</span>
      <strong>${task.project_name}</strong>
    </div>

    <div class="detail-row">
      <span>Due Date</span>
      <strong>${task.due_date || "Pa afat"}</strong>
    </div>
  `;
}
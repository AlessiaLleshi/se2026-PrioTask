export async function getBoardTasks() {
  const res = await fetch("/taskboard/backend/api/tasks/get_board_tasks.php");
  return await res.json();
}

export async function updateTaskStatus(taskId, newStatus) {
  const res = await fetch("/taskboard/backend/api/tasks/update_task_status.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      task_id: taskId,
      status: newStatus
    })
  });

  return await res.json();
}

export async function getProjects() {
  const res = await fetch("/taskboard/backend/api/projects/get_projects.php");
  return await res.json();
}

export async function getUsers() {
  const res = await fetch("/taskboard/backend/api/users/get_users.php");
  return await res.json();
}

export async function getTaskDetails(taskId) {
  const res = await fetch(`/taskboard/backend/api/tasks/get_task_details.php?id=${taskId}`);
  return await res.json();
}
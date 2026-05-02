const params = new URLSearchParams(window.location.search);
const role = params.get("role");

const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");

const todoTasks = document.getElementById("todoTasks");
const progressTasks = document.getElementById("progressTasks");
const reviewTasks = document.getElementById("reviewTasks");
const doneTasks = document.getElementById("doneTasks");

const modal = document.getElementById("taskModal");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModal");
const deleteTaskBtn = document.getElementById("deleteTaskBtn");
const modalForm = document.getElementById("modalTaskForm");

let editingTaskId = null;

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const projectFilter = document.getElementById("projectFilter");

let allTasks = [];

const commentsSection = document.getElementById("commentsSection");
const commentsList = document.getElementById("commentsList");
const commentInput = document.getElementById("commentInput");
const addCommentBtn = document.getElementById("addCommentBtn");

const activitySection = document.getElementById("activitySection");
const activityList = document.getElementById("activityList");

if (role === "manager") {
  title.textContent = "Manager Board";
  subtitle.textContent = "Projektet dhe task-et që menaxhon";
} else {
  title.textContent = "Employee Board";
  subtitle.textContent = "Task-et e tua dhe task-et e ekipit";
}

const createBtn = document.getElementById("openModalBtn");

if (role !== "manager") {
  createBtn.style.display = "none";
}

loadBoardTasks();

async function loadBoardTasks() {
  const response = await fetch("/taskboard/backend/tasks/get_board_tasks.php");
  allTasks = await response.json();

  renderTasks(allTasks);
  loadProjectFilter(allTasks);
}

function renderTasks(tasks) {
  todoTasks.innerHTML = "";
  progressTasks.innerHTML = "";
  reviewTasks.innerHTML = "";
  doneTasks.innerHTML = "";

  tasks.forEach(task => {
    const card = createTaskCard(task);

    if (task.status === "todo") {
      todoTasks.innerHTML += card;
    } else if (task.status === "in_progress") {
      progressTasks.innerHTML += card;
    } else if (task.status === "in_review") {
      reviewTasks.innerHTML += card;
    } else if (task.status === "done") {
      doneTasks.innerHTML += card;
    }
  });

  enableDragAndDrop();
}

function createTaskCard(task) {
  return `
    <div 
      class="task-card" 
      draggable="true"
      data-task-id="${task.task_id}"
    >
      <h3>${task.title}</h3>
      <p>${task.description || "Pa përshkrim"}</p>
      <span class="badge ${task.priority}">${task.priority}</span>
    </div>
  `;
}

function openTask(taskId) {
  window.location.href = `task-details.html?id=${taskId}`;
}

document.getElementById("logoutBtn").addEventListener("click", async function () {
  await fetch("/taskboard/backend/auth/logout.php");
  window.location.href = "login.html";
});

let isDragging = false;

function enableDragAndDrop() {
  const cards = document.querySelectorAll(".task-card");
  const lists = document.querySelectorAll(".task-list");

  cards.forEach(card => {
    card.addEventListener("click", function () {
      if (isDragging) return;

      const taskId = card.dataset.taskId;
      openEditModal(taskId);
    });

    card.addEventListener("dragstart", function (e) {
      isDragging = true;
    
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", card.dataset.taskId);
    
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", function () {
      card.classList.remove("dragging");

      setTimeout(() => {
        isDragging = false;
      }, 100);
    });
  });

  lists.forEach(list => {
    list.addEventListener("dragover", function (e) {
      e.preventDefault();
      list.classList.add("drag-over");
    });

    list.addEventListener("dragleave", function () {
      list.classList.remove("drag-over");
    });

    list.addEventListener("drop", async function (e) {
      e.preventDefault();

      const taskId = e.dataTransfer.getData("text/plain");
      const newStatus = list.dataset.status;

      if (!taskId || !newStatus) {
        alert("Task ID ose status mungon");
        return;
      }

      const draggingCard = document.querySelector(".task-card.dragging");

      if (draggingCard) {
        list.appendChild(draggingCard);
      }

      await updateTaskStatus(taskId, newStatus);

      lists.forEach(l => l.classList.remove("drag-over"));

      loadBoardTasks();
    });
  });
}

async function updateTaskStatus(taskId, newStatus) {
  const response = await fetch("/taskboard/backend/tasks/update_task_status.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      task_id: taskId,
      status: newStatus
    })
  });

  const result = await response.json();

  if (!result.success) {
    alert(result.error || "Statusi nuk u përditësua");
  }
}


openModalBtn.addEventListener("click", async () => {
  editingTaskId = null;

  document.getElementById("modalTitle").textContent = "Create Task";
  modalForm.reset();

  document.getElementById("m_project_id").disabled = false;

  deleteTaskBtn.style.display = "none"; 
  modal.classList.remove("hidden");

  commentsSection.classList.add("hidden");
  commentInput.value = "";

  activitySection.classList.add("hidden");

  await loadModalData();
});

closeModalBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
});

async function loadModalData() {
  await loadProjectsModal();
  await loadUsersModal();
}

async function loadProjectsModal() {
  const res = await fetch("/taskboard/backend/projects/get_projects.php");
  const data = await res.json();

  const select = document.getElementById("m_project_id");

  select.innerHTML = `<option value="">Select Project</option>`;

  data.forEach(p => {
    select.innerHTML += `
      <option value="${p.project_id}">${p.name}</option>
    `;
  });
}

async function loadUsersModal() {
  const res = await fetch("/taskboard/backend/users/get_users.php");
  const data = await res.json();

  const assigned = document.getElementById("m_assigned_to");
  const reviewer = document.getElementById("m_reviewer_id");

  assigned.innerHTML = `<option value="">No assignee</option>`;
  reviewer.innerHTML = `<option value="">No reviewer</option>`;

  data.forEach(u => {
    assigned.innerHTML += `<option value="${u.user_id}">${u.full_name}</option>`;
    reviewer.innerHTML += `<option value="${u.user_id}">${u.full_name}</option>`;
  });
}

modalForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const projectSelect = document.getElementById("m_project_id");

  const data = {
    task_id: editingTaskId,
    project_id: projectSelect.value,
    title: document.getElementById("m_title").value,
    description: document.getElementById("m_description").value,
    priority: document.getElementById("m_priority").value,
    status: document.getElementById("m_status").value,
    assigned_to: document.getElementById("m_assigned_to").value || null,
    reviewer_id: document.getElementById("m_reviewer_id").value || null,
    due_date: document.getElementById("m_due_date").value || null
  };

  const url = editingTaskId
    ? "/taskboard/backend/tasks/update_task.php"
    : "/taskboard/backend/tasks/create_task.php";

  if (!data.project_id) {
    alert("Projekti mungon");
    return;
  }
  const res = await fetch(url, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(data)
  });

  const result = await res.json();

  if (result.success) {
    modal.classList.add("hidden");
    loadBoardTasks();
  } else {
    alert(result.error);
  }
});


async function openEditModal(taskId) {
  editingTaskId = taskId;

  deleteTaskBtn.style.display = "inline-block";
  document.getElementById("modalTitle").textContent = "Edit Task";
  modal.classList.remove("hidden");
  commentsSection.classList.remove("hidden");
  await loadComments(taskId);
  activitySection.classList.remove("hidden");
  await loadActivity(taskId);

  await loadUsersModal();

  const res = await fetch(`/taskboard/backend/tasks/get_task_details.php?id=${taskId}`);
  const task = await res.json();

  const projectSelect = document.getElementById("m_project_id");

  projectSelect.innerHTML = `
    <option value="${task.project_id}">
      ${task.project_name}
    </option>
  `;

  projectSelect.value = task.project_id;

  if (role === "employee") {
    projectSelect.disabled = true;
  } else {
    projectSelect.disabled = false;
    await loadProjectsModal();
    projectSelect.value = task.project_id;
  }

  document.getElementById("m_title").value = task.title;
  document.getElementById("m_description").value = task.description || "";
  document.getElementById("m_priority").value = task.priority;
  document.getElementById("m_status").value = task.status;
  document.getElementById("m_assigned_to").value = task.assigned_to || "";
  document.getElementById("m_reviewer_id").value = task.reviewer_id || "";
  document.getElementById("m_due_date").value = task.due_date || "";
}


function applyFilters() {
  const searchValue = searchInput.value.toLowerCase();
  const priorityValue = priorityFilter.value;
  const projectValue = projectFilter.value;

  const filtered = allTasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchValue) ||
      (task.description || "").toLowerCase().includes(searchValue);

    const matchesPriority =
      priorityValue === "" || task.priority === priorityValue;

    const matchesProject =
      projectValue === "" || String(task.project_id) === projectValue;

    return matchesSearch && matchesPriority && matchesProject;
  });

  renderTasks(filtered);
}

function loadProjectFilter(tasks) {
  const uniqueProjects = [];

  tasks.forEach(task => {
    if (!uniqueProjects.some(p => p.project_id === task.project_id)) {
      uniqueProjects.push({
        project_id: task.project_id,
        project_name: task.project_name || `Project ${task.project_id}`
      });
    }
  });

  projectFilter.innerHTML = `<option value="">All projects</option>`;

  uniqueProjects.forEach(project => {
    projectFilter.innerHTML += `
      <option value="${project.project_id}">
        ${project.project_name}
      </option>
    `;
  });
}

searchInput.addEventListener("input", applyFilters);
priorityFilter.addEventListener("change", applyFilters);
projectFilter.addEventListener("change", applyFilters);

deleteTaskBtn.addEventListener("click", async function () {
  if (!editingTaskId) return;

  const confirmDelete = confirm("A je i/e sigurt që do ta fshish këtë task?");

  if (!confirmDelete) return;

  const res = await fetch("/taskboard/backend/tasks/delete_task.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      task_id: editingTaskId
    })
  });

  const result = await res.json();

  if (result.success) {
    modal.classList.add("hidden");
    loadBoardTasks();
  } else {
    alert(result.error);
  }
});

async function loadComments(taskId) {
  const res = await fetch(`/taskboard/backend/comments/get_comments.php?task_id=${taskId}`);
  const comments = await res.json();

  commentsList.innerHTML = "";

  if (comments.length === 0) {
    commentsList.innerHTML = `<p style="color:#94a3b8;">No comments yet.</p>`;
    return;
  }

  comments.forEach(c => {
    commentsList.innerHTML += `
      <div class="comment-card">
        <strong>${c.full_name}</strong>
        <p>${c.comment}</p>
        <small>${c.created_at}</small>
      </div>
    `;
  });
}

addCommentBtn.addEventListener("click", async function () {
  if (!editingTaskId) return;

  const comment = commentInput.value.trim();

  if (!comment) {
    alert("Comment cannot be empty");
    return;
  }

  const res = await fetch("/taskboard/backend/comments/add_comment.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      task_id: editingTaskId,
      comment: comment
    })
  });

  const result = await res.json();

  if (result.success) {
    commentInput.value = "";
    loadComments(editingTaskId);
  } else {
    alert(result.error);
  }
});


async function loadActivity(taskId) {
  const res = await fetch(`/taskboard/backend/activity/get_activity.php?task_id=${taskId}`);
  const activities = await res.json();

  activityList.innerHTML = "";

  if (activities.length === 0) {
    activityList.innerHTML = `<p style="color:#94a3b8;">No activity yet.</p>`;
    return;
  }

  activities.forEach(a => {
    activityList.innerHTML += `
      <div class="activity-card">
        <strong>${a.full_name}</strong>
        <p>${a.action}</p>
        <small>${a.details || ""}</small>
        <small>${a.created_at}</small>
      </div>
    `;
  });
}
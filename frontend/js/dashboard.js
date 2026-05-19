import { getBoardTasks, updateTaskStatus } from "./taskApi.js";

import { renderTasks, loadProjectFilter } from "./taskUI.js";

const params = new URLSearchParams(window.location.search);
const role = params.get("role");

const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");

const modal = document.getElementById("taskModal");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModal");
const deleteTaskBtn = document.getElementById("deleteTaskBtn");
const modalForm = document.getElementById("modalTaskForm");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const projectFilter = document.getElementById("projectFilter");
const assignedFilter = document.getElementById("assignedFilter");

const commentsSection = document.getElementById("commentsSection");
const commentsList = document.getElementById("commentsList");
const commentInput = document.getElementById("commentInput");
const addCommentBtn = document.getElementById("addCommentBtn");

const activitySection = document.getElementById("activitySection");
const activityList = document.getElementById("activityList");

const filesSection = document.getElementById("filesSection");
const fileList = document.getElementById("fileList");
const fileInput = document.getElementById("fileInput");
const uploadFileBtn = document.getElementById("uploadFileBtn");

const chooseFileBtn = document.getElementById("chooseFileBtn");
const fileName = document.getElementById("fileName");

const openProjectModalBtn = document.getElementById("openProjectModalBtn");
const projectModal = document.getElementById("projectModal");
const closeProjectModal = document.getElementById("closeProjectModal");
const projectForm = document.getElementById("projectForm");

const labelsContainer = document.getElementById("labelsContainer");
let selectedLabelIds = [];

let allTasks = [];
let editingTaskId = null;
let isDragging = false;

setupRoleUI();
loadBoardTasks();

function setupRoleUI() {
  if (role === "manager") {
    title.textContent = "Manager Board";
    subtitle.textContent = "Projektet dhe task-et që menaxhon";
  } else {
    title.textContent = "Employee Board";
    subtitle.textContent = "Task-et e tua dhe task-et e ekipit";
  }

  const managerOnlyElements = document.querySelectorAll(".manager-only");

  if (role === "manager") {
    managerOnlyElements.forEach((el) => {
      el.style.display = "inline-block";
    });
  } else {
    managerOnlyElements.forEach((el) => {
      el.style.display = "none";
    });
  }
}

async function loadBoardTasks() {
  allTasks = await getBoardTasks();

  renderTasks(allTasks);
  loadProjectFilter(allTasks);
  loadAssignedFilter();
  enableDragAndDrop();
}

function applyFilters() {
  const searchValue = searchInput.value.toLowerCase();
  const priorityValue = priorityFilter.value;
  const projectValue = projectFilter.value;
  const assignedValue = assignedFilter.value;

  const filtered = allTasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchValue) ||
      (task.description || "").toLowerCase().includes(searchValue);

    const matchesPriority =
      priorityValue === "" || task.priority === priorityValue;

    const matchesProject =
      projectValue === "" || String(task.project_id) === projectValue;

    const matchesAssigned =
      assignedValue === "" || String(task.assigned_to) === assignedValue;

    return (
      matchesSearch && matchesPriority && matchesProject && matchesAssigned
    );
  });

  renderTasks(filtered);
  enableDragAndDrop();
}

async function loadAssignedFilter() {
  const res = await fetch("/taskboard/backend/api/users/get_users.php");
  const users = await res.json();

  assignedFilter.innerHTML = `<option value="">All assignees</option>`;

  users.forEach((user) => {
    if (user.role === "employee") {
      assignedFilter.innerHTML += `
        <option value="${user.user_id}">${user.full_name}</option>
      `;
    }
  });
}

function enableDragAndDrop() {
  const cards = document.querySelectorAll(".task-card");
  const lists = document.querySelectorAll(".task-list");

  cards.forEach((card) => {
    if (card.dataset.bound === "true") return;
    card.dataset.bound = "true";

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

  lists.forEach((list) => {
    if (list.dataset.bound === "true") return;
    list.dataset.bound = "true";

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
        showToast("Task ID ose status mungon", "error");
        return;
      }

      const draggingCard = document.querySelector(".task-card.dragging");

      if (draggingCard) {
        list.appendChild(draggingCard);
      }

      const result = await updateTaskStatus(taskId, newStatus);

      if (!result.success) {
        showToast("Statusi nuk u perditesua", "error");
      }

      lists.forEach((l) => l.classList.remove("drag-over"));

      loadBoardTasks();
    });
  });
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

  filesSection.classList.add("hidden");
  fileInput.value = "";
  fileName.textContent = "No file selected";

  selectedLabelIds = [];
  await loadModalData();
});

closeModalBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
});

async function loadModalData() {
  await loadProjectsModal();
  await loadUsersModal();
  await loadLabelsModal();
}

async function loadProjectsModal() {
  const res = await fetch("/taskboard/backend/api/projects/get_projects.php");
  const data = await res.json();

  const select = document.getElementById("m_project_id");

  select.innerHTML = `<option value="">Select Project</option>`;

  data.forEach((p) => {
    select.innerHTML += `
      <option value="${p.project_id}">${p.name}</option>
    `;
  });
}

async function loadUsersModal() {
  const res = await fetch("/taskboard/backend/api/users/get_users.php");
  const data = await res.json();

  const assigned = document.getElementById("m_assigned_to");
  const reviewer = document.getElementById("m_reviewer_id");

  assigned.innerHTML = `<option value="">No assignee</option>`;
  reviewer.innerHTML = `<option value="">No reviewer</option>`;

  data.forEach((u) => {
    assigned.innerHTML += `<option value="${u.user_id}">${u.full_name}</option>`;
    reviewer.innerHTML += `<option value="${u.user_id}">${u.full_name}</option>`;
  });
}

modalForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const saveBtn = document.getElementById("saveTaskBtn");  
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving...";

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
    due_date: document.getElementById("m_due_date").value || null,
    label_ids: selectedLabelIds
  };

  if (!data.project_id) {
    showToast("Projekti mungon", "error");
    saveBtn.disabled = false;
    saveBtn.textContent = "Save";
    return;
  }

  const url = editingTaskId
    ? "/taskboard/backend/api/tasks/update_task.php"
    : "/taskboard/backend/api/tasks/create_task.php";

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (result.success) {
      showToast(result.message || "Task u ruajt me sukses", "success");
      modal.classList.add("hidden");
      loadBoardTasks();

      sendPendingEmailsInBackground();
    } else {
      showToast(result.error || "Veprimi dështoi", "error");
    }
  } catch (error) {
    showToast("Gabim gjatë lidhjes me serverin", "error");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save";
  }
});

async function openEditModal(taskId) {
  if (!taskId) {
    showToast("Task ID mungon", "error");
    return;
  }

  editingTaskId = taskId;

  modalForm.reset();

  document.getElementById("modalTitle").textContent = "Edit Task";
  deleteTaskBtn.style.display = "inline-block";

  commentsSection.classList.remove("hidden");
  activitySection.classList.remove("hidden");
  filesSection.classList.remove("hidden");

  fileInput.value = "";
  fileName.textContent = "No file selected";

  try {
    await loadUsersModal();

    const res = await fetch(
      `/taskboard/backend/api/tasks/get_task_details.php?id=${taskId}`
    );

    const result = await res.json();
    const task = result.task || result;

    if (!task || !task.task_id) {
      console.log("Task response:", result);
      showToast("Task nuk u gjet", "error");
      return;
    }

    selectedLabelIds = task.label_ids ? task.label_ids.split(",") : [];
    await loadLabelsModal();

    const projectSelect = document.getElementById("m_project_id");

    if (role === "employee") {
      projectSelect.innerHTML = `
        <option value="${task.project_id}">
          ${task.project_name}
        </option>
      `;

      projectSelect.disabled = true;
    } else {
      projectSelect.disabled = false;
      await loadProjectsModal();
    }

    projectSelect.value = task.project_id;

    document.getElementById("m_title").value = task.title || "";
    document.getElementById("m_description").value = task.description || "";
    document.getElementById("m_priority").value = task.priority || "low";
    document.getElementById("m_status").value = task.status || "todo";
    document.getElementById("m_assigned_to").value = task.assigned_to || "";
    document.getElementById("m_reviewer_id").value = task.reviewer_id || "";
    document.getElementById("m_due_date").value = task.due_date || "";

    await loadComments(taskId);
    await loadActivity(taskId);
    await loadFiles(taskId);

    modal.classList.remove("hidden");
  } catch (error) {
    console.error(error);
    showToast("Gabim gjatë hapjes së task-ut", "error");
  }
}

let confirmDelete = false;

deleteTaskBtn.addEventListener("click", async () => {
  if (!editingTaskId) return;

  if (!confirmDelete) {
    confirmDelete = true;

    showToast("Kliko përsëri për të konfirmuar fshirjen", "info");

    setTimeout(() => {
      confirmDelete = false;
    }, 3000); // reset pas 3 sekondash

    return;
  }

  try {
    const res = await fetch("/taskboard/backend/api/tasks/delete_task.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ task_id: editingTaskId }),
    });

    const result = await res.json();

    if (result.success) {
      showToast("Task u fshi me sukses", "success");
      modal.classList.add("hidden");
      loadBoardTasks();
    } else {
      showToast(result.error || "Task nuk u fshi", "error");
    }
  } catch (e) {
    showToast("Gabim gjatë fshirjes", "error");
  } finally {
    confirmDelete = false;
  }
});

async function loadComments(taskId) {
  const res = await fetch(
    `/taskboard/backend/api/comments/get_comments.php?task_id=${taskId}`
  );

  const comments = await res.json();

  commentsList.innerHTML = "";

  if (comments.length === 0) {
    commentsList.innerHTML = `
      <div class="comments-empty">
        No comments yet. Be the first to add one.
      </div>
    `;
    return;
  }

  comments.forEach((c) => {
    const initial = c.full_name
      ? c.full_name.charAt(0).toUpperCase()
      : "U";

    commentsList.innerHTML += `
      <div class="comment-card">
        <div class="comment-avatar">
          ${initial}
        </div>

        <div class="comment-content">
          <div class="comment-header">
            <strong>${c.full_name}</strong>
            <small>${c.created_at}</small>
          </div>

          <p>${c.comment}</p>
        </div>
      </div>
    `;
  });
}

addCommentBtn.addEventListener("click", async function () {
  if (!editingTaskId) return;

  const comment = commentInput.value.trim();

  if (!comment) {
    showToast("Komenti nuk mund te jete bosh.", "error");
    return;
  }

  const res = await fetch("/taskboard/backend/api/comments/add_comment.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      task_id: editingTaskId,
      comment: comment,
    }),
  });

  const result = await res.json();

  if (result.success) {
    commentInput.value = "";
    loadComments(editingTaskId);
  } else {
    showToast(result.error || "Diçka shkoi gabim", "error");
  }
});

async function loadActivity(taskId) {
  const res = await fetch(
    `/taskboard/backend/api/activity/get_activity.php?task_id=${taskId}`
  );
  const activities = await res.json();

  activityList.innerHTML = "";

  if (activities.length === 0) {
    activityList.innerHTML = `<p style="color:#94a3b8;">No activity yet.</p>`;
    return;
  }

  activities.forEach((a) => {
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

async function loadFiles(taskId) {
  const res = await fetch(
    `/taskboard/backend/api/files/get_files.php?task_id=${taskId}`
  );
  const files = await res.json();

  fileList.innerHTML = "";

  if (files.length === 0) {
    fileList.innerHTML = `<p style="color:#94a3b8;">No files</p>`;
    return;
  }

  files.forEach((f) => {
    fileList.innerHTML += `
      <div class="file-item">
        <a href="/taskboard/backend/api/${f.file_path}" target="_blank">
          ${f.file_name}
        </a>
      </div>
    `;
  });
}

uploadFileBtn.addEventListener("click", async () => {
  console.log("Upload clicked");
  console.log("editingTaskId:", editingTaskId);
  console.log("selected file:", fileInput.files[0]);

  if (!editingTaskId) {
    showToast("Task ID mungon. Hape task-un në editim para upload-it.", "error");
    return;
  }

  const file = fileInput.files[0];

  if (!file) {
    showToast("Zgjidh një file për ta ngarkuar", "error");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("task_id", editingTaskId);

  try {
    const res = await fetch("/taskboard/backend/api/files/upload_file.php", {
      method: "POST",
      body: formData,
    });

    const text = await res.text();
    console.log("Upload raw response:", text);

    let result;

    try {
      result = JSON.parse(text);
    } catch (jsonError) {
      console.error("Response is not valid JSON:", text);
      showToast("PHP nuk po kthen JSON të saktë. Kontrollo upload_file.php", "error");
      return;
    }

    if (result.success) {
      fileInput.value = "";
      fileName.textContent = "No file selected";

      await loadFiles(editingTaskId);

      showToast("File u ngarkua me sukses", "success");
    } else {
      showToast(result.error || "File nuk u ngarkua", "error");
    }

  } catch (error) {
    console.error("Upload error:", error);
    showToast("Gabim gjatë ngarkimit të file-it", "error");
  }
});

searchInput.addEventListener("input", applyFilters);
priorityFilter.addEventListener("change", applyFilters);
projectFilter.addEventListener("change", applyFilters);
assignedFilter.addEventListener("change", applyFilters);

document
  .getElementById("logoutBtn")
  .addEventListener("click", async function () {
    await fetch("/taskboard/backend/api/auth/logout.php");
    window.location.href = "login.html";
  });

chooseFileBtn.addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", () => {
  if (fileInput.files.length > 0) {
    fileName.textContent = fileInput.files[0].name;
  } else {
    fileName.textContent = "No file selected";
  }
});

openProjectModalBtn.addEventListener("click", () => {
  projectForm.reset();
  projectModal.classList.remove("hidden");
});

closeProjectModal.addEventListener("click", () => {
  projectModal.classList.add("hidden");
});

projectForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const data = {
    name: document.getElementById("project_name").value.trim(),
    description: document.getElementById("project_description").value.trim(),
    start_date: document.getElementById("project_start_date").value || null,
    end_date: document.getElementById("project_end_date").value || null,
    status: document.getElementById("project_status").value,
  };

  if (!data.name) {
    showToast("Emri i projektit është i detyrueshëm", "error");
    return;
  }

  const res = await fetch(
    "/taskboard/backend/api/projects/create_project.php",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result = await res.json();

  if (result.success) {
    showToast("Projekti u krijua me sukses", "success");
    projectModal.classList.add("hidden");
    loadProjectsModal();
    loadBoardTasks();
  } else {
    showToast(result.error || "Projekti nuk u krijua", "error");
  }
});

const sidebarLinks = document.querySelectorAll(".sidebar-link");
const pageSections = document.querySelectorAll(".page-section");

sidebarLinks.forEach((link) => {
  link.addEventListener("click", function () {
    const page = link.dataset.page;

    sidebarLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");

    pageSections.forEach((section) => {
      section.classList.remove("active-page");
    });

    document.getElementById(`${page}Page`).classList.add("active-page");

    if (page === "projects") {
      loadProjectsPage();
    }

    if (page === "tasks") {
      loadTasksPage();
    }

    if (page === "reports") {
      loadReportsPage();
    }
  });
});

async function loadProjectsPage() {
  const res = await fetch("/taskboard/backend/api/projects/get_projects.php");
  const projects = await res.json();

  const projectsList = document.getElementById("projectsList");
  projectsList.innerHTML = "";

  if (projects.length === 0) {
    projectsList.innerHTML = `
      <div class="empty-state">
        <h3>No projects found</h3>
        <p>Create a project to start organizing your tasks.</p>
      </div>
    `;
    return;
  }

  projects.forEach((project) => {
    const progress = Number(project.progress || 0);

    projectsList.innerHTML += `
      <div class="project-card">
        <div class="project-card-header">
          <div>
            <h3>${project.name}</h3>
            <p>${project.description || "No description"}</p>
          </div>

          <span class="project-status ${project.status}">
            ${project.status}
          </span>
        </div>

        <div class="project-meta">
          <span>Start: ${project.start_date || "Not set"}</span>
          <span>End: ${project.end_date || "Not set"}</span>
        </div>

        <div class="progress-info">
          <span>${project.done_tasks || 0}/${project.total_tasks || 0} tasks done</span>
          <strong>${progress}%</strong>
        </div>

        <div class="progress-bar">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
      </div>
    `;
  });
}

function loadTasksPage() {
  const tasksList = document.getElementById("tasksList");
  tasksList.innerHTML = "";

  if (allTasks.length === 0) {
    tasksList.innerHTML = `
      <div class="empty-state">
        <h3>No tasks found</h3>
        <p>No tasks are available for this board.</p>
      </div>
    `;
    return;
  }

  tasksList.innerHTML = `
    <div class="tasks-table">
      <div class="tasks-table-header">
        <span>Task</span>
        <span>Project</span>
        <span>Status</span>
        <span>Priority</span>
        <span>Assigned</span>
        <span>Due Date</span>
      </div>

      <div id="tasksTableBody"></div>
    </div>
  `;

  const body = document.getElementById("tasksTableBody");

  allTasks.forEach((task) => {
    body.innerHTML += `
      <div class="tasks-table-row" onclick="openEditModal(${task.task_id})">
        <span class="task-title-cell">${task.title}</span>
        <span>${task.project_name || "No project"}</span>
        <span class="status-pill ${task.status}">${formatStatus(task.status)}</span>
        <span class="priority-pill ${task.priority}">${task.priority}</span>
        <span>${task.assigned_name || "Unassigned"}</span>
        <span>${task.due_date || "No due date"}</span>
      </div>
    `;
  });
}

function formatStatus(status) {
  if (status === "todo") return "To Do";
  if (status === "in_progress") return "In Progress";
  if (status === "in_review") return "In Review";
  if (status === "done") return "Done";
  return status;
}

function loadReportsPage() {
  const todo = allTasks.filter(t => t.status === "todo").length;
  const progress = allTasks.filter(t => t.status === "in_progress").length;
  const review = allTasks.filter(t => t.status === "in_review").length;
  const done = allTasks.filter(t => t.status === "done").length;

  const total = allTasks.length || 0;
  const completedPercent = total > 0 ? Math.round((done / total) * 100) : 0;

  document.getElementById("todoCount").textContent = todo;
  document.getElementById("progressCount").textContent = progress;
  document.getElementById("reviewCount").textContent = review;
  document.getElementById("doneCount").textContent = done;

  updateReportBar("todoBar", "todoPercent", todo, total);
  updateReportBar("progressBar", "progressPercent", progress, total);
  updateReportBar("reviewBar", "reviewPercent", review, total);
  updateReportBar("doneBar", "donePercent", done, total);

  const overall = document.getElementById("overallProgress");
  if (overall) {
    overall.textContent = `${completedPercent}% completed`;
  }

  const overallBar = document.getElementById("overallProgressBar");
  if (overallBar) {
    overallBar.style.width = `${completedPercent}%`;
  }
}

function updateReportBar(barId, percentId, value, total) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;

  document.getElementById(barId).style.width = `${percent}%`;
  document.getElementById(percentId).textContent = `${percent}%`;
}

async function loadLabelsModal() {
  const res = await fetch("/taskboard/backend/api/labels/get_labels.php");
  const labels = await res.json();

  labelsContainer.innerHTML = "";

  labels.forEach((label) => {
    const isSelected = selectedLabelIds.includes(String(label.label_id));

    labelsContainer.innerHTML += `
      <span 
        class="label-option ${isSelected ? "selected" : ""}"
        data-label-id="${label.label_id}"
        style="background:${label.color || "#334155"}"
      >
        ${label.name}
      </span>
    `;
  });

  document.querySelectorAll(".label-option").forEach((labelEl) => {
    labelEl.addEventListener("click", () => {
      const labelId = labelEl.dataset.labelId;

      if (selectedLabelIds.includes(labelId)) {
        selectedLabelIds = selectedLabelIds.filter((id) => id !== labelId);
        labelEl.classList.remove("selected");
      } else {
        selectedLabelIds.push(labelId);
        labelEl.classList.add("selected");
      }
    });
  });
}

async function sendPendingEmailsInBackground() {
  try {
    await fetch("/taskboard/backend/api/notifications/send_pending_emails.php");
  } catch (error) {
    console.log("Email sender error", error);
  }
}

setInterval(() => {
  sendPendingEmailsInBackground();
}, 60000);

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
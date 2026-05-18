export function createTaskCard(task) {
  let labelsHtml = "";

  if (task.label_names && task.label_colors) {
    const names = task.label_names.split(",");
    const colors = task.label_colors.split(",");

    labelsHtml = `<div class="label-list">`;

    names.forEach((name, index) => {
      labelsHtml += `
      <span 
        class="label-badge" 
        style="background:${colors[index] || "#334155"}"
      >
        ${name}
      </span>
    `;
    });

    labelsHtml += `</div>`;
  }
  return `
    <div 
      class="task-card" 
      draggable="true"
      data-task-id="${task.task_id}"
    >
      <h3>${task.title}</h3>
      <p>${task.description || "Pa përshkrim"}</p>
      <span class="badge ${task.priority}">${task.priority}</span>
      ${labelsHtml}  
    </div>
  `;
}

export function renderTasks(tasks) {
  const todoTasks = document.getElementById("todoTasks");
  const progressTasks = document.getElementById("progressTasks");
  const reviewTasks = document.getElementById("reviewTasks");
  const doneTasks = document.getElementById("doneTasks");

  todoTasks.innerHTML = "";
  progressTasks.innerHTML = "";
  reviewTasks.innerHTML = "";
  doneTasks.innerHTML = "";

  tasks.forEach((task) => {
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
}

export function loadProjectFilter(tasks) {
  const projectFilter = document.getElementById("projectFilter");
  const uniqueProjects = [];

  tasks.forEach((task) => {
    if (!uniqueProjects.some((p) => p.project_id === task.project_id)) {
      uniqueProjects.push({
        project_id: task.project_id,
        project_name: task.project_name || `Project ${task.project_id}`,
      });
    }
  });

  projectFilter.innerHTML = `<option value="">All projects</option>`;

  uniqueProjects.forEach((project) => {
    projectFilter.innerHTML += `
      <option value="${project.project_id}">
        ${project.project_name}
      </option>
    `;
  });
}

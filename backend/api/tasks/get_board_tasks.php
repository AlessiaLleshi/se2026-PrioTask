<?php
include "../../middleware/auth_check.php";

$user_id = $_SESSION['user_id'];
$role = $_SESSION['role'];

if ($role === 'manager') {
    $sql = "
    SELECT 
        tasks.*,
        projects.name AS project_name,
        u.full_name AS assigned_name,
        GROUP_CONCAT(labels.name) AS label_names,
        GROUP_CONCAT(labels.color) AS label_colors
    FROM tasks
    INNER JOIN projects ON tasks.project_id = projects.project_id
    LEFT JOIN users u ON tasks.assigned_to = u.user_id
    LEFT JOIN task_labels ON tasks.task_id = task_labels.task_id
    LEFT JOIN labels ON task_labels.label_id = labels.label_id
    WHERE projects.created_by = ?
    GROUP BY tasks.task_id
    ORDER BY tasks.created_at DESC
    ";
} else {
    $sql = "
    SELECT 
        tasks.*,
        projects.name AS project_name,
        u.full_name AS assigned_name,
        GROUP_CONCAT(labels.name) AS label_names,
        GROUP_CONCAT(labels.color) AS label_colors
    FROM tasks
    INNER JOIN projects ON tasks.project_id = projects.project_id
    LEFT JOIN users u ON tasks.assigned_to = u.user_id
    LEFT JOIN task_labels ON tasks.task_id = task_labels.task_id
    LEFT JOIN labels ON task_labels.label_id = labels.label_id
    GROUP BY tasks.task_id
    ORDER BY tasks.created_at DESC
    ";
}

$stmt = $conn->prepare($sql);

if ($role === 'manager') {
    $stmt->bind_param("i", $user_id);
}

$stmt->execute();
$result = $stmt->get_result();

$tasks = [];

while ($row = $result->fetch_assoc()) {
    $tasks[] = $row;
}

echo json_encode($tasks);
?>
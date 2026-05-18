<?php
include "../../middleware/auth_check.php";

$task_id = $_GET['id'];

$sql = "
    SELECT 
        tasks.*,
        projects.name AS project_name,
        assigned.full_name AS assigned_to_name,
        reviewer.full_name AS reviewer_name,
        GROUP_CONCAT(labels.label_id) AS label_ids,
        GROUP_CONCAT(labels.name) AS label_names,
        GROUP_CONCAT(labels.color) AS label_colors
    FROM tasks
    INNER JOIN projects 
        ON tasks.project_id = projects.project_id
    LEFT JOIN users AS assigned 
        ON tasks.assigned_to = assigned.user_id
    LEFT JOIN users AS reviewer 
        ON tasks.reviewer_id = reviewer.user_id
    LEFT JOIN task_labels 
        ON tasks.task_id = task_labels.task_id
    LEFT JOIN labels 
        ON task_labels.label_id = labels.label_id
    WHERE tasks.task_id = ?
    GROUP BY tasks.task_id
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $task_id);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 1) {
    echo json_encode($result->fetch_assoc());
} else {
    echo json_encode(["error" => "Task nuk u gjet"]);
}

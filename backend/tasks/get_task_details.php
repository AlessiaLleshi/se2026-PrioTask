<?php
session_start();
include "../config/db.php";

$task_id = $_GET['id'];

$sql = "
    SELECT 
        tasks.*,
        projects.name AS project_name,
        assigned.full_name AS assigned_to_name,
        reviewer.full_name AS reviewer_name
    FROM tasks
    INNER JOIN projects 
        ON tasks.project_id = projects.project_id
    LEFT JOIN users AS assigned 
        ON tasks.assigned_to = assigned.user_id
    LEFT JOIN users AS reviewer 
        ON tasks.reviewer_id = reviewer.user_id
    WHERE tasks.task_id = ?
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
?>
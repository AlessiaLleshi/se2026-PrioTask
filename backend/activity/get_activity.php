<?php
session_start();
include "../config/db.php";

$task_id = $_GET['task_id'];

$sql = "
    SELECT 
        task_activity.*,
        users.full_name
    FROM task_activity
    INNER JOIN users 
        ON task_activity.user_id = users.user_id
    WHERE task_activity.task_id = ?
    ORDER BY task_activity.created_at DESC
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $task_id);
$stmt->execute();

$result = $stmt->get_result();

$activity = [];

while ($row = $result->fetch_assoc()) {
    $activity[] = $row;
}

echo json_encode($activity);
?>
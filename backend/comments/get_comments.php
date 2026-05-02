<?php
session_start();
include "../config/db.php";

$task_id = $_GET['task_id'];

$sql = "
    SELECT 
        task_comments.*,
        users.full_name
    FROM task_comments
    INNER JOIN users 
        ON task_comments.user_id = users.user_id
    WHERE task_comments.task_id = ?
    ORDER BY task_comments.created_at DESC
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $task_id);
$stmt->execute();

$result = $stmt->get_result();

$comments = [];

while ($row = $result->fetch_assoc()) {
    $comments[] = $row;
}

echo json_encode($comments);
?>
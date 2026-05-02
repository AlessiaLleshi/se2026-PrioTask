<?php
include "../../middleware/auth_check.php";

$task_id = $_GET['task_id'];

$stmt = $conn->prepare("SELECT * FROM task_files WHERE task_id = ?");
$stmt->bind_param("i", $task_id);
$stmt->execute();

$result = $stmt->get_result();

$files = [];

while ($row = $result->fetch_assoc()) {
    $files[] = $row;
}

echo json_encode($files);
?>
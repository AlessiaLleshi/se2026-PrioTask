<?php
session_start();
include "../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$task_id = $data['task_id'];

$stmt = $conn->prepare("DELETE FROM tasks WHERE task_id = ?");
$stmt->bind_param("i", $task_id);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["error" => "Task nuk u fshi"]);
}
?>
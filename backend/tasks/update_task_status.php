<?php
session_start();
include "../config/db.php";
include "../activity/add_activity.php";

$data = json_decode(file_get_contents("php://input"), true);

$task_id = $data['task_id'];
$status = $data['status'];

$allowed_statuses = ['todo', 'in_progress', 'in_review', 'done'];

if (!in_array($status, $allowed_statuses)) {
    echo json_encode(["error" => "Status i pavlefshëm"]);
    exit;
}

$stmt = $conn->prepare("
    UPDATE tasks
    SET status = ?
    WHERE task_id = ?
");

$stmt->bind_param("si", $status, $task_id);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
    addActivity($conn, $task_id, $_SESSION['user_id'], "Status changed", "New status: " . $status);
} else {
    echo json_encode(["error" => "Nuk u përditësua statusi"]);
}
?>
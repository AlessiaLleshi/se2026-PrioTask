<?php
session_start();
include "../config/db.php";
include "../activity/add_activity.php";

$data = json_decode(file_get_contents("php://input"), true);

$task_id = $data['task_id'];
$project_id = $data['project_id'];
$title = $data['title'];
$description = $data['description'];
$priority = $data['priority'];
$status = $data['status'];
$assigned_to = $data['assigned_to'];
$reviewer_id = $data['reviewer_id'];
$due_date = $data['due_date'];

$stmt = $conn->prepare("
    UPDATE tasks 
    SET 
        project_id = ?,
        title = ?,
        description = ?,
        priority = ?,
        status = ?,
        assigned_to = ?,
        reviewer_id = ?,
        due_date = ?
    WHERE task_id = ?
");

$stmt->bind_param(
    "issssiisi",
    $project_id,
    $title,
    $description,
    $priority,
    $status,
    $assigned_to,
    $reviewer_id,
    $due_date,
    $task_id
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Task u përditësua me sukses"
    ]);
    addActivity($conn, $task_id, $_SESSION['user_id'], "Task updated", $title);
} else {
    echo json_encode(["error" => "Task nuk u përditësua"]);
}
?>
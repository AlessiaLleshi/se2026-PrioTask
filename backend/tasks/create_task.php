<?php
session_start();
include "../config/db.php";
include "../activity/add_activity.php";

$data = json_decode(file_get_contents("php://input"), true);

$project_id = $data['project_id'];
$title = $data['title'];
$description = $data['description'];
$priority = $data['priority'];
$status = $data['status'];
$assigned_to = $data['assigned_to'];
$reviewer_id = $data['reviewer_id'];
$due_date = $data['due_date'];

if (!$title || !$project_id) {
    echo json_encode(["error" => "Title dhe project janë të detyrueshme"]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO tasks 
    (project_id, title, description, priority, status, assigned_to, reviewer_id, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
");

$stmt->bind_param(
    "issssiis",
    $project_id,
    $title,
    $description,
    $priority,
    $status,
    $assigned_to,
    $reviewer_id,
    $due_date
);

if ($stmt->execute()) {
    $new_task_id = $stmt->insert_id;
    addActivity($conn, $new_task_id, $_SESSION['user_id'], "Task created", $title);

    echo json_encode([
        "success" => true,
        "message" => "Task u krijua me sukses"
    ]);
} else {
    echo json_encode(["error" => "Task nuk u krijua"]);
}
?>
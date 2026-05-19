<?php
include "../../middleware/auth_check.php";
include "../activity/add_activity.php";
include "../../middleware/manager_check.php";
include "../../helpers/create_notification.php";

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

    $label_ids = $data['label_ids'] ?? [];

    if (!empty($label_ids)) {
        $labelStmt = $conn->prepare("
        INSERT INTO task_labels (task_id, label_id)
        VALUES (?, ?)
    ");

        foreach ($label_ids as $label_id) {
            $labelStmt->bind_param("ii", $new_task_id, $label_id);
            $labelStmt->execute();
        }
    }

    $changes = [
        "Task was created",
        "Initial status: {$status}",
        "Priority: {$priority}"
    ];

    addActivity($conn, $new_task_id, $_SESSION['user_id'], "Task created", implode(" | ", $changes));

    $message = "Ju është caktuar një task i ri: " . $title;

    if (!empty($assigned_to)) {
        createNotification($conn, $assigned_to, $new_task_id, $project_id, $message);
    }

    if (!empty($reviewer_id) && $reviewer_id != $assigned_to) {
        createNotification($conn, $reviewer_id, $new_task_id, $project_id, $message);
    }

    echo json_encode([
        "success" => true,
        "message" => "Task u krijua me sukses",
        "task_id" => $new_task_id
    ]);
} else {
    echo json_encode(["error" => "Task nuk u krijua"]);
}

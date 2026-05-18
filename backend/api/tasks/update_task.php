<?php
include "../../middleware/auth_check.php";
include "../activity/add_activity.php";
include "../../helpers/create_notification.php";

$data = json_decode(file_get_contents("php://input"), true);

$task_id = $data['task_id'];
$project_id = $data['project_id'];
$title = $data['title'];
$description = $data['description'];
$priority = $data['priority'];
$status = $data['status'];
$assigned_to = $data['assigned_to'] ?: null;
$reviewer_id = $data['reviewer_id'] ?: null;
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

$oldStmt = $conn->prepare("
    SELECT title, status, priority, assigned_to, reviewer_id, due_date
    FROM tasks
    WHERE task_id = ?
");

$oldStmt->bind_param("i", $task_id);
$oldStmt->execute();
$oldTask = $oldStmt->get_result()->fetch_assoc();


if ($stmt->execute()) {

    $changes = [];

    if ($oldTask['title'] !== $title) {
        $changes[] = "Title changed from '{$oldTask['title']}' to '{$title}'";
    }

    if ($oldTask['status'] !== $status) {
        $changes[] = "Status changed from '{$oldTask['status']}' to '{$status}'";
    }

    if ($oldTask['priority'] !== $priority) {
        $changes[] = "Priority changed from '{$oldTask['priority']}' to '{$priority}'";
    }

    if ($oldTask['due_date'] !== $due_date) {
        $changes[] = "Due date changed from '{$oldTask['due_date']}' to '{$due_date}'";
    }

    if ($oldTask['assigned_to'] != $assigned_to) {
        $changes[] = "Assignee changed";
    }

    if ($oldTask['reviewer_id'] != $reviewer_id) {
        $changes[] = "Reviewer changed";
    }

    $details = !empty($changes) ? implode(" | ", $changes) : "No visible changes";

    addActivity($conn, $task_id, $_SESSION['user_id'], "Task updated", $details);

    $message = "Task u përditësua: " . $title;

    if (!empty($assigned_to)) {
        createNotification($conn, $assigned_to, $task_id, $project_id, $message);
    }

    if (!empty($reviewer_id) && $reviewer_id != $assigned_to) {
        createNotification($conn, $reviewer_id, $task_id, $project_id, $message);
    }

    $label_ids = $data['label_ids'] ?? [];

    $deleteLabels = $conn->prepare("DELETE FROM task_labels WHERE task_id = ?");
    $deleteLabels->bind_param("i", $task_id);
    $deleteLabels->execute();

    if (!empty($label_ids)) {
        $labelStmt = $conn->prepare("
        INSERT INTO task_labels (task_id, label_id)
        VALUES (?, ?)
    ");

        foreach ($label_ids as $label_id) {
            $labelStmt->bind_param("ii", $task_id, $label_id);
            $labelStmt->execute();
        }
    }
    echo json_encode([
        "success" => true,
        "message" => "Task u përditësua me sukses"
    ]);
}

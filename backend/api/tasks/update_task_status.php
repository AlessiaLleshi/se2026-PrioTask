<?php
include "../../middleware/auth_check.php";
include "../activity/add_activity.php";
include "../../helpers/create_notification.php";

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

$oldStmt = $conn->prepare("SELECT status FROM tasks WHERE task_id = ?");
$oldStmt->bind_param("i", $task_id);
$oldStmt->execute();
$oldTask = $oldStmt->get_result()->fetch_assoc();

if ($stmt->execute()) {
    $changes = [
        "Status changed from '{$oldTask['status']}' to '{$status}'"
    ];

    addActivity($conn, $task_id, $_SESSION['user_id'], "Status changed", $changes[0]);

    $taskInfo = $conn->prepare("
    SELECT project_id, title, assigned_to, reviewer_id 
    FROM tasks 
    WHERE task_id = ?
");

    $taskInfo->bind_param("i", $task_id);
    $taskInfo->execute();
    $task = $taskInfo->get_result()->fetch_assoc();

    $message = "Statusi i task-ut '{$task['title']}' u ndryshua në: " . $status;

    if (!empty($task['assigned_to'])) {
        createNotification($conn, $task['assigned_to'], $task_id, $task['project_id'], $message);
    }

    if (!empty($task['reviewer_id']) && $task['reviewer_id'] != $task['assigned_to']) {
        createNotification($conn, $task['reviewer_id'], $task_id, $task['project_id'], $message);
    }

    echo json_encode(["success" => true]);
} else {
    echo json_encode(["error" => "Nuk u përditësua statusi"]);
}

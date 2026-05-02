<?php
session_start();
include "../config/db.php";
include "../activity/add_activity.php";

$data = json_decode(file_get_contents("php://input"), true);

$task_id = $data['task_id'];
$comment = trim($data['comment']);
$user_id = $_SESSION['user_id'];

if (!$comment) {
    echo json_encode(["error" => "Comment is empty"]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO task_comments (task_id, user_id, comment)
    VALUES (?, ?, ?)
");

$stmt->bind_param("iis", $task_id, $user_id, $comment);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
    addActivity($conn, $task_id, $user_id, "Comment added", $comment);
} else {
    echo json_encode(["error" => "Comment was not added"]);
}
?>
<?php
function createNotification($conn, $user_id, $task_id, $project_id, $message) {
    $stmt = $conn->prepare("
        INSERT INTO notifications 
        (user_id, task_id, project_id, type, message, status)
        VALUES (?, ?, ?, 'email', ?, 'pending')
    ");

    $stmt->bind_param("iiis", $user_id, $task_id, $project_id, $message);
    $stmt->execute();
}
?>
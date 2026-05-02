<?php
function addActivity($conn, $task_id, $user_id, $action, $details = null) {
    $stmt = $conn->prepare("
        INSERT INTO task_activity (task_id, user_id, action, details)
        VALUES (?, ?, ?, ?)
    ");

    $stmt->bind_param("iiss", $task_id, $user_id, $action, $details);
    $stmt->execute();
}
?>
<?php
include "send_email.php";

function notifyTaskUsers($conn, $task_id, $action, $changes = []) {
    $sql = "
        SELECT 
            t.title,
            t.status,
            t.priority,
            t.due_date,
            assigned.full_name AS assigned_name,
            assigned.email AS assigned_email,
            reviewer.full_name AS reviewer_name,
            reviewer.email AS reviewer_email
        FROM tasks t
        LEFT JOIN users assigned ON t.assigned_to = assigned.user_id
        LEFT JOIN users reviewer ON t.reviewer_id = reviewer.user_id
        WHERE t.task_id = ?
    ";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $task_id);
    $stmt->execute();

    $task = $stmt->get_result()->fetch_assoc();

    if (!$task) return;

    $taskLink = "http://localhost/taskboard/frontend/pages/dashboard.html";

    $changesHtml = "";

    if (!empty($changes)) {
        $changesHtml .= "<ul>";
        foreach ($changes as $change) {
            $changesHtml .= "<li>" . htmlspecialchars($change) . "</li>";
        }
        $changesHtml .= "</ul>";
    } else {
        $changesHtml = "<p>No specific changes listed.</p>";
    }

    $subject = "Taskboard: {$action} - {$task['title']}";

    $message = "
        <div style='font-family: Arial, sans-serif; background:#0f172a; padding:24px; color:#e5e7eb;'>
            <div style='max-width:600px; margin:auto; background:#111827; border:1px solid #334155; border-radius:14px; padding:24px;'>
                
                <h2 style='color:#38bdf8; margin-top:0;'>Taskboard Notification</h2>

                <p style='color:#cbd5e1;'>A task has been updated in Taskboard.</p>

                <div style='background:#020617; border:1px solid #334155; border-radius:10px; padding:16px; margin:18px 0;'>
                    <p><strong>Action:</strong> {$action}</p>
                    <p><strong>Task:</strong> {$task['title']}</p>
                    <p><strong>Status:</strong> {$task['status']}</p>
                    <p><strong>Priority:</strong> {$task['priority']}</p>
                    <p><strong>Due date:</strong> " . ($task['due_date'] ?: "No due date") . "</p>
                </div>

                <h3 style='color:#f8fafc;'>Changes</h3>
                <div style='color:#cbd5e1;'>
                    {$changesHtml}
                </div>

                <a href='{$taskLink}' 
                   style='display:inline-block; margin-top:18px; background:#38bdf8; color:#020617; padding:12px 16px; border-radius:10px; text-decoration:none; font-weight:bold;'>
                    Open Taskboard
                </a>

                <p style='margin-top:24px; font-size:12px; color:#94a3b8;'>
                    This is an automatic notification from Taskboard.
                </p>
            </div>
        </div>
    ";

    $recipients = [];

    if (!empty($task['assigned_email'])) {
        $recipients[$task['assigned_email']] = $task['assigned_name'];
    }

    if (!empty($task['reviewer_email'])) {
        $recipients[$task['reviewer_email']] = $task['reviewer_name'];
    }

    foreach ($recipients as $email => $name) {
        sendTaskEmail($email, $name, $subject, $message);
    }
}
?>
<?php
include "../../middleware/auth_check.php";
include "../../helpers/send_email.php";

$sql = "
    SELECT 
        notifications.notification_id,
        notifications.message,
        users.email,
        users.full_name
    FROM notifications
    INNER JOIN users 
        ON notifications.user_id = users.user_id
    WHERE notifications.status = 'pending'
      AND notifications.type = 'email'
    ORDER BY notifications.created_at ASC
    LIMIT 10
";

$result = $conn->query($sql);

while ($row = $result->fetch_assoc()) {
    $notification_id = $row['notification_id'];
    $email = $row['email'];
    $name = $row['full_name'];
    $message = $row['message'];

    $subject = "Taskboard Notification";

    $body = "
        <div style='font-family: Arial, sans-serif; background:#0f172a; padding:24px;'>
            <div style='max-width:600px; margin:auto; background:#111827; color:#e5e7eb; border-radius:14px; padding:24px;'>
                <h2 style='color:#38bdf8;'>Taskboard</h2>
                <p>{$message}</p>
                <p style='color:#94a3b8; font-size:13px;'>Ky është një njoftim automatik nga Taskboard.</p>
            </div>
        </div>
    ";

    $sent = sendTaskEmail($email, $name, $subject, $body);

    if ($sent) {
        $update = $conn->prepare("
            UPDATE notifications
            SET status = 'sent'
            WHERE notification_id = ?
        ");
    } else {
        $update = $conn->prepare("
            UPDATE notifications
            SET status = 'failed'
            WHERE notification_id = ?
        ");
    }

    $update->bind_param("i", $notification_id);
    $update->execute();
}

echo json_encode([
    "success" => true,
    "message" => "Pending emails processed"
]);
?>
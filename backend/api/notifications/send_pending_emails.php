<?php
require __DIR__ . "/../../config/db.php";
require __DIR__ . "/../../helpers/send_email.php";

$sql = "
    SELECT 
        n.notification_id,
        n.message,
        n.created_at,
        u.email,
        u.full_name
    FROM notifications n
    INNER JOIN users u 
        ON n.user_id = u.user_id
    WHERE n.status = 'pending'
      AND n.type = 'email'
    ORDER BY n.created_at ASC
    LIMIT 10
";

$result = $conn->query($sql);

if (!$result) {
    echo json_encode([
        "success" => false,
        "message" => "Database query failed"
    ]);
    exit;
}

while ($row = $result->fetch_assoc()) {
    $notification_id = $row['notification_id'];
    $email = $row['email'];
    $name = $row['full_name'];
    $message = htmlspecialchars($row['message']);

    $subject = "Taskboard Notification";

    $body = "
        <div style='font-family: Arial, sans-serif; background:#0f172a; padding:24px;'>
            <div style='max-width:600px; margin:auto; background:#111827; color:#e5e7eb; border:1px solid #334155; border-radius:14px; padding:24px;'>
                <h2 style='color:#38bdf8; margin-top:0;'>Taskboard</h2>

                <p style='font-size:15px; line-height:1.6;'>
                    {$message}
                </p>

                <a href='http://localhost/taskboard/frontend/pages/dashboard.html'
                   style='display:inline-block; margin-top:18px; background:#38bdf8; color:#020617; padding:12px 16px; border-radius:10px; text-decoration:none; font-weight:bold;'>
                    Open Taskboard
                </a>

                <p style='margin-top:24px; font-size:12px; color:#94a3b8;'>
                    Ky është një njoftim automatik nga Taskboard.
                </p>
            </div>
        </div>
    ";

    $sent = sendTaskEmail($email, $name, $subject, $body);

    if ($sent) {
        $stmt = $conn->prepare("
            UPDATE notifications
            SET status = 'sent'
            WHERE notification_id = ?
        ");
    } else {
        $stmt = $conn->prepare("
            UPDATE notifications
            SET status = 'failed'
            WHERE notification_id = ?
        ");
    }

    $stmt->bind_param("i", $notification_id);
    $stmt->execute();
}

echo json_encode([
    "success" => true,
    "message" => "Pending emails processed"
]);
?>
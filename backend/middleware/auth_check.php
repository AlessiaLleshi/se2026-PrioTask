<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

include __DIR__ . "/../config/db.php";

if (!isset($_SESSION['user_id']) || !isset($_SESSION['token'])) {
    echo json_encode(["error" => "Unauthorized"]);
    exit;
}

$user_id = $_SESSION['user_id'];
$token = $_SESSION['token'];
$token_hash = hash('sha256', $token);

$stmt = $conn->prepare("
    SELECT token_id
    FROM user_tokens
    WHERE user_id = ?
      AND token = ?
      AND is_valid = 1
      AND expires_at > NOW()
");

$stmt->bind_param("is", $user_id, $token_hash);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows !== 1) {
    session_destroy();
    echo json_encode(["error" => "Session expired"]);
    exit;
}
?>
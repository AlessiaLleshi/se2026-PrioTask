<?php
session_start();
include "../../config/db.php";

if (isset($_SESSION['token'])) {
    $token_hash = hash('sha256', $_SESSION['token']);

    $stmt = $conn->prepare("
        UPDATE user_tokens
        SET is_valid = 0
        WHERE token = ?
    ");

    $stmt->bind_param("s", $token_hash);
    $stmt->execute();
}

session_destroy();

echo json_encode(["success" => true]);
?>
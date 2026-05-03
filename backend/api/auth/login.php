<?php
session_start();
include "../../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$email = $data['email'];
$password = $data['password'];

$stmt = $conn->prepare("SELECT * FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 1) {
    $user = $result->fetch_assoc();

    if (password_verify($password, $user['password_hash'])) {
        $token = bin2hex(random_bytes(32));
        $token_hash = hash('sha256', $token);
        $expires_at = date("Y-m-d H:i:s", strtotime("+2 hours"));

        $stmtToken = $conn->prepare("
        INSERT INTO user_tokens (user_id, token, expires_at)
        VALUES (?, ?, ?)
        ");

        $stmtToken->bind_param("iss", $user['user_id'], $token_hash, $expires_at);
        $stmtToken->execute();

        // ruaje në session
        $_SESSION['user_id'] = $user['user_id'];
        $_SESSION['role'] = $user['role'];
        $_SESSION['token'] = $token;

        echo json_encode([
            "success" => true,
            "role" => $user['role']
        ]);
    } else {
        echo json_encode(["error" => "Password gabim"]);
    }
} else {
    echo json_encode(["error" => "User nuk ekziston"]);
}

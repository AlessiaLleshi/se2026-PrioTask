<?php
include "../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$full_name = $data['full_name'];
$email = $data['email'];
$password = $data['password'];
$role = $data['role'];

// VALIDIM
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["error" => "Email i pavlefshëm"]);
    exit;
}

if (!in_array($role, ['manager', 'employee'])) {
    echo json_encode(["error" => "Role i pavlefshëm"]);
    exit;
}

// HASH PASSWORD
$password_hash = password_hash($password, PASSWORD_BCRYPT);

// INSERT
$stmt = $conn->prepare("INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $full_name, $email, $password_hash, $role);

if ($stmt->execute()) {
    echo json_encode(["success" => "User u regjistrua"]);
} else {
    echo json_encode(["error" => "Email ekziston ose error tjetër"]);
}
?>
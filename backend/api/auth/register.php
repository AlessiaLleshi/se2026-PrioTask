<?php
include "../../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$full_name = $data['full_name'];
$email = $data['email'];
$password = $data['password'];
$role = $data['role'];


if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["error" => "Email i pavlefshëm"]);
    exit;
}

if (!in_array($role, ['manager', 'employee'])) {
    echo json_encode(["error" => "Role i pavlefshëm"]);
    exit;
}

if (strlen($password) < 8) {
    echo json_encode(["error" => "Password duhet të ketë minimumi 8 karaktere"]);
    exit;
}

if (!preg_match('/[A-Z]/', $password)) {
    echo json_encode(["error" => "Password duhet të ketë të paktën një shkronjë të madhe"]);
    exit;
}

if (!preg_match('/[0-9]/', $password)) {
    echo json_encode(["error" => "Password duhet të ketë të paktën një numër"]);
    exit;
}


$password_hash = password_hash($password, PASSWORD_BCRYPT);


$stmt = $conn->prepare("INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $full_name, $email, $password_hash, $role);

if ($stmt->execute()) {
    echo json_encode(["success" => "User u regjistrua"]);
} else {
    echo json_encode(["error" => "Email ekziston ose error tjetër"]);
}
?>
<?php
include "../../middleware/auth_check.php";
include "../../middleware/manager_check.php";

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'manager') {
    echo json_encode(["error" => "Nuk ke akses për të krijuar projekt"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$name = trim($data['name']);
$description = trim($data['description']);
$start_date = $data['start_date'];
$end_date = $data['end_date'];
$status = $data['status'];
$created_by = $_SESSION['user_id'];

if (!$name) {
    echo json_encode(["error" => "Emri i projektit është i detyrueshëm"]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO projects 
    (name, description, start_date, end_date, status, created_by)
    VALUES (?, ?, ?, ?, ?, ?)
");

$stmt->bind_param(
    "sssssi",
    $name,
    $description,
    $start_date,
    $end_date,
    $status,
    $created_by
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Projekti u krijua me sukses",
        "project_id" => $stmt->insert_id
    ]);
} else {
    echo json_encode(["error" => "Projekti nuk u krijua"]);
}
?>
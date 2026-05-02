<?php
session_start();
include "../config/db.php";

if (!isset($_SESSION['user_id']) || !isset($_SESSION['role'])) {
    echo json_encode([]);
    exit;
}

$user_id = $_SESSION['user_id'];
$role = $_SESSION['role'];

if ($role === 'manager') {
    $sql = "
        SELECT *
        FROM projects
        WHERE created_by = ?
        ORDER BY name ASC
    ";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $user_id);

} else {
    $sql = "
        SELECT DISTINCT p.*
        FROM projects p
        INNER JOIN tasks t 
            ON p.project_id = t.project_id
        WHERE t.assigned_to = ? 
           OR t.reviewer_id = ?
        ORDER BY p.name ASC
    ";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ii", $user_id, $user_id);
}

$stmt->execute();
$result = $stmt->get_result();

$projects = [];

while ($row = $result->fetch_assoc()) {
    $projects[] = $row;
}

echo json_encode($projects);
?>
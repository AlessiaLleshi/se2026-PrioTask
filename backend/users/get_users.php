<?php
session_start();
include "../config/db.php";

$result = $conn->query("SELECT user_id, full_name, email, role FROM users ORDER BY full_name ASC");

$users = [];

while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode($users);
?>
<?php
session_start();
include "../config/db.php";

$user_id = $_SESSION['user_id'];

$result = $conn->query("SELECT * FROM tasks WHERE assigned_to = $user_id");

$tasks = [];

while ($row = $result->fetch_assoc()) {
    $tasks[] = $row;
}

echo json_encode($tasks);
?>
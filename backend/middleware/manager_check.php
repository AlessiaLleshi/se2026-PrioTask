<?php
header("Content-Type: application/json");

include __DIR__ . "/auth_check.php";

if (!isset($_SESSION["role"]) || $_SESSION["role"] !== "manager") {
    http_response_code(403);
    echo json_encode([
        "success" => false,
        "error" => "Access denied. Manager only."
    ]);
    exit;
}
?>
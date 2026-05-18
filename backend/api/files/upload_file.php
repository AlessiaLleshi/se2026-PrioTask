<?php
ob_start();

header("Content-Type: application/json");

ini_set("display_errors", 0);
error_reporting(E_ALL);

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

try {
    require_once "../../config/db.php";

    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        throw new Exception("Invalid request method");
    }

    if (!isset($_SESSION["user_id"])) {
        throw new Exception("User nuk është i loguar");
    }

    if (!isset($_POST["task_id"]) || empty($_POST["task_id"])) {
        throw new Exception("Task ID mungon");
    }

    if (!isset($_FILES["file"])) {
        throw new Exception("File nuk u dërgua");
    }

    $task_id = intval($_POST["task_id"]);
    $uploaded_by = intval($_SESSION["user_id"]);
    $file = $_FILES["file"];

    if ($file["error"] !== UPLOAD_ERR_OK) {
        throw new Exception("Gabim gjatë upload-it. Error code: " . $file["error"]);
    }

    $checkUser = $conn->prepare("SELECT user_id FROM users WHERE user_id = ?");
    $checkUser->bind_param("i", $uploaded_by);
    $checkUser->execute();
    $userResult = $checkUser->get_result();

    if ($userResult->num_rows === 0) {
        throw new Exception("User ID nuk ekziston në databazë");
    }

    $uploadDir = "../uploads/";

    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $originalName = basename($file["name"]);
    $extension = pathinfo($originalName, PATHINFO_EXTENSION);
    $safeName = uniqid("task_", true) . "." . $extension;

    $targetPath = $uploadDir . $safeName;

    if (!move_uploaded_file($file["tmp_name"], $targetPath)) {
        throw new Exception("File nuk u zhvendos në folderin uploads");
    }

    $dbPath = "uploads/" . $safeName;

    $stmt = $conn->prepare("
        INSERT INTO task_files (task_id, file_name, file_path, uploaded_by)
        VALUES (?, ?, ?, ?)
    ");

    if (!$stmt) {
        throw new Exception("Prepare failed: " . $conn->error);
    }

    $stmt->bind_param("issi", $task_id, $originalName, $dbPath, $uploaded_by);

    if (!$stmt->execute()) {
        throw new Exception($stmt->error);
    }

    ob_clean();

    echo json_encode([
        "success" => true,
        "message" => "File u ngarkua me sukses",
        "file_path" => $dbPath
    ]);

} catch (Throwable $e) {
    ob_clean();

    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ]);
}

exit;
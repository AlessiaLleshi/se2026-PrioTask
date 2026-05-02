<?php
include "../../middleware/auth_check.php";

if (!isset($_FILES['file'])) {
    echo json_encode(["error" => "No file"]);
    exit;
}

$file = $_FILES['file'];
$task_id = $_POST['task_id'];
$user_id = $_SESSION['user_id'];

$upload_dir = "../uploads/";

$file_name = time() . "_" . basename($file["name"]);
$file_path = $upload_dir . $file_name;

if (move_uploaded_file($file["tmp_name"], $file_path)) {

    $stmt = $conn->prepare("
        INSERT INTO task_files (task_id, uploaded_by, file_name, file_path)
        VALUES (?, ?, ?, ?)
    ");

    $relative_path = "uploads/" . $file_name;

    $stmt->bind_param("iiss", $task_id, $user_id, $file["name"], $relative_path);
    $stmt->execute();

    echo json_encode(["success" => true]);

} else {
    echo json_encode(["error" => "Upload failed"]);
}

$allowed_types = [
    "image/png",
    "image/jpeg",
    "application/pdf",
    "text/plain"
];

if (!in_array($file["type"], $allowed_types)) {
    echo json_encode(["error" => "Ky lloj file nuk lejohet"]);
    exit;
}

if ($file["size"] > 5 * 1024 * 1024) {
    echo json_encode(["error" => "File është shumë i madh. Maksimumi 5MB"]);
    exit;
}
?>
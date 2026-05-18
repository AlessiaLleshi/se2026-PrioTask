<?php
include "../../middleware/auth_check.php";

$result = $conn->query("SELECT * FROM labels ORDER BY name ASC");

$labels = [];

while ($row = $result->fetch_assoc()) {
    $labels[] = $row;
}

echo json_encode($labels);
?>
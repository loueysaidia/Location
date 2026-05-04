<?php
/**
 * L&A Location — get_cars.php
 * Returns all cars as JSON array
 * GET /backend/get_cars.php
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'db.php';

$conn = getDB();

$sql    = "SELECT * FROM cars ORDER BY brand ASC, name ASC";
$result = $conn->query($sql);

if (!$result) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur lors de la requête : ' . $conn->error]);
    exit;
}

$cars = [];
while ($row = $result->fetch_assoc()) {
    // Cast types
    $row['id']            = (int)$row['id'];
    $row['price_per_day'] = (float)$row['price_per_day'];
    $row['available']     = (bool)$row['available'];
    $row['year']          = (int)($row['year'] ?? 2024);
    $cars[] = $row;
}

echo json_encode($cars, JSON_UNESCAPED_UNICODE);
$conn->close();
?>
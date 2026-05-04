<?php
/**
 * L&A Location — get_reservations.php
 * Returns all reservations with car info as JSON
 * GET /backend/get_reservations.php
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'db.php';

$conn = getDB();

// JOIN with cars table to get car brand/name
$sql = "
    SELECT
        r.id,
        r.client_name,
        r.phone,
        r.car_id,
        r.start_date,
        r.end_date,
        r.notes,
        r.created_at,
        c.brand  AS car_brand,
        c.name   AS car_name,
        c.price_per_day
    FROM reservations r
    LEFT JOIN cars c ON r.car_id = c.id
    ORDER BY r.created_at DESC
";

$result = $conn->query($sql);

if (!$result) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur : ' . $conn->error]);
    exit;
}

$reservations = [];
while ($row = $result->fetch_assoc()) {
    $row['id']     = (int)$row['id'];
    $row['car_id'] = (int)$row['car_id'];
    $reservations[] = $row;
}

echo json_encode($reservations, JSON_UNESCAPED_UNICODE);
$conn->close();
?>
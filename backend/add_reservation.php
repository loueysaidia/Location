<?php
/**
 * L&A Location — add_reservation.php
 * Inserts a new reservation into the database
 * POST /backend/add_reservation.php
 *
 * Expected POST fields:
 *   client_name  string  Full name of the client
 *   phone        string  Phone number
 *   car_id       int     ID of the car to rent
 *   start_date   date    YYYY-MM-DD format
 *   end_date     date    YYYY-MM-DD format
 *   notes        string  (optional) Additional notes
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée.']);
    exit;
}

require_once 'db.php';

// ── Sanitize & validate inputs ──
$client_name = trim($_POST['client_name'] ?? '');
$phone       = trim($_POST['phone']       ?? '');
$car_id      = (int)($_POST['car_id']     ?? 0);
$start_date  = trim($_POST['start_date']  ?? '');
$end_date    = trim($_POST['end_date']    ?? '');
$notes       = trim($_POST['notes']       ?? '');

// Required field checks
if (empty($client_name) || empty($phone) || $car_id <= 0 || empty($start_date) || empty($end_date)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Tous les champs obligatoires doivent être remplis.']);
    exit;
}

// Date logic: end must be >= start
if ($end_date < $start_date) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'La date de fin doit être après la date de début.']);
    exit;
}

$conn = getDB();

// Check car exists and is available
$stmt = $conn->prepare("SELECT available FROM cars WHERE id = ?");
$stmt->bind_param('i', $car_id);
$stmt->execute();
$stmt->bind_result($available);
$stmt->fetch();
$stmt->close();

if (!$available) {
    http_response_code(409);
    echo json_encode(['success' => false, 'message' => 'Cette voiture n\'est pas disponible à la réservation.']);
    $conn->close();
    exit;
}

// Insert reservation
$stmt = $conn->prepare(
    "INSERT INTO reservations (client_name, phone, car_id, start_date, end_date, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW())"
);
$stmt->bind_param('ssssss', $client_name, $phone, $car_id, $start_date, $end_date, $notes);

// Fix bind_param types (s=string, i=int, s=string...)
$stmt->close();
$stmt = $conn->prepare(
    "INSERT INTO reservations (client_name, phone, car_id, start_date, end_date, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW())"
);
$stmt->bind_param('ssssss', $client_name, $phone, $car_id, $start_date, $end_date, $notes);

if ($stmt->execute()) {
    // Mark car as not available
    $upd = $conn->prepare("UPDATE cars SET available = 0 WHERE id = ?");
    $upd->bind_param('i', $car_id);
    $upd->execute();
    $upd->close();

    echo json_encode([
        'success' => true,
        'message' => 'Réservation confirmée avec succès !',
        'id'      => $conn->insert_id
    ]);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur lors de l\'enregistrement : ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
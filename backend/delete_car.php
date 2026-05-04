<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée.']);
    exit;
}

require_once 'db.php';

$id = (int)($_POST['id'] ?? 0);

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'ID de voiture invalide.']);
    exit;
}

$conn = getDB();

// Delete image file if it's a local upload
$stmt = $conn->prepare("SELECT image_url FROM cars WHERE id = ?");
$stmt->bind_param('i', $id);
$stmt->execute();
$stmt->bind_result($image_url);
$stmt->fetch();
$stmt->close();

if ($image_url && strpos($image_url, 'uploads/') === 0) {
    $filePath = __DIR__ . '/' . $image_url;
    if (file_exists($filePath)) {
        unlink($filePath);
    }
}

// Delete the car
$stmt = $conn->prepare("DELETE FROM cars WHERE id = ?");
$stmt->bind_param('i', $id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Voiture supprimée avec succès !']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur : ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
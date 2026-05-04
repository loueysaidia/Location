<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'db.php';

// DEBUG
$uploadDir = __DIR__ . '/uploads/';
$log  = "DIR: $uploadDir\n";
$log .= "EXISTS: " . (is_dir($uploadDir) ? 'YES' : 'NO') . "\n";
$log .= "WRITABLE: " . (is_writable($uploadDir) ? 'YES' : 'NO') . "\n";
$log .= "FILES: " . print_r($_FILES, true);
file_put_contents(__DIR__ . '/debug.txt', $log);

$brand        = trim($_POST['brand'] ?? '');
$name         = trim($_POST['name'] ?? '');
$year         = (int)($_POST['year'] ?? date('Y'));
$price        = (float)($_POST['price_per_day'] ?? 0);
$fuel         = trim($_POST['fuel'] ?? '');
$transmission = trim($_POST['transmission'] ?? '');
$available    = (int)($_POST['available'] ?? 1);
$color        = trim($_POST['color'] ?? '');

if (empty($brand) || empty($name) || $price <= 0 || empty($fuel) || empty($transmission)) {
    echo json_encode(['success' => false, 'message' => 'Champs obligatoires manquants.']);
    exit;
}

$image_url = null;

if (isset($_FILES['image_file']) && $_FILES['image_file']['error'] === 0) {
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);

    $ext      = strtolower(pathinfo($_FILES['image_file']['name'], PATHINFO_EXTENSION));
    $newName  = 'car_' . time() . '.' . $ext;
    $target   = $uploadDir . $newName;

    if (move_uploaded_file($_FILES['image_file']['tmp_name'], $target)) {
        $image_url = 'uploads/' . $newName;
    } else {
        $log .= "\nMOVE FAILED: " . $_FILES['image_file']['tmp_name'] . " -> " . $target;
        file_put_contents(__DIR__ . '/debug.txt', $log);
    }
}

$conn = getDB();
$stmt = $conn->prepare(
    "INSERT INTO cars (brand, name, year, price_per_day, fuel, transmission, available, color, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
);
$stmt->bind_param('ssidssiss', $brand, $name, $year, $price, $fuel, $transmission, $available, $color, $image_url);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Voiture ajoutée !', 'image' => $image_url]);
} else {
    echo json_encode(['success' => false, 'message' => $stmt->error]);
}

$stmt->close();
$conn->close();
?>
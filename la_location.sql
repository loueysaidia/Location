USE la_location;

CREATE TABLE cars (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  brand VARCHAR(100) NOT NULL,
  name VARCHAR(150) NOT NULL,
  year YEAR NOT NULL DEFAULT 2024,
  price_per_day DECIMAL(10,2) NOT NULL,
  fuel ENUM('Essence','Diesel','Hybride','Électrique') NOT NULL DEFAULT 'Essence',
  transmission ENUM('Automatique','Manuelle') NOT NULL DEFAULT 'Automatique',
  available TINYINT(1) NOT NULL DEFAULT 1,
  color VARCHAR(80),
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

CREATE TABLE reservations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  client_name VARCHAR(200) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  car_id INT UNSIGNED NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (car_id) REFERENCES cars(id)
  ON DELETE SET NULL
  ON UPDATE CASCADE
);
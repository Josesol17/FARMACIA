-- ======================================
-- TABLA MEDICAMENTOS
-- ======================================
CREATE TABLE medicamentos (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    presentacion TEXT NOT NULL,
    precio NUMERIC(10,2) NOT NULL,
    stock INT NOT NULL,
    vencimiento DATE
);

-- ======================================
-- TABLA CLIENTES
-- ======================================
CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    correo TEXT,
    telefono TEXT
);

-- ======================================
-- TABLA VENTAS
-- ======================================
CREATE TABLE ventas (
    id SERIAL PRIMARY KEY,
    cliente_id INT REFERENCES clientes(id),
    medicamento_id INT REFERENCES medicamentos(id),
    cantidad INT NOT NULL,
    total NUMERIC(10,2) NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ======================================
-- TABLA USUARIOS PARA AUTENTICACIÓN
-- ======================================
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre_usuario TEXT UNIQUE NOT NULL,
    contraseña TEXT NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('admin', 'encargado'))
);

-- ======================================
-- TABLA PROVEEDORES
-- ======================================
CREATE TABLE proveedores (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    contacto VARCHAR(100),
    telefono VARCHAR(20),
    correo VARCHAR(100)
);

-- ======================================
-- TABLA MEDICAMENTOS-PROVEEDORES (OPCIONAL)
-- ======================================
CREATE TABLE medicamentos_proveedores (
    id SERIAL PRIMARY KEY,
    medicamento_id INT REFERENCES medicamentos(id),
    proveedor_id INT REFERENCES proveedores(id),
    precio_compra NUMERIC(10,2),
    fecha TIMESTAMPTZ DEFAULT NOW()
);


-- ======================================
-- DATOS DE EJEMPLO
-- ======================================

-- Medicamentos
INSERT INTO medicamentos (nombre, presentacion, precio, stock, vencimiento) VALUES
('Paracetamol', 'Tabletas 500mg', 5.00, 100, '2025-12-31'),
('Ibuprofeno', 'Cápsulas 200mg', 7.00, 50, '2024-11-30');

-- Clientes
INSERT INTO clientes (nombre, correo, telefono) VALUES
('Ana López', 'ana@gmail.com', '78945612'),
('Carlos Pérez', 'carlos@gmail.com', '71234567');

-- Usuario administrador inicial
-- Contraseña: admin123
-- Nota: en producción usar hash bcrypt
INSERT INTO usuarios (nombre_usuario, contraseña, rol) VALUES
('admin', 'admin123', 'admin');

-- Proveedores de ejemplo
INSERT INTO proveedores (nombre, contacto, telefono, correo) VALUES
('Distribuidora Salud', 'Juan Pérez', '78912345', 'contacto@salud.com'),
('Farmaceutica Boliviana', 'María Gómez', '71234567', 'ventas@farmabol.com');

-- Relación medicamentos - proveedores
INSERT INTO medicamentos_proveedores (medicamento_id, proveedor_id, precio_compra) VALUES
(1, 1, 3.50),
(1, 2, 3.40),
(2, 1, 5.50);


const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// READ: Obtener productos con su imagen desde MySQL
app.get('/api/productos', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.id_producto AS id,
             c.perfil_test AS perfil,
             p.producto AS nombre,
             p.precio,
             p.descripcion AS \`desc\`,
             JSON_UNQUOTE(JSON_EXTRACT(p.imagen, '$.url')) AS img
      FROM producto p
      JOIN categoria c ON p.id_categoria = c.id_categoria
      ORDER BY p.id_producto
    `);
    res.json(rows.map(r => ({ ...r, precio: Number(r.precio) })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE: Agregar producto (CRUD)
app.post('/api/productos', async (req, res) => {
  try {
    const { id_categoria, producto, descripcion, precio, url_imagen } = req.body;
    const imgJson = JSON.stringify({ url: url_imagen, alt: producto });
    const [r] = await db.query(
      'INSERT INTO producto (id_categoria, producto, descripcion, precio, imagen) VALUES (?, ?, ?, ?, ?)',
      [id_categoria, producto, descripcion, precio, imgJson]
    );
    res.status(201).json({ id: r.insertId, message: 'Producto creado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE: Actualizar producto (CRUD)
app.put('/api/productos/:id', async (req, res) => {
  try {
    const { producto, precio } = req.body;
    await db.query('UPDATE producto SET producto = ?, precio = ? WHERE id_producto = ?', [producto, precio, req.params.id]);
    res.json({ message: 'Producto actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE: Eliminar producto (CRUD)
app.delete('/api/productos/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM producto WHERE id_producto = ?', [req.params.id]);
    res.json({ message: 'Producto eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE: Registrar compra y devolver datos para el ticket vertical
app.post('/api/compras', async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { sala, participante, metodo_pago, items } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'no hay regalos seleccionados' });
    }

    await conn.beginTransaction();
    const total = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
    const folio = 'WL-' + Math.floor(100000 + Math.random() * 900000);

    const [compraRes] = await conn.query(
      'INSERT INTO compra (folio, sala, participante, monto, metodo_pago) VALUES (?, ?, ?, ?, ?)',
      [folio, sala, participante, total, metodo_pago || 'tarjeta_credito']
    );

    for (const item of items) {
      await conn.query(
        'INSERT INTO detalle_compra (id_compra, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
        [compraRes.insertId, item.id, item.cantidad, item.precio]
      );
    }

    await conn.commit();
    res.status(201).json({
      id_compra: compraRes.insertId,
      folio,
      sala,
      participante,
      fecha: new Date().toLocaleString('es-MX'),
      items,
      total
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor Wish List listo en http://localhost:${PORT}`));
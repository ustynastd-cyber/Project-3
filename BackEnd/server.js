const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;
const publicPath = path.join(__dirname, "../FrontEnd");

app.use(cors());
app.use(express.json());
app.use(express.static(publicPath));

app.get("/api/products", (req, res) => {
    db.all("SELECT id, name, description, price, image FROM products", (err, rows) => {
        if (err) {
            return res.status(500).json({ error: "Не вдалося отримати товари" });
        }
        res.json(rows);
    });
});

app.post("/api/products", (req, res) => {
    const { name, description, price, image } = req.body;
    const parsedPrice = Number(String(price).trim().replace(/,/g, ".").replace(/\s+/g, ""));

    if (!name || !description || !image || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        return res.status(400).json({ error: "Неповні або невірні дані продукту" });
    }

    const sql = `INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)`;
    db.run(sql, [name, description, parsedPrice, image], function (err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Не вдалося зберегти продукт" });
        }
        res.json({ id: this.lastID, name, description, price: parsedPrice, image });
    });
});

app.put("/api/products/:id", (req, res) => {
    const id = req.params.id;
    const { name, description, price, image } = req.body;
    if (!name || !description || !price || !image) {
        return res.status(400).json({ error: "Неповні дані продукту" });
    }

    const sql = `UPDATE products SET name = ?, description = ?, price = ?, image = ? WHERE id = ?`;
    db.run(sql, [name, description, price, image, id], function (err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Не вдалося оновити продукт" });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: "Продукт не знайдено" });
        }
        res.json({ id, name, description, price, image });
    });
});

app.delete("/api/products/:id", (req, res) => {
    const id = req.params.id;
    db.run("DELETE FROM products WHERE id = ?", [id], function (err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Не вдалося видалити продукт" });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: "Продукт не знайдено" });
        }
        res.json({ success: true });
    });
});

app.get("/api/orders", (req, res) => {
    db.all("SELECT * FROM orders ORDER BY createdAt DESC", (err, rows) => {
        if (err) {
            return res.status(500).json({ error: "Не вдалося отримати замовлення" });
        }
        const orders = rows.map((row) => ({
            ...row,
            items: JSON.parse(row.items)
        }));
        res.json(orders);
    });
});

app.post("/api/orders", (req, res) => {
    const { customerName, phone, address, provider, paymentMethod, items, amount } = req.body;
    if (!customerName || !phone || !address || !paymentMethod || !items || !amount) {
        return res.status(400).json({ error: "Неповні дані замовлення" });
    }

    const actualProvider = paymentMethod === "cash" ? "Cash on delivery" : provider;
    const status = paymentMethod === "cash" ? "cash_on_delivery" : "pending";

    const sql = `INSERT INTO orders (customerName, phone, address, items, amount, provider, paymentMethod, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [customerName, phone, address, JSON.stringify(items), amount, actualProvider, paymentMethod, status];

    db.run(sql, params, function (err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Не вдалося зберегти замовлення" });
        }

        res.json({ orderId: this.lastID, amount, provider: actualProvider, paymentMethod });
    });
});

app.post("/api/payment", (req, res) => {
    const { orderId, provider } = req.body;
    if (!orderId || !provider) {
        return res.status(400).json({ error: "Неповні дані для оплати" });
    }

    const sql = `UPDATE orders SET provider = ?, status = 'paid' WHERE id = ?`;
    db.run(sql, [provider, orderId], function (err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Не вдалося обробити оплату" });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: "Замовлення не знайдено" });
        }
        res.json({ status: "paid" });
    });
});

app.get("/api/orders/:id", (req, res) => {
    const orderId = req.params.id;
    db.get("SELECT * FROM orders WHERE id = ?", [orderId], (err, row) => {
        if (err) {
            return res.status(500).json({ error: "Не вдалося знайти замовлення" });
        }
        if (!row) {
            return res.status(404).json({ error: "Замовлення не знайдено" });
        }
        row.items = JSON.parse(row.items);
        res.json(row);
    });
});

app.get("*", (req, res) => {
    res.sendFile(path.join(publicPath, "index.html"));
});

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});
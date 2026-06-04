const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.join(__dirname, "database.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Не вдалося відкрити базу даних:", err);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      image TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerName TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      items TEXT NOT NULL,
      amount INTEGER NOT NULL,
      provider TEXT NOT NULL,
      paymentMethod TEXT NOT NULL DEFAULT 'card',
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.get("PRAGMA table_info(orders)", (err, rows) => {
    if (err) {
      console.error(err);
      return;
    }

    if (!rows.some((row) => row.name === "paymentMethod")) {
      db.run("ALTER TABLE orders ADD COLUMN paymentMethod TEXT NOT NULL DEFAULT 'card'");
    }
  });

  db.get("SELECT COUNT(*) AS count FROM products", (err, row) => {
    if (err) {
      console.error(err);
      return;
    }

    if (row.count === 0) {
      const products = [
        {
          name: "Худі Premium",
          description: "Тепле худі з якісного бавовняного матеріалу.",
          price: 1499,
          image: "https://picsum.photos/400/400?1"
        },
        {
          name: "Кросівки Air",
          description: "Легкі кросівки для щоденного комфорту.",
          price: 2999,
          image: "https://picsum.photos/400/400?2"
        },
        {
          name: "Футболка Basic",
          description: "Модна футболка з приємною на дотик тканиною.",
          price: 799,
          image: "https://picsum.photos/400/400?3"
        },
        {
          name: "Куртка Urban",
          description: "Стильна куртка для прохолодної погоди.",
          price: 3499,
          image: "https://picsum.photos/400/400?4"
        }
      ];

      const stmt = db.prepare(`INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)`);
      products.forEach((product) => {
        stmt.run(product.name, product.description, product.price, product.image);
      });
      stmt.finalize();
      console.log("Вставлено початкові товари в базу даних");
    }
  });

  db.get("SELECT COUNT(*) AS count FROM orders", (err, row) => {
    if (err) {
      console.error(err);
      return;
    }

    if (row.count === 0) {
      const orders = [
        {
          customerName: "Олена",
          phone: "0991234567",
          address: "Київ, вул. Хрещатик, 12",
          items: JSON.stringify([
            { id: 1, name: "Худі Premium", price: 1499, quantity: 1 }
          ]),
          amount: 1499,
          provider: "LiqPay",
          paymentMethod: "card",
          status: "paid"
        },
        {
          customerName: "Іван",
          phone: "0677654321",
          address: "Львів, вул. Франка, 7",
          items: JSON.stringify([
            { id: 2, name: "Кросівки Air", price: 2999, quantity: 1 }
          ]),
          amount: 2999,
          provider: "WayForPay",
          paymentMethod: "card",
          status: "pending"
        },
        {
          customerName: "Марія",
          phone: "0639876543",
          address: "Одеса, вул. Дерибасівська, 15",
          items: JSON.stringify([
            { id: 3, name: "Футболка Basic", price: 799, quantity: 2 }
          ]),
          amount: 1598,
          provider: "Cash on delivery",
          paymentMethod: "cash",
          status: "cash_on_delivery"
        }
      ];

      const orderStmt = db.prepare(`INSERT INTO orders (customerName, phone, address, items, amount, provider, paymentMethod, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
      orders.forEach((order) => {
        orderStmt.run(order.customerName, order.phone, order.address, order.items, order.amount, order.provider, order.paymentMethod, order.status);
      });
      orderStmt.finalize();
      console.log("Вставлено початкові замовлення в базу даних");
    }
  });
});

module.exports = db;

import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

// Bumping to v6 to add KDS Order Status tracking
const dbPath = path.join(app.getPath('userData'), 'pos_local_v6.db')
const db = new Database(dbPath)

db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT DEFAULT 'General'
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT UNIQUE NOT NULL,
    table_number TEXT DEFAULT 'Walk-in',
    subtotal REAL NOT NULL,
    tax_rate REAL NOT NULL,
    tax_amount REAL NOT NULL,
    service_charge REAL NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'pending', -- NEW: Tracks KDS state (pending, partial, ready)
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    item_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    price_at_time REAL NOT NULL,
    note TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(id)
  );
`)

export function getItems() {
  return db.prepare('SELECT * FROM items ORDER BY category, name').all()
}

export function addItem(name, price, category) {
  const stmt = db.prepare('INSERT INTO items (name, price, category) VALUES (?, ?, ?)')
  return stmt.run(name, price, category).lastInsertRowid
}

export const saveOrder = db.transaction((payload) => {
  const orderUuid = 'ord_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
  
  const orderStmt = db.prepare(`
    INSERT INTO orders (uuid, table_number, subtotal, tax_rate, tax_amount, service_charge, total_amount) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  
  const orderInfo = orderStmt.run(
    orderUuid, 
    payload.tableNumber, 
    payload.subtotal, 
    payload.taxRate, 
    payload.taxAmount, 
    payload.serviceCharge, 
    payload.totalAmount
  )
  const newOrderId = orderInfo.lastInsertRowid

  const itemStmt = db.prepare(
    'INSERT INTO order_items (order_id, item_name, quantity, price_at_time, note) VALUES (?, ?, ?, ?, ?)'
  )
  
  for (const cartItem of payload.cartItems) {
    itemStmt.run(newOrderId, cartItem.name, cartItem.quantity, cartItem.price, cartItem.note || null)
  }

  return newOrderId
})

// NEW: Only get orders that are NOT finished yet so the KDS stays clean
export function getRecentOrders() {
  const orders = db.prepare(`
    SELECT id, table_number, total_amount, status, timestamp, synced 
    FROM orders 
    WHERE status != 'ready'
    ORDER BY timestamp ASC 
    LIMIT 50
  `).all()

  const itemStmt = db.prepare(`
    SELECT id, item_name as name, quantity, price_at_time as price, note 
    FROM order_items WHERE order_id = ?
  `)

  for (let order of orders) {
    order.items = itemStmt.all(order.id)
    order.item_count = order.items.reduce((sum, item) => sum + item.quantity, 0)
  }
  return orders
}

// NEW: Update KDS ticket status
export function updateOrderStatus(orderId, newStatus) {
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(newStatus, orderId)
}

export function getUnsyncedOrders() {
  const orders = db.prepare('SELECT * FROM orders WHERE synced = 0').all()
  return orders.map(order => {
    const items = db.prepare('SELECT item_name, quantity, price_at_time, note FROM order_items WHERE order_id = ?').all(order.id)
    return { ...order, items }
  })
}

export function markAsSynced(orderId) {
  db.prepare('UPDATE orders SET synced = 1 WHERE id = ?').run(orderId)
}
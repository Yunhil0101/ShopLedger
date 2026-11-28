const assert = require('node:assert/strict');
const test = require('node:test');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('selling the last sellable unit leaves wholesale reservations intact', () => {
  for (const reserved of [0, 2]) {
    const product = { id: 1, name: 'Rice', stock: reserved + 1, reserved };

    assert.equal(inventory.getSellableStock(product), 1);
    const items = [{ id: 1, qty: 1 }];
    assert.deepEqual(inventory.check([product], items), { ok: true });
    inventory.reserve([product], items);
    assert.equal(product.stock, reserved);
    assert.equal(product.reserved, reserved);
    assert.equal(inventory.getSellableStock(product), 0);
  }
});

test('stock check rejects an order that would consume wholesale reservations', () => {
  const product = { id: 1, name: 'Rice', stock: 3, reserved: 2 };

  assert.deepEqual(inventory.check([product], [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
});

test('stock check adds quantities across lines for the same product', () => {
  const product = { id: 1, name: 'Rice', stock: 4, reserved: 2 };
  const items = [{ id: 1, qty: 1 }, { id: 1, qty: 1 }];

  assert.deepEqual(inventory.check([product], items), { ok: true });
  assert.deepEqual(inventory.check([product], [...items, { id: 1, qty: 1 }]), {
    ok: false,
    msg: 'Rice is out of stock (2 sellable available)'
  });
});

test('a sale below sellable stock deducts physical units and preserves quote holds', () => {
  const product = { id: 1, name: 'Rice', stock: 5, reserved: 2 };
  const items = [{ id: 1, qty: 2 }];

  assert.deepEqual(inventory.check([product], items), { ok: true });
  inventory.reserve([product], items);

  assert.equal(product.stock, 3);
  assert.equal(product.reserved, 2);
  assert.equal(inventory.getSellableStock(product), 1);
});

test('cancelling a placed order restores physical stock once and preserves quote holds', () => {
  const product = { id: 1, name: 'Rice', stock: 5, reserved: 2 };
  const db = { products: [product], orders: [], nextOrderId: 1001 };
  const items = [{ id: 1, qty: 2 }];
  inventory.reserve(db.products, items);
  const order = orders.add(db, { items });
  assert.equal(product.stock, 3);

  const result = orders.cancel(db, order.id, 'Customer changed their mind');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(product.stock, 5);
  assert.equal(product.reserved, 2);
  assert.equal(inventory.getSellableStock(product), 3);

  assert.equal(orders.cancel(db, order.id).ok, false);
  assert.equal(product.stock, 5);
});

test('releasing a quote hold reduces reserved units without changing physical stock', () => {
  const product = { id: 1, name: 'Rice', stock: 5, reserved: 2 };

  inventory.release([product], [{ productId: 1, qty: 1 }]);

  assert.equal(product.stock, 5);
  assert.equal(product.reserved, 1);
  assert.equal(inventory.getSellableStock(product), 4);
});

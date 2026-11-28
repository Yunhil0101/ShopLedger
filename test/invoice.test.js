const { test } = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

test('invoice matches checkout for mixed HSN slabs with a capped coupon', () => {
  const order = {
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 640, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 480, qty: 2, hsn: '0405' }
    ]
  };

  const { invoiceSummary, checkoutSummary, invoiceGst, checkoutGst } = figuresFor(order);

  assert.equal(checkoutSummary.discount, 150);
  assert.deepEqual(
    { summary: invoiceSummary, lines: invoiceGst },
    { summary: checkoutSummary, lines: checkoutGst }
  );
});

function figuresFor(order) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);
  const { rows, ...invoiceSummary } = invoiceFigures;
  const { taxable, lines, ...checkoutSummary } = checkoutFigures;

  return {
    invoiceSummary,
    checkoutSummary,
    invoiceGst: rows.map(({ gstPercent, lineTax }) => [gstPercent, lineTax]),
    checkoutGst: lines.map(({ gstPercent, tax }) => [gstPercent, tax])
  };
}

// HSN-only lines mirror saved checkout lines without a gstRate override.
test('#1001 invoice uses the HSN slabs for 5% and 12% lines', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 150, qty: 2, hsn: '0405' }
    ]
  };

  assert.deepEqual(figuresFor(order), {
    invoiceSummary: { subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546 },
    checkoutSummary: { subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546 },
    invoiceGst: [[5, 10], [12, 36]],
    checkoutGst: [[5, 10], [12, 36]]
  });
});

test('#1002 invoice applies SAVE10 before GST', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 600, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Sunflower oil', price: 200, qty: 2, hsn: '1512', gstRate: 5 }
    ]
  };

  assert.deepEqual(figuresFor(order), {
    invoiceSummary: { subtotal: 1000, discount: 100, tax: 45, cgst: 22.5, sgst: 22.5, total: 945 },
    checkoutSummary: { subtotal: 1000, discount: 100, tax: 45, cgst: 22.5, sgst: 22.5, total: 945 },
    invoiceGst: [[5, 27], [5, 18]],
    checkoutGst: [[5, 27], [5, 18]]
  });
});

test('#1004 invoice applies the SAVE10 cap on 2240', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [{ name: 'Groundnut oil', price: 1120, qty: 2, hsn: '1508', gstRate: 5 }]
  };

  assert.deepEqual(figuresFor(order), {
    invoiceSummary: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 },
    checkoutSummary: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 },
    invoiceGst: [[5, 104.5]],
    checkoutGst: [[5, 104.5]]
  });
});

test('CURRENT BEHAVIOUR: #1008 invoice and checkout agree at 18% without a coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', price: 400, qty: 1, hsn: '0902' },
      { name: 'Syrup', price: 150, qty: 2, hsn: '2106', gstRate: 18 }
    ]
  };

  assert.deepEqual(figuresFor(order), {
    invoiceSummary: { subtotal: 700, discount: 0, tax: 126, cgst: 63, sgst: 63, total: 826 },
    checkoutSummary: { subtotal: 700, discount: 0, tax: 126, cgst: 63, sgst: 63, total: 826 },
    invoiceGst: [[18, 72], [18, 54]],
    checkoutGst: [[18, 72], [18, 54]]
  });
});

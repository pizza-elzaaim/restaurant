SELECT
  o.order_id,
  o.created_at,
  o.status,
  o.customer_name,
  o.customer_phone,
  o.fulfillment,
  o.delivery_address,
  o.note,
  o.subtotal,
  o.delivery_fee,
  o.total,
  o.currency,
  i.product_name,
  i.size,
  i.quantity,
  i.unit_price,
  i.line_total
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.order_id
ORDER BY o.created_at DESC
LIMIT 100;

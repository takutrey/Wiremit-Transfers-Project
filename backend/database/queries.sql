-- 1. PENDING transfers older than one hour, including customer and recipient names.
SELECT t.id, t.amount, t.fee, t.total, t.status, t.created_at,
       c.name AS customer_name, r.name AS recipient_name
FROM transfers t
JOIN customers c ON c.id = t.customer_id
JOIN recipients r ON r.id = t.recipient_id
WHERE t.status = 'PENDING'
  AND t.created_at < CURRENT_TIMESTAMP - INTERVAL '1 hour'
ORDER BY t.created_at ASC;

-- 2. Total transfer amounts and fees per customer for the current month.
SELECT c.id, c.name,
       COALESCE(SUM(t.amount), 0) AS total_amount,
       COALESCE(SUM(t.fee), 0) AS total_fees
FROM customers c
LEFT JOIN transfers t
  ON t.customer_id = c.id
 AND t.created_at >= date_trunc('month', CURRENT_TIMESTAMP)
 AND t.created_at < date_trunc('month', CURRENT_TIMESTAMP) + INTERVAL '1 month'
GROUP BY c.id, c.name
ORDER BY total_amount DESC;

-- 3. Customers who have never sent a transfer.
SELECT c.id, c.name, c.email
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM transfers t WHERE t.customer_id = c.id
)
ORDER BY c.name;

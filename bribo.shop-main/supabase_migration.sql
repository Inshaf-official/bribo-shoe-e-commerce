-- BRIBO.SHOP — Orders Table Schema Migration
-- Run this in your Supabase SQL editor (https://app.supabase.com → SQL Editor)

-- Add new shipping/tracking/whatsapp fields if they don't exist
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS tracking_id        text,
  ADD COLUMN IF NOT EXISTS courier_name       text,
  ADD COLUMN IF NOT EXISTS estimated_delivery text,
  ADD COLUMN IF NOT EXISTS shipment_status    text,
  ADD COLUMN IF NOT EXISTS whatsapp_confirmed boolean DEFAULT false;

-- Migrate old status values to new status system (no more Pending / COD)
UPDATE orders SET status = 'Awaiting WhatsApp Confirmation' WHERE status IN ('Pending', 'Pending Confirmation');
UPDATE orders SET payment_method = 'WhatsApp Confirmation'  WHERE payment_method = 'Cash on Delivery' OR payment_method IS NULL;

-- Enable Realtime on orders table (run once)
-- In Supabase Dashboard: Database → Replication → enable orders table
-- Or via SQL:
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

-- Valid status values for reference:
-- 'Awaiting WhatsApp Confirmation'
-- 'Confirmed'
-- 'Packed'
-- 'Shipped'
-- 'Out for Delivery'
-- 'Delivered'
-- 'Cancelled'

-- Verify columns
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'orders'
ORDER BY ordinal_position;

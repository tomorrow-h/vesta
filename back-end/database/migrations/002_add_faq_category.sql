ALTER TABLE faqs
    ADD COLUMN category ENUM('product', 'order', 'shipping', 'warranty') NOT NULL DEFAULT 'product' AFTER id;

CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
CREATE TYPE payment_method AS ENUM ('cash', 'online');

CREATE TABLE platform_settings (
    id INT PRIMARY KEY DEFAULT 1,
    commission_rate NUMERIC(4,2) NOT NULL DEFAULT 0.20,
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO platform_settings (id, commission_rate) VALUES (1, 0.20);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    amount NUMERIC(10,2) NOT NULL,
    commission_rate NUMERIC(4,2) NOT NULL,
    rider_earnings NUMERIC(10,2) NOT NULL,
    platform_fee NUMERIC(10,2) NOT NULL,
    method payment_method NOT NULL,
    status payment_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    balance NUMERIC(10,2) NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE bookings ADD COLUMN payment_method payment_method NOT NULL DEFAULT 'cash';

CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_wallets_user_id ON wallets(user_id);

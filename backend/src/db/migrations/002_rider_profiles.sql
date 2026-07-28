CREATE TABLE rider_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    license_number VARCHAR(100),
    license_doc_url TEXT,
    government_id_url TEXT,
    vehicle_plate VARCHAR(20),
    vehicle_model VARCHAR(100),
    vehicle_dic_url TEXT,
    approval_status VARCHAR(20) DEFAULT 'pending',
    is_online BOOLEAN DEFAULT FALSE,
    rating_avg NUMERIC(3,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_rider_profiles_user_id ON rider_profiles(user_id);

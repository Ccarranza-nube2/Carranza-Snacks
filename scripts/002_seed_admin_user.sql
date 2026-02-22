-- Insert default admin user
-- Password: admin123 (hashed with simple algorithm)
INSERT INTO public.users (username, password_hash, role, name)
VALUES ('admin', 'admin123_hashed', 'admin', 'Administrador')
ON CONFLICT (username) DO NOTHING;

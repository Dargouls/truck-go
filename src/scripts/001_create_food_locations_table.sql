-- Creating table for food locations with RLS enabled
CREATE TABLE IF NOT EXISTS public.food_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  address TEXT,
  cuisine_type TEXT,
  rating DECIMAL(2,1) CHECK (rating >= 0 AND rating <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.food_locations ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (since this is a simple demo)
CREATE POLICY "Allow public to view food locations" ON public.food_locations FOR SELECT USING (true);
CREATE POLICY "Allow public to insert food locations" ON public.food_locations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public to update food locations" ON public.food_locations FOR UPDATE USING (true);
CREATE POLICY "Allow public to delete food locations" ON public.food_locations FOR DELETE USING (true);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_food_locations_updated_at BEFORE UPDATE
    ON public.food_locations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

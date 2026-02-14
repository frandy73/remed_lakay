-- 1. KREYE BUCKET LA (Si w pa t fè l nan UI a)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('plant-photos', 'plant-photos', true)
ON CONFLICT (id) DO NOTHING;

-- 2. PÈMÈT TOUT MOUN WÈ FOTO YO
CREATE POLICY "Tout moun ka wè foto" ON storage.objects
FOR SELECT USING (bucket_id = 'plant-photos');

-- 3. PÈMÈT ADMIN SÈLMAN TRANSMÈT FOTO
CREATE POLICY "Admin ka voye foto" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'plant-photos' 
  AND (auth.role() = 'authenticated')
);

-- 4. PÈMÈT ADMIN MODIYE FOTO
CREATE POLICY "Admin ka chanje foto" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'plant-photos' 
  AND (auth.role() = 'authenticated')
);

-- 5. PÈMÈT ADMIN EFESE FOTO
CREATE POLICY "Admin ka detwi foto" ON storage.objects
FOR DELETE USING (
  bucket_id = 'plant-photos' 
  AND (auth.role() = 'authenticated')
);

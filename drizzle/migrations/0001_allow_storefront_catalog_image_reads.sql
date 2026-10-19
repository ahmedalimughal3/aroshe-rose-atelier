GRANT SELECT ON storage.objects TO anon, authenticated;
CREATE POLICY "Storefront catalog images" ON storage.objects FOR SELECT TO anon,authenticated USING(bucket_id='catalog');
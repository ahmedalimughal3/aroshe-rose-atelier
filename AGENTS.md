# Storefront architecture
- Keep the catalog and collection filtering in the shared product module so all storefront views use the same dress data.
- Use CDN asset pointers for uploaded brand media; keep image-tool editorial derivatives imported as project images to preserve the asset workflow.
- This stage is frontend-only: keep enquiries honest and do not simulate sent messages, payments, admin access, or video uploads.
- Use semantic global theme tokens and the shared Button component for new controls to keep the brand presentation consistent.
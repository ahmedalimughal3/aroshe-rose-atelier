# Storefront architecture
- Use a shared Cloud-backed catalog provider and product mapping/filtering module for every storefront view; no hardcoded fallback on failed live queries.
- Use CDN asset pointers for uploaded brand media; keep image-tool editorial derivatives imported as project images to preserve the asset workflow.
- Protect catalog writes with database role checks and aal2 MFA, not client guards; bootstrap the initial administrator only after the designated email is verified.
- Use managed Auth for password hashing, email OTP and TOTP; never embed administrator credentials in source or emulate cookie security in the SPA.
- Use deploy-portable media URLs and Vercel SPA rewrites; uploaded catalog images use managed Storage.
- Keep enquiries honest and do not simulate sent messages, payments, or video uploads.
- Use semantic global theme tokens and the shared Button component for new controls to keep the brand presentation consistent.
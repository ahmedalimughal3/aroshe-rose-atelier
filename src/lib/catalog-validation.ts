import { z } from 'zod';
export const taxonomySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(2000),
  image: z.string().max(2000),
  active: z.boolean(),
});
export const productSchema = z.object({
  name: z.string().trim().min(1).max(150),
  slug: z.string().min(1).max(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  price: z.coerce.number().min(0).max(9999999999),
  image: z.string().min(1).max(2000),
  detail_image: z.string().max(2000),
  description: z.string().max(5000),
  category_id: z.string().uuid().nullable(),
  brand_id: z.string().uuid().nullable(),
  active: z.boolean(), featured: z.boolean(), sold_out: z.boolean(),
});
export function mayManageCatalog(role: string | null, assurance: string | null) {
  return role === 'admin' && assurance === 'aal2';
}
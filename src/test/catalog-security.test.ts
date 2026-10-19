import { describe,it,expect } from 'vitest';
import { mayManageCatalog,productSchema } from '@/lib/catalog-validation';
import { portableMedia } from '@/lib/media';
describe('Store permissions',()=>{
 it('requires administrator role',()=>expect(mayManageCatalog('user','aal2')).toBe(false));
 it('requires admin second factor',()=>{expect(mayManageCatalog('admin','aal1')).toBe(false);expect(mayManageCatalog('admin','aal2')).toBe(true);});
 it('rejects negative product prices',()=>{expect(productSchema.shape.price.safeParse(-1).success).toBe(false);expect(productSchema.shape.price.safeParse(5000).success).toBe(true);});
 it('serves Lovable media from its origin on Vercel',()=>expect(portableMedia('/__l5e/assets-v1/example/image.jpg')).toBe('https://aroshe-rose-atelier.lovable.app/__l5e/assets-v1/example/image.jpg'));
});
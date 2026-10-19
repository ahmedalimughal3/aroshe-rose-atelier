import { createContext, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Product } from '@/data/products';
import { catalogPath, portableMedia } from '@/lib/media';

export interface Taxonomy { id: string; name: string; description: string; image: string; active: boolean }
interface Catalog { products: Product[]; categories: Taxonomy[]; brands: Taxonomy[]; loading: boolean; error: string | null }
const Context = createContext<Catalog>({products:[], categories:[], brands:[], loading:true, error:null});
export async function resolveMedia(url: string) {
  const path = catalogPath(url);
  if (!path) return portableMedia(url);
  const { data, error } = await supabase.storage.from('catalog').createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}
export function CatalogProvider({children}: {children: React.ReactNode}) {
  const query = useQuery({ queryKey:['catalog'], staleTime:60000, refetchInterval: 1800000, queryFn: async () => {
    const [p,c,b] = await Promise.all([
      supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false}),
      supabase.from('categories').select('*').eq('active',true).order('name'),
      supabase.from('brands').select('*').eq('active',true).order('name'),
    ]);
    if (p.error || c.error || b.error) throw p.error || c.error || b.error;
    const categories = await Promise.all((c.data || []).map(async row=>({...row,image:await resolveMedia(row.image)})));
    const brands = await Promise.all((b.data || []).map(async row=>({...row,image:await resolveMedia(row.image)})));
    const products: Product[] = await Promise.all((p.data || []).map(async row=>({
      id:row.id, slug:row.slug,name:row.name,price:Number(row.price),description:row.description,
      image:await resolveMedia(row.image),detailImage:row.detail_image ? await resolveMedia(row.detail_image) : undefined,
      category:categories.find(x=>x.id===row.category_id)?.name || 'Unstitched',
      brand:brands.find(x=>x.id===row.brand_id)?.name || 'AROSHE',featured:row.featured,
      badge:row.sold_out ? 'sold-out' as const : undefined,
    })));
    return {products,categories,brands};
  }});
  return <Context.Provider value={{products:query.data?.products || [],categories:query.data?.categories || [],brands:query.data?.brands || [],loading:query.isLoading,error:query.error?.message || null}}>{children}</Context.Provider>;
}
export const useCatalog = () => useContext(Context);
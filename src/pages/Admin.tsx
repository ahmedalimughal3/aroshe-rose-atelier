import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { resolveMedia } from '@/context/CatalogContext';
import { productSchema, taxonomySchema } from '@/lib/catalog-validation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import type { z } from 'zod';

interface AdminProduct {
  id: string; slug: string; name: string; price: number; image: string; detail_image: string;
  description: string; category_id: string | null; brand_id: string | null;
  active: boolean; featured: boolean; sold_out: boolean;
}
interface TaxonomyRow { id: string; name: string; description: string; image: string; active: boolean }

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function slugify(name: string) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

async function uploadCatalogImage(file: File, folder: string): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Please choose a JPG, PNG or WebP image.');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Image must be smaller than 8 MB.');
  const ext = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('catalog').upload(path, file, { contentType: file.type });
  if (error) throw error;
  return `catalog:${path}`;
}

function Thumb({ url, className }: { url: string; className?: string }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let ok = true;
    if (!url) { setSrc(undefined); return; }
    resolveMedia(url).then(u => { if (ok) setSrc(u); }).catch(() => { if (ok) setSrc(undefined); });
    return () => { ok = false; };
  }, [url]);
  if (!src) return <div className={className} aria-hidden />;
  return <img src={src} alt="" className={className} loading="lazy" />;
}

function MediaField({ label, value, onChange, required }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <Label>{label}{required ? '' : ' (optional)'}</Label>
      <div className="flex items-center gap-3 mt-1">
        <Thumb url={value} className="w-16 h-16 rounded-md object-cover bg-muted shrink-0" />
        <div className="min-w-0">
          <Input
            type="file"
            accept={IMAGE_TYPES.join(',')}
            disabled={busy}
            className="max-w-xs text-xs"
            onChange={async e => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              setBusy(true);
              try { onChange(await uploadCatalogImage(file, 'uploads')); }
              catch (err) { toast({ title: 'Upload failed', description: err instanceof Error ? err.message : 'Try another image.', variant: 'destructive' }); }
              setBusy(false);
            }}
          />
          {busy && <p className="text-xs text-muted-foreground mt-1">Uploading…</p>}
          {value && !busy && <p className="text-xs text-muted-foreground mt-1 truncate max-w-xs">Image saved.</p>}
        </div>
      </div>
    </div>
  );
}

function zodMessage(err: unknown) {
  if (err && typeof err === 'object' && 'issues' in err) {
    const issues = (err as z.ZodError).issues;
    return issues[0] ? `${issues[0].path.join('.') || 'Field'}: ${issues[0].message}` : 'Please check the form.';
  }
  return err instanceof Error ? err.message : 'Something went wrong.';
}

function ProductForm({ row, categories, brands, onDone, onCancel }:
  { row: AdminProduct | null; categories: TaxonomyRow[]; brands: TaxonomyRow[]; onDone: () => void; onCancel: () => void }) {
  const [form, setForm] = useState<AdminProduct>(row || {
    id: '', slug: '', name: '', price: 0, image: '', detail_image: '', description: '',
    category_id: null, brand_id: null, active: true, featured: false, sold_out: false,
  });
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) => setForm(f => ({ ...f, [key]: value }));
  const isNew = !row;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const slug = form.slug || slugify(form.name);
      const parsed = productSchema.parse({ ...form, slug, price: form.price, image: form.image });
      const data = {
        name: parsed.name ?? form.name, slug: parsed.slug ?? slug, price: parsed.price ?? 0,
        image: parsed.image ?? form.image, detail_image: parsed.detail_image ?? '',
        description: parsed.description ?? '', category_id: parsed.category_id ?? null, brand_id: parsed.brand_id ?? null,
        active: parsed.active ?? true, featured: parsed.featured ?? false, sold_out: parsed.sold_out ?? false,
      };
      const { error } = isNew
        ? await supabase.from('products').insert(data)
        : await supabase.from('products').update(data).eq('id', row!.id);
      if (error) throw error;
      toast({ title: isNew ? 'Product added' : 'Product updated' });
      onDone();
    } catch (err) {
      toast({ title: 'Could not save the product', description: zodMessage(err), variant: 'destructive' });
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={save} className="border border-border rounded-xl p-5 md:p-6 space-y-5 bg-card">
      <div className="flex items-center justify-between"><h3 className="brand-font text-2xl">{isNew ? 'Add a product' : 'Edit product'}</h3><Button type="button" variant="ghost" size="icon" onClick={onCancel} aria-label="Close form"><X /></Button></div>
      <div className="grid md:grid-cols-2 gap-4">
        <div><Label htmlFor="product-name">Name</Label><Input id="product-name" required maxLength={150} value={form.name} onChange={e => set('name', e.target.value)} /></div>
        <div><Label htmlFor="product-price">Price (PKR, 0 = price on request)</Label><Input id="product-price" type="number" min={0} max={9999999999} step="0.01" value={form.price} onChange={e => set('price', Number(e.target.value))} /></div>
      </div>
      <MediaField label="Main image" value={form.image} onChange={v => set('image', v)} required />
      <MediaField label="Detail image" value={form.detail_image} onChange={v => set('detail_image', v)} />
      <div><Label htmlFor="product-description">Description</Label><Textarea id="product-description" maxLength={5000} rows={4} value={form.description} onChange={e => set('description', e.target.value)} /></div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="product-category">Category</Label>
          <select id="product-category" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.category_id || ''} onChange={e => set('category_id', e.target.value || null)}>
            <option value="">None</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <Label htmlFor="product-brand">Brand</Label>
          <select id="product-brand" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.brand_id || ''} onChange={e => set('brand_id', e.target.value || null)}>
            <option value="">AROSHE</option>
            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        {([['active', 'Visible in shop'], ['featured', 'Featured on home'], ['sold_out', 'Sold out']] as const).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2"><input type="checkbox" checked={form[key]} onChange={e => set(key, e.target.checked)} />{label}</label>
        ))}
      </div>
      <div className="flex gap-3"><Button disabled={busy}>{busy ? 'Saving…' : isNew ? 'Add product' : 'Save changes'}</Button><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button></div>
    </form>
  );
}

function TaxonomyForm({ table, row, onDone, onCancel }: { table: 'categories' | 'brands'; row: TaxonomyRow | null; onDone: () => void; onCancel: () => void }) {
  const label = table === 'categories' ? 'category' : 'brand';
  const [form, setForm] = useState<TaxonomyRow>(row || { id: '', name: '', description: '', image: '', active: true });
  const [busy, setBusy] = useState(false);
  const isNew = !row;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const parsed = taxonomySchema.parse(form);
      const data = { name: parsed.name ?? form.name, description: parsed.description ?? '', image: parsed.image ?? '', active: parsed.active ?? true };
      const { error } = isNew ? await supabase.from(table).insert(data) : await supabase.from(table).update(data).eq('id', row!.id);
      if (error) throw error;
      toast({ title: `${label === 'category' ? 'Category' : 'Brand'} ${isNew ? 'added' : 'updated'}` });
      onDone();
    } catch (err) {
      toast({ title: `Could not save the ${label}`, description: zodMessage(err), variant: 'destructive' });
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={save} className="border border-border rounded-xl p-5 md:p-6 space-y-5 bg-card">
      <div className="flex items-center justify-between"><h3 className="brand-font text-2xl">{isNew ? `Add a ${label}` : `Edit ${label}`}</h3><Button type="button" variant="ghost" size="icon" onClick={onCancel} aria-label="Close form"><X /></Button></div>
      <div><Label htmlFor={`${table}-name`}>Name</Label><Input id={`${table}-name`} required maxLength={100} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
      <MediaField label="Image" value={form.image} onChange={v => setForm(f => ({ ...f, image: v }))} />
      <div><Label htmlFor={`${table}-description`}>Description</Label><Textarea id={`${table}-description`} maxLength={2000} rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />Visible to shoppers</label>
      <div className="flex gap-3"><Button disabled={busy}>{busy ? 'Saving…' : isNew ? 'Add' : 'Save changes'}</Button><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button></div>
    </form>
  );
}

function useAdminRows(table: 'products' | 'categories' | 'brands') {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['admin', table],
    queryFn: async () => {
      const order = table === 'products' ? { col: 'created_at', asc: false } : { col: 'name', asc: true };
      const { data, error } = await supabase.from(table).select('*').order(order.col, { ascending: order.asc });
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => { client.invalidateQueries({ queryKey: ['admin', table] }); client.invalidateQueries({ queryKey: ['catalog'] }); };
  return { rows: (query.data || []) as AdminProduct[] | TaxonomyRow[], refresh, loading: query.isLoading, error: query.error?.message || null };
}

export default function Admin() {
  const { user, loading, canManage } = useAuth();
  const [tab, setTab] = useState<'products' | 'categories' | 'brands'>('products');
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null | undefined>(undefined);
  const [editingTaxonomy, setEditingTaxonomy] = useState<{ table: 'categories' | 'brands'; row: TaxonomyRow | null } | null>(null);
  const products = useAdminRows('products');
  const categories = useAdminRows('categories');
  const brands = useAdminRows('brands');

  if (loading) return <p className="site-width py-16 text-muted-foreground">Loading admin…</p>;
  if (!user) return <Navigate to="/login?admin=1" replace />;
  if (!canManage) return <Navigate to="/admin/mfa" replace />;

  async function removeRow(table: 'products' | 'categories' | 'brands', id: string, name: string) {
    if (!window.confirm(`Delete “${name}” permanently?`)) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) { toast({ title: 'Could not delete', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Deleted' });
    const refresh = table === 'products' ? products.refresh : table === 'categories' ? categories.refresh : brands.refresh;
    refresh();
  }

  const taxonomyRows = (t: 'categories' | 'brands') => (t === 'categories' ? categories : brands).rows as TaxonomyRow[];
  const taxonomyState = (t: 'categories' | 'brands') => (t === 'categories' ? categories : brands);
  const catName = (id: string | null) => taxonomyRows('categories').find(c => c.id === id)?.name || '—';
  const brandName = (id: string | null) => taxonomyRows('brands').find(b => b.id === id)?.name || 'AROSHE';

  return (
    <section className="site-width py-10 md:py-14">
      <p className="eyebrow mb-2">AROSHE ADMIN</p>
      <h1 className="brand-font text-4xl md:text-5xl mb-6">Store manager</h1>
      <div className="flex gap-2 mb-8 flex-wrap" role="tablist" aria-label="Admin sections">
        {([['products', 'Products'], ['categories', 'Categories'], ['brands', 'Brands']] as const).map(([key, label]) => (
          <Button key={key} variant={tab === key ? 'default' : 'outline'} size="sm" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>{label}</Button>
        ))}
      </div>

      {tab === 'products' && (
        <div className="space-y-6">
          {editingProduct !== null && <ProductForm row={editingProduct ?? null} categories={taxonomyRows('categories')} brands={taxonomyRows('brands')} onDone={() => { setEditingProduct(undefined); products.refresh(); }} onCancel={() => setEditingProduct(undefined)} />}
          {editingProduct === null && <Button variant="outline" onClick={() => setEditingProduct(undefined)}><Plus /> New product</Button>}
          <div className="grid gap-4">
            {products.loading && <p className="text-sm text-muted-foreground">Loading products…</p>}
            {products.error && <p role="alert" className="text-sm text-destructive">{products.error}</p>}
            {(products.rows as AdminProduct[]).map(p => (
              <article key={p.id} className="flex items-center gap-4 border border-border rounded-xl p-3 bg-card">
                <Thumb url={p.image} className="w-16 h-16 rounded-md object-cover bg-muted shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.price > 0 ? `Rs ${p.price.toLocaleString()}` : 'Price on request'} · {catName(p.category_id)} · {brandName(p.brand_id)}</p>
                  <p className="text-xs mt-1 flex flex-wrap gap-2">{!p.active && <span className="text-destructive">Hidden</span>}{p.featured && <span className="text-muted-foreground">Featured</span>}{p.sold_out && <span className="text-muted-foreground">Sold out</span>}{p.active && !p.featured && !p.sold_out && <span className="text-muted-foreground">Live</span>}</p>
                </div>
                <Button variant="outline" size="icon" aria-label={`Edit ${p.name}`} onClick={() => setEditingProduct(p)}><Pencil /></Button>
                <Button variant="ghost" size="icon" aria-label={`Delete ${p.name}`} onClick={() => removeRow('products', p.id, p.name)}><Trash2 /></Button>
              </article>
            ))}
            {!products.loading && products.rows.length === 0 && <p className="text-sm text-muted-foreground">No products yet — add your first suit.</p>}
          </div>
          {editingProduct === undefined && <Button onClick={() => setEditingProduct(null)}><Plus /> Add product</Button>}
        </div>
      )}

      {tab !== 'products' && (
        <div className="space-y-6">
          {editingTaxonomy && editingTaxonomy.table === tab && <TaxonomyForm table={tab} row={editingTaxonomy.row} onDone={() => { setEditingTaxonomy(null); taxonomyState(tab).refresh(); }} onCancel={() => setEditingTaxonomy(null)} />}
          {(!editingTaxonomy || editingTaxonomy.table !== tab) && <Button onClick={() => setEditingTaxonomy({ table: tab, row: null })}><Plus /> Add {tab === 'categories' ? 'category' : 'brand'}</Button>}
          <div className="grid gap-4">
            {taxonomyState(tab).loading && <p className="text-sm text-muted-foreground">Loading…</p>}
            {taxonomyState(tab).error && <p role="alert" className="text-sm text-destructive">{taxonomyState(tab).error}</p>}
            {taxonomyRows(tab).map(t => (
              <article key={t.id} className="flex items-center gap-4 border border-border rounded-xl p-3 bg-card">
                <Thumb url={t.image} className="w-16 h-16 rounded-md object-cover bg-muted shrink-0" />
                <div className="min-w-0 flex-1"><p className="font-medium truncate">{t.name}</p><p className="text-xs text-muted-foreground">{t.active ? 'Visible to shoppers' : 'Hidden'}</p></div>
                <Button variant="outline" size="icon" aria-label={`Edit ${t.name}`} onClick={() => setEditingTaxonomy({ table: tab, row: t })}><Pencil /></Button>
                <Button variant="ghost" size="icon" aria-label={`Delete ${t.name}`} onClick={() => removeRow(tab, t.id, t.name)}><Trash2 /></Button>
              </article>
            ))}
            {!taxonomyState(tab).loading && taxonomyRows(tab).length === 0 && <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
          </div>
        </div>
      )}
    </section>
  );
}

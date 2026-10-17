import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '@/data/products';
export default function ProductCard({product}:{product:Product}) {
 return <Link to={`/product/${product.slug}`} className="group block min-w-0"><div className="relative overflow-hidden bg-secondary aspect-[3/4]"><img src={product.image} alt={`${product.name} unstitched suit`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" loading="lazy"/><span className="absolute top-3 left-3 bg-background/95 text-primary px-2 py-1 text-[9px]">NEW ARRIVAL</span><span className="absolute bottom-3 right-3 bg-background p-2 transition-transform group-hover:-translate-y-1"><ArrowUpRight className="w-4 h-4"/></span></div><p className="text-[10px] text-muted-foreground mt-4 mb-1">AROSHE EDIT / {product.category.toUpperCase()}</p><h3 className="brand-font text-xl md:text-2xl">{product.name}</h3><p className="text-xs text-primary mt-2">Price on request <span className="text-muted-foreground">· Unstitched</span></p></Link>;
}

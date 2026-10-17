import lavender from '@/assets/aroshe/845178054_18115233739985436_6024532375422444005_n.webp.asset.json';
import green from '@/assets/aroshe/847665541_18115627447985436_320031752055666353_n.webp.asset.json';
import blue from '@/assets/aroshe/846667674_18115683607985436_6460382301404764399_n.webp.asset.json';
import yellow from '@/assets/aroshe/845100527_18115458775985436_5139945836861128945_n.webp.asset.json';
import midnight from '@/assets/aroshe/843494943_18115406707985436_5803458562718139470_n.webp.asset.json';
import bloom from '@/assets/aroshe/849663537_18115912222985436_7025882812879283181_n.webp.asset.json';
import detail from '@/assets/aroshe/989c9c55-19c1-47c5-a0c4-20cfc418ccfc.webp.asset.json';
export interface Product { slug: string; name: string; price: number; originalPrice?: number; image: string; detailImage?: string; description: string; category: string; badge?: 'sale' | 'sold-out'; availability?: string; }
export const products: Product[] = [
 {slug:'lavender-bloom',name:'Lavender Bloom',image:lavender.url,detailImage:detail.url,category:'Florals',price:0,description:'A soft lavender palette with blooming floral prints and beautifully detailed borders. Curated unstitched fabric, ready to become your own signature silhouette.'},
 {slug:'green-elegance',name:'Green Elegance',image:green.url,category:'Everyday',price:0,description:'A graceful sage-green suit with intricate botanical detailing. A fresh addition to your unstitched wardrobe, selected by AROSHE.'},
 {slug:'royal-blue',name:'Royal Blue',image:blue.url,category:'Everyday',price:0,description:'A striking blue palette with delicate printed details. Curated unstitched fabric for a look that is distinctly yours.'},
 {slug:'golden-florals',name:'Golden Florals',image:yellow.url,category:'Florals',price:0,description:'Sunshine-yellow florals paired with contrasting green accents. A beautifully coordinated unstitched suit from the AROSHE edit.'},
 {slug:'midnight-elegance',name:'Midnight Elegance',image:midnight.url,category:'Evening',price:0,description:'A rich dark palette with refined printed detailing. An elegant unstitched selection for your evening wardrobe.'},
 {slug:'midnight-bloom',name:'Midnight Bloom',image:bloom.url,category:'Evening',price:0,description:'Deep tones meet delicate floral accents in this unstitched suit. Selected for an expressive, elegant finish.'},
];
export const featuredProducts = products.slice(0,4);
export const categories = ['All','Florals','Everyday','Evening'] as const;
export function filterProducts(category: string, query = '') { return products.filter(p => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase())); }
export function getProductBySlug(slug: string) { return products.find(p => p.slug === slug); }
export function getRelatedProducts(slug: string, count = 3) { return products.filter(p => p.slug !== slug).slice(0,count); }

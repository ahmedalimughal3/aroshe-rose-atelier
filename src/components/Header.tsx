import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search, ArrowUpRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/aroshe/815250238_18108362725985436_9137656031634648305_n.jpg.asset.json';
const links = [{to:'/shop',label:'New arrivals'},{to:'/shop?category=Florals',label:'Unstitched'},{to:'/about',label:'Our story'},{to:'/contact',label:'Contact'}];
export default function Header() {
 const {totalItems}=useCart(); const {pathname}=useLocation(); const navigate=useNavigate();
 const [open,setOpen]=useState(false); const [search,setSearch]=useState(false); const [query,setQuery]=useState('');
 useEffect(()=>{setOpen(false);setSearch(false);},[pathname]);
 return <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md">
  <div className="announcement flex justify-center items-center gap-2 py-2 px-4 text-[10px] md:text-xs bg-primary text-primary-foreground">MULTIPLE BRANDS <span className="opacity-50">✦</span> ONE SIGNATURE <span className="hidden sm:inline opacity-50 mx-3">|</span><span className="hidden sm:inline">Nationwide delivery</span><ArrowUpRight className="w-3 h-3"/></div>
  <div className="site-width h-[82px] flex justify-between items-center gap-4">
   <nav className="hidden lg:flex items-center gap-7 flex-1">{links.slice(0,2).map(l=><Button key={l.label} variant="link" asChild className="p-0 h-auto text-xs text-foreground font-normal"><Link to={l.to}>{l.label}</Link></Button>)}</nav>
   <Button variant="ghost" size="icon" onClick={()=>setOpen(!open)} aria-label="Toggle menu" aria-expanded={open} className="lg:hidden">{open?<X/>:<Menu/>}</Button>
   <Link to="/" aria-label="AROSHE home" className="flex items-center gap-2"><img src={logo.url} alt="Aroshe" className="w-14 h-14 rounded-full"/><div className="text-center"><span className="brand-font text-3xl md:text-4xl text-primary">AROSHE</span><span className="block text-[8px] text-muted-foreground">MULTI-BRAND FASHION</span></div></Link>
   <div className="flex-1 flex justify-end items-center gap-2 md:gap-5"><nav className="hidden lg:flex gap-7 mr-4">{links.slice(2).map(l=><Button key={l.label} variant="link" asChild className="p-0 h-auto text-xs text-foreground font-normal"><Link to={l.to}>{l.label}</Link></Button>)}</nav><Button variant="ghost" size="icon" aria-label="Search" onClick={()=>setSearch(!search)}><Search/></Button><Button variant="ghost" size="icon" asChild className="relative"><Link to="/cart" aria-label="Shopping bag"><ShoppingBag/>{totalItems>0&&<span className="absolute top-0 right-0 rounded-full w-4 h-4 text-[9px] bg-primary text-primary-foreground flex justify-center items-center">{totalItems}</span>}</Link></Button></div>
  </div>
  {open&&<nav className="lg:hidden border-t border-border px-6 py-5 grid gap-4">{links.map(l=><Link key={l.label} to={l.to} onClick={()=>setOpen(false)} className="text-sm">{l.label}</Link>)}</nav>}
  {search&&<form onSubmit={e=>{e.preventDefault();navigate(`/shop?q=${encodeURIComponent(query)}`);setSearch(false);}} className="site-width py-4 flex gap-3 border-t border-border"><input autoFocus aria-label="Search dresses" placeholder="Search the collection…" value={query} onChange={e=>setQuery(e.target.value)} className="flex-1 min-w-0 bg-transparent outline-none text-sm"/><Button type="submit" size="sm">Search</Button><Button variant="ghost" size="icon" onClick={()=>setSearch(false)} aria-label="Close search"><X/></Button></form>}
 </header>;
}

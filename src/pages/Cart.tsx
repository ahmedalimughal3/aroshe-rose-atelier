import { Link } from "react-router-dom";
import { MessageCircle, X, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import QuantitySelector from "@/components/QuantitySelector";
import { Button } from "@/components/ui/button";
import { formatPKR, orderTotal, whatsappOrderUrl } from "@/lib/whatsapp";

export default function Cart() {
  const { items, updateQuantity, removeItem, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <section className="site-width py-20 md:py-28 text-center">
        <ShoppingBag className="w-10 h-10 mx-auto text-primary mb-5" />
        <h1 className="brand-font text-4xl mb-3">Your bag is empty</h1>
        <p className="text-sm text-muted-foreground mb-8">Discover our curated unstitched suits.</p>
        <Button asChild size="lg"><Link to="/shop">Continue shopping</Link></Button>
      </section>
    );
  }

  const total = orderTotal(items);

  return (
    <section className="site-width py-12 md:py-20">
      <p className="eyebrow mb-3">YOUR SELECTION</p>
      <h1 className="brand-font text-4xl md:text-5xl mb-10">Shopping bag</h1>
      <div className="grid lg:grid-cols-[1fr_380px] gap-10 lg:gap-14 items-start">
        <div className="divide-y divide-border border-y border-border">
          {items.map(item => (
            <div key={item.slug} className="flex gap-4 md:gap-6 py-6">
              <Link to={`/product/${item.slug}`} className="shrink-0">
                <img src={item.image} alt={item.name} className="w-20 h-28 md:w-24 md:h-32 object-cover bg-warm-bg" />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <h3 className="brand-font text-xl md:text-2xl truncate">{item.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{item.price > 0 ? formatPKR(item.price) : "Price on request"} · Unstitched</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeItem(item.slug)} aria-label={`Remove ${item.name}`}><X /></Button>
                </div>
                <div className="mt-4"><QuantitySelector quantity={item.quantity} onChange={q => updateQuantity(item.slug, q)} /></div>
              </div>
            </div>
          ))}
        </div>
        <aside className="bg-secondary/60 p-6 md:p-8 lg:sticky lg:top-32">
          <h2 className="brand-font text-2xl mb-6">Order summary</h2>
          <div className="flex justify-between text-sm mb-3"><span className="text-muted-foreground">Items</span><span>{totalItems}</span></div>
          <div className="flex justify-between text-sm border-t border-border pt-4 mb-6"><span>Total</span><span className="font-medium">{total === null ? "Confirmed on WhatsApp" : formatPKR(total)}</span></div>
          <Button asChild size="lg" className="w-full h-12 bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90">
            <a href={whatsappOrderUrl(items)} target="_blank" rel="noopener noreferrer"><MessageCircle /> Order on WhatsApp</a>
          </Button>
          <p className="text-[11px] text-muted-foreground mt-4 leading-5">Opens WhatsApp with your dresses and total ready to send to AROSHE (+92 316 2047452). Your order is confirmed once our team replies.</p>
        </aside>
      </div>
    </section>
  );
}

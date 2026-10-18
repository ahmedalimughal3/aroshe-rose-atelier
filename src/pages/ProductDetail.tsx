import { useParams, Navigate, Link } from "react-router-dom";
import { useState } from "react";
import { getProductBySlug, getRelatedProducts } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import QuantitySelector from "@/components/QuantitySelector";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import { whatsappOrderUrl } from "@/lib/whatsapp";
import { MessageCircle } from "lucide-react";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProductBySlug(slug || "");
  const { addItem } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);

  if (!product) return <Navigate to="/shop" replace />;

  const related = getRelatedProducts(product.slug, 3);
  const isSoldOut = product.badge === "sold-out";

  const handleAddToCart = () => {
    if (isSoldOut) return;
    addItem({ slug: product.slug, name: product.name, price: product.price, image: product.image }, quantity);
    toast({
      title: "Added to cart",
      description: `${quantity}× ${product.name} added to your cart.`,
    });
    setQuantity(1);
  };

  return (
    <>
      <section className="site-width py-8">
        <nav className="text-sm text-muted-foreground mb-6">
          <Link to="/shop" className="hover:text-foreground transition-colors">Shop</Link>
          <span className="mx-2">›</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Image */}
          <div className="w-full aspect-[4/5] bg-warm-bg overflow-hidden">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover hero-photo" />
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <h1 className="brand-font text-3xl md:text-4xl font-normal text-foreground mb-4">{product.name}</h1>
            <p className="text-lg text-primary mb-6">Price on request</p>
            {product.availability && (
              <p className="text-sm text-accent font-medium mb-4">{product.availability}</p>
            )}
            <p className="text-sm text-primary mb-4">Curated unstitched suit · Premium packaging</p><p className="text-base leading-relaxed text-muted-foreground mb-8">{product.description}</p>

            {!isSoldOut ? (
              <div className="flex items-stretch gap-3">
                <QuantitySelector quantity={quantity} onChange={setQuantity} />
                <Button
                  onClick={handleAddToCart}
                  size="lg" className="flex-1 h-10"
                >
                  Add to bag
                </Button>
              </div>
            ) : (
              <Button
                disabled
                className="w-full py-3 bg-muted text-muted-foreground text-sm font-medium cursor-not-allowed"
              >
                Sold Out
              </Button>
            )}
            <Button asChild variant="outline" size="lg" className="mt-4 border-whatsapp text-whatsapp hover:bg-whatsapp hover:text-whatsapp-foreground"><a href={whatsappOrderUrl([{ name: product.name, price: product.price, quantity }])} target="_blank" rel="noopener noreferrer"><MessageCircle /> Order this on WhatsApp</a></Button>
          </div>
        </div>
        {product.detailImage && <img src={product.detailImage} alt={`${product.name} fabric details`} className="mt-10 w-full max-w-lg object-contain" />}
      </section>

      {related.length > 0 && (
        <section className="site-width py-16">
          <h2 className="brand-font text-3xl mb-8">You Might Also Like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
            {related.map(p => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
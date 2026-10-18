import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props { quantity: number; onChange: (q: number) => void; min?: number; max?: number; }

export default function QuantitySelector({ quantity, onChange, min = 1, max = 99 }: Props) {
  return (
    <div className="inline-flex items-center border border-border h-10">
      <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => onChange(Math.max(min, quantity - 1))} aria-label="Decrease quantity"><Minus /></Button>
      <span className="w-10 text-center text-sm" aria-live="polite">{quantity}</span>
      <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => onChange(Math.min(max, quantity + 1))} aria-label="Increase quantity"><Plus /></Button>
    </div>
  );
}

import { useCatalog } from '@/context/CatalogContext';
import { Button } from '@/components/ui/button';
import { useQueryClient } from '@tanstack/react-query';
export default function CatalogStatus() {
  const {loading,error} = useCatalog(); const client=useQueryClient();
  if(loading) return <p className="text-sm text-muted-foreground py-10 text-center" role="status">Loading the collection…</p>;
  if(error) return <div className="py-10 text-center" role="alert"><p className="text-muted-foreground mb-4">The collection is temporarily unavailable.</p><Button variant="outline" onClick={()=>client.invalidateQueries({queryKey:['catalog']})}>Try again</Button></div>;
  return null;
}
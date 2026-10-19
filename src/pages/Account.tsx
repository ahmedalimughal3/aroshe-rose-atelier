import { useEffect,useState } from 'react';
import { Link,Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
export default function Account(){
 const {user,loading,isAdmin}=useAuth();const [name,setName]=useState('');const [address,setAddress]=useState('');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 useEffect(()=>{if(!user)return;supabase.from('profiles').select('*').eq('id',user.id).single().then(({data,error})=>{if(error)setMessage(error.message);if(data){setName(data.display_name);setAddress(data.address);}});},[user]);
 if(loading)return <p className="site-width py-16">Loading your account…</p>;if(!user)return <Navigate to="/login" replace/>;
 return <section className="site-width py-16"><div className="max-w-lg mx-auto"><p className="eyebrow mb-3">YOUR AROSHE</p><h1 className="brand-font text-4xl mb-4">My account</h1><p className="text-muted-foreground text-sm mb-8 break-all">{user.email}</p><form className="space-y-5" onSubmit={async e=>{e.preventDefault();setBusy(true);const {error}=await supabase.from('profiles').update({display_name:name.trim(),address:address.trim()}).eq('id',user.id);setMessage(error?.message||'Profile saved.');setBusy(false);}}><div><Label htmlFor="display-name">Name</Label><Input id="display-name" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></div><div><Label htmlFor="address">Address</Label><Textarea id="address" maxLength={1000} value={address} onChange={e=>setAddress(e.target.value)}/></div><Button disabled={busy}>Save profile</Button><p role="status" className="text-sm">{message}</p></form><div className="flex gap-4 mt-8">{isAdmin&&<Button asChild variant="outline"><Link to="/admin">Admin panel</Link></Button>}<Button variant="ghost" onClick={()=>supabase.auth.signOut()}>Sign out</Button></div></div></section>;
}
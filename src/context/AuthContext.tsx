import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { mayManageCatalog } from '@/lib/catalog-validation';
interface AuthState { user:User|null; loading:boolean; isAdmin:boolean; canManage:boolean; refresh:()=>Promise<void> }
const Context=createContext<AuthState>({user:null,loading:true,isAdmin:false,canManage:false,refresh:async()=>{}});
export function AuthProvider({children}:{children:React.ReactNode}) {
 const [state,setState]=useState<Omit<AuthState,'refresh'>>({user:null,loading:true,isAdmin:false,canManage:false});
 const refresh=useCallback(async()=>{
   const {data:{user},error}=await supabase.auth.getUser();
   if(error || !user){setState({user:null,loading:false,isAdmin:false,canManage:false});return;}
   const [roles,assurance]=await Promise.all([supabase.from('user_roles').select('role').eq('user_id',user.id),supabase.auth.mfa.getAuthenticatorAssuranceLevel()]);
   const role=roles.data?.some(r=>r.role==='admin') ? 'admin':null;
   setState({user,loading:false,isAdmin:role==='admin',canManage:mayManageCatalog(role,assurance.data?.currentLevel || null)});
 },[]);
 useEffect(()=>{let mounted=true; const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{if(mounted)setTimeout(()=>{if(mounted)void refresh();},0);});void refresh();return()=>{mounted=false;subscription.unsubscribe();};},[refresh]);
 return <Context.Provider value={{...state,refresh}}>{children}</Context.Provider>;
}
export const useAuth=()=>useContext(Context);
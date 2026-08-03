import { supabase } from "./supabase";
import type { StaffProfile, StaffRole } from "../types/staff";

export async function fetchStaffProfile(userId:string):Promise<StaffProfile|null> {
  const {data,error}=await supabase.from("staff_profiles").select("user_id,email,display_name,is_active,staff_roles(id,name,slug,description,role_permissions(permission))").eq("user_id",userId).maybeSingle();
  if(error){ console.error(error); return null; }
  if(!data) return null;
  const roleRaw=Array.isArray(data.staff_roles)?data.staff_roles[0]:data.staff_roles;
  if(!roleRaw) return null;
  return {userId:data.user_id,email:data.email,displayName:data.display_name,isActive:data.is_active,role:{id:roleRaw.id,name:roleRaw.name,slug:roleRaw.slug,description:roleRaw.description,permissions:(roleRaw.role_permissions??[]).map((p:{permission:string})=>p.permission)}} as StaffProfile;
}
export async function listRoles():Promise<StaffRole[]> {
 const {data,error}=await supabase.from("staff_roles").select("id,name,slug,description,role_permissions(permission)").order("name"); if(error) throw error;
 return (data??[]).map((r:any)=>({...r,permissions:(r.role_permissions??[]).map((p:any)=>p.permission)}));
}
export async function listStaff():Promise<StaffProfile[]> {
 const {data,error}=await supabase.from("staff_profiles").select("user_id,email,display_name,is_active,staff_roles(id,name,slug,description,role_permissions(permission))").order("display_name"); if(error) throw error;
 return (data??[]).map((d:any)=>{const r=Array.isArray(d.staff_roles)?d.staff_roles[0]:d.staff_roles; return {userId:d.user_id,email:d.email,displayName:d.display_name,isActive:d.is_active,role:{...r,permissions:(r?.role_permissions??[]).map((p:any)=>p.permission)}}});
}
export async function saveStaff(input:{userId:string;email:string;displayName:string;roleId:string;isActive:boolean}) {
 const {error}=await supabase.from("staff_profiles").upsert({user_id:input.userId,email:input.email.trim().toLowerCase(),display_name:input.displayName.trim(),role_id:input.roleId,is_active:input.isActive}); if(error) throw error;
}
export async function removeStaff(userId:string){const {error}=await supabase.from("staff_profiles").delete().eq("user_id",userId);if(error)throw error;}

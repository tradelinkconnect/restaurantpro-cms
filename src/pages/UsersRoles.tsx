import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ShieldCheck, UserPlus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { listRoles, listStaff, removeStaff, saveStaff } from "../lib/staff";
import type { StaffProfile, StaffRole } from "../types/staff";
import { useAuth } from "../hooks/useAuth";

const empty={userId:"",email:"",displayName:"",roleId:"",isActive:true};
export default function UsersRoles(){
 const {user}=useAuth(); const [staff,setStaff]=useState<StaffProfile[]>([]); const [roles,setRoles]=useState<StaffRole[]>([]); const [form,setForm]=useState(empty); const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false);
 const selectedRole=useMemo(()=>roles.find(r=>r.id===form.roleId),[roles,form.roleId]);
 const load=async()=>{setLoading(true);try{const [s,r]=await Promise.all([listStaff(),listRoles()]);setStaff(s);setRoles(r);setForm(v=>({...v,roleId:v.roleId||r[0]?.id||""}));}catch(e:any){toast.error(e.message)}finally{setLoading(false)}};
 useEffect(()=>{void load()},[]);
 const submit=async(e:FormEvent)=>{e.preventDefault();if(!form.userId||!form.email||!form.displayName||!form.roleId)return toast.error("Complete all required fields.");setSaving(true);try{await saveStaff(form);toast.success("Staff access saved.");setForm({...empty,roleId:roles[0]?.id||""});await load()}catch(e:any){toast.error(e.message)}finally{setSaving(false)}};
 const edit=(s:StaffProfile)=>setForm({userId:s.userId,email:s.email,displayName:s.displayName,roleId:s.role.id,isActive:s.isActive});
 const del=async(id:string)=>{if(id===user?.id)return toast.error("You cannot remove your own account.");if(!confirm("Remove this staff profile?"))return;try{await removeStaff(id);toast.success("Staff removed.");await load()}catch(e:any){toast.error(e.message)}};
 return <div className="space-y-6"><div><p className="text-amber-500 text-sm font-semibold">SECURITY & ADMINISTRATION</p><h1 className="text-3xl font-bold">Users & Roles</h1><p className="text-zinc-400 mt-2">Create the user first in Supabase Authentication, then paste that user UUID here and assign the correct role.</p></div>
 <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:grid-cols-2"><div className="md:col-span-2 flex items-center gap-2 font-semibold"><UserPlus className="w-5 text-amber-500"/>Add or update staff access</div>
 <Field label="Supabase User UUID"><input value={form.userId} onChange={e=>setForm({...form,userId:e.target.value.trim()})} className="input" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"/></Field>
 <Field label="Email"><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="input"/></Field>
 <Field label="Display name"><input value={form.displayName} onChange={e=>setForm({...form,displayName:e.target.value})} className="input"/></Field>
 <Field label="Role"><select value={form.roleId} onChange={e=>setForm({...form,roleId:e.target.value})} className="input">{roles.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
 <label className="flex items-center gap-3"><input type="checkbox" checked={form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})}/>Active account</label>
 <div className="flex justify-end"><button disabled={saving} className="rounded-xl bg-amber-600 px-5 py-2.5 font-semibold disabled:opacity-50">{saving?"Saving…":"Save staff access"}</button></div>
 {selectedRole&&<div className="md:col-span-2 rounded-xl bg-zinc-950 p-4 text-sm text-zinc-400"><strong className="text-white">{selectedRole.name} permissions:</strong> {selectedRole.permissions.join(", ")}</div>}</form>
 <div className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden"><div className="p-5 border-b border-zinc-800 flex items-center gap-2"><ShieldCheck className="w-5 text-amber-500"/><strong>Staff accounts</strong></div>{loading?<p className="p-5 text-zinc-400">Loading…</p>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-zinc-500"><tr><th className="p-4">Name</th><th>Email</th><th>Role</th><th>Status</th><th className="text-right p-4">Actions</th></tr></thead><tbody>{staff.map(s=><tr key={s.userId} className="border-t border-zinc-800"><td className="p-4 font-medium">{s.displayName}</td><td>{s.email}</td><td>{s.role.name}</td><td><span className={s.isActive?"text-emerald-400":"text-red-400"}>{s.isActive?"Active":"Inactive"}</span></td><td className="p-4 text-right"><button onClick={()=>edit(s)} className="mr-3 text-amber-500">Edit</button><button onClick={()=>void del(s.userId)} className="text-red-400"><Trash2 className="w-4"/></button></td></tr>)}</tbody></table></div>}</div></div>;
}
function Field({label,children}:{label:string;children:ReactNode}){return <label className="grid gap-2 text-sm text-zinc-300"><span>{label}</span>{children}</label>}

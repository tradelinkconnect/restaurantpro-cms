export type StaffPermission =
  | "dashboard.view" | "website.manage" | "menu.manage" | "gallery.manage"
  | "reservations.manage" | "orders.manage" | "order_settings.manage"
  | "customers.manage" | "users.manage" | "reports.view"
  | "pages.view" | "pages.manage" | "navigation.manage" | "layout.manage";

export interface StaffRole { id:string; name:string; slug:string; description:string; permissions:StaffPermission[] }
export interface StaffProfile { userId:string; email:string; displayName:string; isActive:boolean; role:StaffRole }

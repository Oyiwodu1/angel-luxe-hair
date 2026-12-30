"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Bell, Box, ChartNoAxesCombined, ChevronDown, ChevronRight, CircleDollarSign, ClipboardList, CreditCard, Download, ExternalLink, Eye, ImagePlus, LayoutDashboard, LogOut, Package, Plus, Search, Settings, ShoppingBag, SlidersHorizontal, Truck, Users, Wallet } from "lucide-react";
import "./admin.css";

type Order = { id: string; customer: string; date: string; total: number; status: "Processing" | "Shipped" | "Delivered" | "Pending"; method: string };
const initialOrders: Order[] = [
  { id: "ALH-1048", customer: "Amara Okafor", date: "29 Dec 2026", total: 285000, status: "Processing", method: "Paystack" },
  { id: "ALH-1047", customer: "Tomi Adebayo", date: "29 Dec 2026", total: 210000, status: "Pending", method: "Bank transfer" },
  { id: "ALH-1046", customer: "Zainab Bello", date: "28 Dec 2026", total: 395000, status: "Shipped", method: "Paystack" },
  { id: "ALH-1045", customer: "Ifeoma Nwosu", date: "27 Dec 2026", total: 185000, status: "Delivered", method: "Paystack" },
  { id: "ALH-1044", customer: "Dami Johnson", date: "26 Dec 2026", total: 320000, status: "Delivered", method: "Bank transfer" }
];
const money = (n: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);
const nav = [{ label: "Overview", href: "/admin", icon: LayoutDashboard }, { label: "Orders", href: "/admin#orders", icon: ClipboardList }, { label: "Products", href: "/admin/products", icon: Package }, { label: "Website content", href: "/admin/content", icon: ImagePlus }, { label: "Delivery areas", href: "/admin/delivery", icon: Truck }];

export default function AdminDashboard() {
  const [orders, setOrders] = useState(initialOrders);
  const [query, setQuery] = useState("");
  const [range, setRange] = useState("Last 7 days");
  const [notice, setNotice] = useState("");
  const filtered = useMemo(() => orders.filter(o => [o.id, o.customer, o.status].join(" ").toLowerCase().includes(query.toLowerCase())), [orders, query]);
  const changeStatus = (id: string, status: Order["status"]) => setOrders(current => current.map(o => o.id === id ? { ...o, status } : o));

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link href="/" className="admin-brand">ANGEL <span>LUXE</span><small>HAIR · ADMIN STUDIO</small></Link>
      <div className="admin-nav-label">WORKSPACE</div>
      {nav.map(item => <Link key={item.label} href={item.href} className={item.label === "Overview" ? "admin-nav active" : "admin-nav"}><item.icon size={17}/>{item.label}{item.label === "Orders" && <span className="nav-count">5</span>}</Link>)}
      <div className="admin-nav-label second">STORE</div>
      <button className="admin-nav" onClick={() => setNotice("Customer management will be available after customer accounts are connected.")}><Users size={17}/>Customers</button>
      <button className="admin-nav" onClick={() => setNotice("Analytics will be connected to live store data before launch.")}><ChartNoAxesCombined size={17}/>Analytics</button>
      <button className="admin-nav" onClick={() => setNotice("Store settings will be available in the production admin.")}><Settings size={17}/>Settings</button>
      <div className="admin-sidebar-bottom"><div className="admin-avatar">AL</div><div><strong>Store Owner</strong><small>Administrator preview</small></div><LogOut size={16}/></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-breadcrumb">STORE MANAGEMENT</span><ChevronRight size={13}/><strong>Overview</strong></div><div className="admin-top-actions"><span className="preview-pill">PREVIEW MODE</span><button aria-label="Notifications" onClick={() => setNotice("You are all caught up in this demo dashboard.")}><Bell size={18}/></button><Link href="/" target="_blank"><ExternalLink size={17}/> <span>View store</span></Link></div></header>
      <section className="admin-welcome"><div><span className="admin-eyebrow">MONDAY, 29 DECEMBER 2026</span><h1>Good evening<span>.</span></h1><p>Here’s what’s happening with your store today.</p></div><button className="admin-date" onClick={() => setRange(range === "Last 7 days" ? "Last 30 days" : "Last 7 days")}>{range}<ChevronDown size={14}/></button></section>
      {notice && <div className="admin-notice">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}
      <section className="admin-stats">
        <article className="stat-card"><div className="stat-top"><span>GROSS SALES</span><span className="stat-icon"><CircleDollarSign size={18}/></span></div><strong>₦1,395,000</strong><small><span className="positive"><ArrowUpRight size={13}/> 12.8%</span> vs previous period</small></article>
        <article className="stat-card"><div className="stat-top"><span>ORDERS</span><span className="stat-icon"><ShoppingBag size={18}/></span></div><strong>24</strong><small><span className="positive"><ArrowUpRight size={13}/> 8.2%</span> vs previous period</small></article>
        <article className="stat-card"><div className="stat-top"><span>AVERAGE ORDER</span><span className="stat-icon"><Wallet size={18}/></span></div><strong>₦58,125</strong><small><span className="positive"><ArrowUpRight size={13}/> 4.6%</span> vs previous period</small></article>
        <article className="stat-card"><div className="stat-top"><span>ACTIVE PRODUCTS</span><span className="stat-icon"><Box size={18}/></span></div><strong>18</strong><small><span className="stat-neutral">3 low stock</span> need attention</small></article>
      </section>
      <section className="admin-content-grid">
        <article className="admin-panel sales-panel"><div className="panel-heading"><div><h2>Sales overview</h2><p>Store revenue at a glance</p></div><button onClick={() => setNotice("A sales report download will be available once live order data is connected.")}><Download size={15}/> Export</button></div><div className="sales-total"><strong>₦1,395,000</strong><span><ArrowUpRight size={14}/> 12.8%</span></div><div className="chart-bars" aria-label="Illustrative weekly sales chart">{[38,55,43,72,60,88,67].map((v,i)=><div className="chart-column" key={i}><div style={{height:v+"%"}}/><small>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</small></div>)}</div><small className="chart-caption">Illustrative dashboard data · not connected to live payments</small></article>
        <article className="admin-panel inventory-panel"><div className="panel-heading"><div><h2>Inventory watch</h2><p>Products that need attention</p></div><Link href="/admin/products">Manage <ChevronRight size={13}/></Link></div>{[{name:"The Zuri Curly Unit",stock:2},{name:"The Amara Body Wave",stock:4},{name:"The Sade Sleek Straight",stock:5}].map(p=><div className="inventory-row" key={p.name}><div className="inventory-thumb"><Package size={17}/></div><div><strong>{p.name}</strong><small>{p.stock} units remaining</small></div><span className="low-stock">LOW</span></div>)}<Link href="/admin/products" className="inventory-link">VIEW ALL PRODUCTS <ChevronRight size={14}/></Link></article>
      </section>
      <section className="admin-panel orders-panel" id="orders"><div className="panel-heading"><div><h2>Recent orders</h2><p>Keep track of your latest customer purchases.</p></div><Link href="/admin#orders">View all orders <ChevronRight size={14}/></Link></div><div className="orders-toolbar"><label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search orders or customers"/></label><button onClick={() => setNotice("Order filters will use live order records once the backend is connected.")}><SlidersHorizontal size={15}/> Filter</button></div><div className="orders-table-wrap"><table className="orders-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>TOTAL</th><th>PAYMENT</th><th>STATUS</th></tr></thead><tbody>{filtered.map(o=><tr key={o.id}><td><strong>{o.id}</strong></td><td>{o.customer}</td><td>{o.date}</td><td><strong>{money(o.total)}</strong></td><td>{o.method}</td><td><select aria-label={"Status for "+o.id} value={o.status} onChange={e=>changeStatus(o.id,e.target.value as Order["status"])} className={"status-select "+o.status.toLowerCase()}>{["Pending","Processing","Shipped","Delivered"].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table>{filtered.length===0 && <p className="no-orders">No orders match that search.</p>}</div><div className="table-foot">Showing {filtered.length} demo orders <span>Order records are sample data</span></div></section>
      <footer className="admin-footer">ANGEL LUXE HAIR ADMIN · PRIVATE STORE WORKSPACE <span>PRE-LAUNCH BUILD</span></footer>
    </main>
  </div>;
}

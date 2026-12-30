"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Plus, Trash2, Truck } from "lucide-react";
import "../admin.css";

const NIGERIAN_STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara","Federal Capital Territory (FCT)"];
type Zone = { id: string; state: string; name: string; fee: number; active: boolean; sortOrder: number };
const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

export default function DeliverySettingsPage() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [state, setState] = useState("Federal Capital Territory (FCT)");
  const [name, setName] = useState("");
  const [fee, setFee] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/delivery-zones", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load delivery areas.");
      setZones(data.zones || []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load delivery areas."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function addZone(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/delivery-zones", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ state, name, fee: Number(fee), sortOrder: zones.length }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not add this area.");
      setZones(current => [...current, data.zone]); setName(""); setFee(""); setNotice("Delivery area added.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not add this area."); }
    finally { setSaving(false); }
  }

  async function updateZone(zone: Zone, changes: Partial<Zone>) {
    setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/delivery-zones", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: zone.id, ...changes }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update this area.");
      setZones(current => current.map(item => item.id === zone.id ? data.zone : item)); setNotice("Delivery settings saved.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update this area."); }
  }

  async function removeZone(zone: Zone) {
    if (!window.confirm("Remove " + zone.name + " from delivery areas?")) return;
    setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/delivery-zones", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: zone.id }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not remove this area.");
      setZones(current => current.filter(item => item.id !== zone.id)); setNotice("Delivery area removed.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not remove this area."); }
  }

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link href="/" className="admin-brand">ANGEL <span>LUXE</span><small>HAIR · ADMIN STUDIO</small></Link>
      <div className="admin-nav-label">WORKSPACE</div>
      <Link href="/admin" className="admin-nav"><ArrowLeft size={17}/>Overview</Link>
      <Link href="/admin/products" className="admin-nav">Products</Link>
      <Link href="/admin/content" className="admin-nav">Website content</Link>
      <Link href="/admin/delivery" className="admin-nav active"><Truck size={17}/>Delivery areas</Link>
      <div className="admin-sidebar-bottom"><div className="admin-avatar">AL</div><div><strong>Store Owner</strong><small>Administrator</small></div></div>
    </aside>
    <main className="admin-main content-manager">
      <header className="admin-topbar"><div><span className="admin-breadcrumb">STORE MANAGEMENT</span><span>›</span><strong>Delivery areas</strong></div><Link href="/" target="_blank" className="content-view-link">View store ↗</Link></header>
      <section className="admin-welcome"><div><span className="admin-eyebrow">ABUJA DELIVERY SETTINGS</span><h1>Delivery areas<span>.</span></h1><p>Set a delivery fee for each area. Customers will only see active areas at checkout.</p></div></section>
      {error && <div className="admin-notice content-error">{error}</div>}
      {notice && <div className="admin-notice content-success"><Check size={15}/>{notice}</div>}
      <section className="admin-panel content-card">
        <div className="content-card-heading"><div><span className="admin-eyebrow">ADD A NEW AREA</span><h2>Create a delivery zone</h2><p>Enter the area name and the delivery price in naira.</p></div></div>
        <form onSubmit={addZone} className="delivery-add-form">
          <label className="content-field">State<select value={state} onChange={e=>setState(e.target.value)} required>{NIGERIAN_STATES.map(item=><option key={item} value={item}>{item}</option>)}</select></label>
          <label className="content-field">Area / zone name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Wuse, Gwarinpa, Port Harcourt" minLength={2} maxLength={100} required/></label>
          <label className="content-field">Delivery fee (₦)<input value={fee} onChange={e=>setFee(e.target.value)} type="number" min="0" step="1" placeholder="e.g. 2500" required/></label>
          <button className="admin-primary-btn" disabled={saving}><Plus size={15}/>{saving ? "ADDING…" : "ADD DELIVERY AREA"}</button>
        </form>
      </section>
      <section className="admin-panel content-card">
        <div className="content-card-heading"><div><span className="admin-eyebrow">CUSTOMER CHECKOUT</span><h2>Configured delivery areas</h2><p>Add delivery areas for any Nigerian state or the FCT. Edit their names and fees whenever needed.</p></div><span className="catalogue-count">{zones.filter(z=>z.active).length} ACTIVE</span></div>
        {loading ? <p className="delivery-empty">Loading delivery areas…</p> : zones.length === 0 ? <div className="delivery-empty"><Truck size={25}/><strong>No delivery areas configured yet.</strong><span>Add Abuja areas and their fees above. Delivery checkout will remain unavailable until at least one area is active.</span></div> :
          <div className="delivery-zone-list">{zones.map(zone=><div className="delivery-zone-row" key={zone.id}>
            <div className="delivery-zone-name"><small>{zone.state}</small><label>Area name<input aria-label={"Area name for "+zone.name} defaultValue={zone.name} minLength={2} maxLength={100} onBlur={e=>{const value=e.target.value.trim();if(value && value!==zone.name)void updateZone(zone,{name:value});}}/><small>{zone.active ? "Visible at checkout" : "Hidden from checkout"}</small></div>
            <label className="delivery-fee-field"><span>Fee (₦)</span><input aria-label={"Delivery fee for "+zone.name} type="number" min="0" step="1" defaultValue={zone.fee} onBlur={e=>{const value=Number(e.target.value);if(value!==zone.fee)void updateZone(zone,{fee:value});}}/></label>
            <label className="delivery-active-toggle"><input type="checkbox" checked={zone.active} onChange={e=>void updateZone(zone,{active:e.target.checked})}/> Active</label>
            <button className="table-icon-btn" aria-label={"Remove "+zone.name} onClick={()=>void removeZone(zone)}><Trash2 size={16}/></button>
          </div>)}</div>}
      </section>
      <p className="delivery-footnote">Pickup remains free. Delivery fees are calculated and verified on the server, then saved with each order.</p>
    </main>
  </div>;
}

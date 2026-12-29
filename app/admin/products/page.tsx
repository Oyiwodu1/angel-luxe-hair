"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronRight, Package, Pencil, Plus, Search, SlidersHorizontal, Star, Upload, X } from "lucide-react";
import "../admin.css";

type Variant = { id: string; sku: string; price: number; stock: number; length: string; laceType: string; density: string; capSize: string; active: boolean };
type Product = { id: string; name: string; slug: string; description: string; category: string; status: "ACTIVE" | "DRAFT" | "ARCHIVED"; featured: boolean; images: string[]; variants: Variant[] };
const money = (n:number) => new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
const slugify = (s:string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

export default function ProductManagement() {
  const [products,setProducts] = useState<Product[]>([]);
  const [query,setQuery] = useState("");
  const [showBuilder,setShowBuilder] = useState(false);
  const [notice,setNotice] = useState("");
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [name,setName] = useState("");
  const [description,setDescription] = useState("");
  const [category,setCategory] = useState("Body Wave");
  const [basePrice,setBasePrice] = useState("185000");
  const [lengths,setLengths] = useState<string[]>(["16","18","20","22"]);
  const [lace,setLace] = useState("13×4 HD Lace");
  const [density,setDensity] = useState("180%");
  const [cap,setCap] = useState("Medium");
  const [stock,setStock] = useState("10");
  const [featured,setFeatured] = useState(false);
  const [images,setImages] = useState<string[]>([]);\n  const [editingProduct,setEditingProduct] = useState<Product|null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/products",{cache:"no-store"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load products. Please sign in as an administrator.");
      setProducts(data.products || []);
    } catch(error) { setNotice(error instanceof Error ? error.message : "Could not load products."); }
    finally { setLoading(false); }
  },[]);
  useEffect(()=>{ void loadProducts(); },[loadProducts]);

  const filtered = useMemo(()=>products.filter(p=>(p.name+" "+p.category+" "+p.status).toLowerCase().includes(query.toLowerCase())),[products,query]);
  const allStock = (p:Product)=>p.variants.reduce((sum,v)=>sum+v.stock,0);
  const lowestPrice = (p:Product)=>p.variants.length?Math.min(...p.variants.map(v=>v.price)):0;
  const toggleLength = (v:string)=>setLengths(old=>old.includes(v)?old.filter(x=>x!==v):[...old,v]);

  const uploadImages = async (files:FileList|null) => {
    if (!files?.length) return;
    setUploading(true); setNotice("");
    try {
      for (const file of Array.from(files)) {
        if (!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type) || file.size>10*1024*1024) throw new Error("Choose JPG, PNG, WEBP or AVIF images under 10MB each.");
        const signed = await fetch("/api/admin/media",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"image",folder:"products"})});
        const signature = await signed.json();
        if (!signed.ok) throw new Error(signature.error || "Could not prepare image upload.");
        const form = new FormData();
        form.append("file",file); form.append("api_key",signature.apiKey); form.append("timestamp",String(signature.timestamp)); form.append("folder",signature.folder); form.append("signature",signature.signature);
        const uploaded = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,{method:"POST",body:form});
        const result = await uploaded.json();
        if (!uploaded.ok || !result.secure_url) throw new Error(result.error?.message || "Image upload failed.");
        setImages(old=>[...old,result.secure_url]);
      }
      setNotice("Product image uploaded. Save the product to publish the image to your catalogue.");
    } catch(error) { setNotice(error instanceof Error?error.message:"Image upload failed."); }
    finally { setUploading(false); }
  };

  const createProduct = async (e:React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      if (!name.trim() || description.trim().length < 5) { setNotice("Add a product name and a short description."); return; }
      setSaving(true); setNotice("");
      try {
        const response = await fetch(`/api/admin/products/${editingProduct.id}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify({name:name.trim(),slug:slugify(name),description:description.trim(),category,images,featured}) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not update product.");
        setProducts(old=>old.map(p=>p.id===editingProduct.id?data.product:p));
        setShowBuilder(false); setEditingProduct(null); setNotice("Product details and photos updated.");
      } catch(error) { setNotice(error instanceof Error?error.message:"Could not update product."); }
      finally { setSaving(false); }
      return;
    }
    if (!name.trim() || description.trim().length<5 || lengths.length===0) { setNotice("Add a product name, a short description and at least one length."); return; }
    setSaving(true); setNotice("");
    const slug=slugify(name);
    const variants=lengths.map(length=>({sku:`${slug}-${length}-${slugify(lace)}-${density.replace("%","")} ${cap}`.replace(/\s+/g,"-").toUpperCase(),length:length+" inch",laceType:lace,density,capSize:cap,price:Number(basePrice),stock:Number(stock)}));
    try {
      const response=await fetch("/api/admin/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:name.trim(),slug,description:description.trim(),category,images,status:"DRAFT",featured,variants})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Could not save product.");
      setProducts(old=>[data.product,...old]); setShowBuilder(false); setEditingProduct(null); setName("");setDescription("");setImages([]);setFeatured(false);setLengths(["16","18","20","22"]);
      setNotice("Product saved to your catalogue as a draft.");
    } catch(error) { setNotice(error instanceof Error?error.message:"Could not save product."); }
    finally { setSaving(false); }
  };

  const updateProduct = async (id:string, patch:Partial<Pick<Product,"status"|"featured">>) => {
    try {
      const response=await fetch(`/api/admin/products/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(patch)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Could not update product.");
      setProducts(old=>old.map(p=>p.id===id?data.product:p));
      setNotice("Product updated.");
    } catch(error) { setNotice(error instanceof Error?error.message:"Could not update product."); }
  };

  return <div className="admin-shell">
    <aside className="admin-sidebar"><Link href="/" className="admin-brand">ANGELUXE <span>HAIR</span><small>HAIR · ADMIN STUDIO</small></Link><div className="admin-nav-label">WORKSPACE</div><Link href="/admin" className="admin-nav"><Package size={17}/>Overview</Link><Link href="/admin#orders" className="admin-nav"><SlidersHorizontal size={17}/>Orders</Link><Link href="/admin/products" className="admin-nav active"><Package size={17}/>Products</Link><Link href="/admin/content" className="admin-nav">Website Content</Link><div className="admin-sidebar-bottom"><div className="admin-avatar">AH</div><div><strong>Store Owner</strong><small>Product management</small></div></div></aside>
    <main className="admin-main"><header className="admin-topbar"><div><span className="admin-breadcrumb">STORE MANAGEMENT</span><ChevronRight size={13}/><strong>Products</strong></div><div className="admin-top-actions"><span className="preview-pill">LIVE CATALOGUE</span><Link href="/" target="_blank"><ArrowUpRight size={16}/> <span>View store</span></Link></div></header>
      <section className="admin-welcome"><div><span className="admin-eyebrow">YOUR CATALOGUE</span><h1>Products<span>.</span></h1><p>Add products, upload real product photos and manage stock and visibility.</p></div><button className="admin-primary-btn" onClick={()=>{setEditingProduct(null);setName("");setDescription("");setImages([]);setFeatured(false);setShowBuilder(true);setNotice("");}}><Plus size={15}/> ADD PRODUCT</button></section>
      {notice&&<div className="admin-notice">{notice}<button onClick={()=>setNotice("")}>Dismiss</button></div>}
      <section className="product-metrics"><div><span>TOTAL PRODUCTS</span><strong>{products.length}</strong></div><div><span>ACTIVE</span><strong>{products.filter(p=>p.status==="ACTIVE").length}</strong></div><div><span>LOW STOCK</span><strong>{products.filter(p=>allStock(p)>0&&allStock(p)<=5).length}</strong></div><div><span>OUT OF STOCK</span><strong>{products.filter(p=>allStock(p)===0).length}</strong></div></section>
      <section className="admin-panel product-catalogue"><div className="panel-heading"><div><h2>All products</h2><p>Changes here are saved to your store database.</p></div><span className="catalogue-count">{filtered.length} ITEMS</span></div><div className="orders-toolbar"><label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search product catalogue"/></label><button onClick={()=>setQuery("")}><SlidersHorizontal size={15}/> Clear filters</button></div><div className="orders-table-wrap"><table className="orders-table product-table"><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th><th>FEATURED</th><th>STATUS</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td><div className="product-name-cell">{p.images?.[0]?<img className="product-admin-thumb" src={p.images[0]} alt=""/>:<span className="product-mini-image"><Package size={16}/></span>}<strong>{p.name}</strong></div></td><td>{p.category}</td><td><strong>{money(lowestPrice(p))}</strong></td><td>{allStock(p)} units</td><td><button className="table-icon-btn" title="Edit product and photos" onClick={()=>{setEditingProduct(p);setName(p.name);setDescription(p.description);setCategory(p.category);setImages(p.images||[]);setFeatured(p.featured);setShowBuilder(true);setNotice("");}}><Pencil size={15}/></button><button className="table-icon-btn" title="Toggle featured" onClick={()=>void updateProduct(p.id,{featured:!p.featured})}><Star size={16} fill={p.featured?"currentColor":"none"}/></button></td><td><select className={"status-select "+(p.status==="ACTIVE"?"delivered":p.status==="DRAFT"?"pending":"processing")} value={p.status} onChange={e=>void updateProduct(p.id,{status:e.target.value as Product["status"]})}><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option></select></td></tr>)}</tbody></table>{loading&&<p className="no-orders">Loading your products…</p>}{!loading&&filtered.length===0&&<p className="no-orders">No products found. Add your first product to get started.</p>}</div><div className="table-foot">Showing {filtered.length} products <span>Connected to your product database</span></div></section>
      {showBuilder&&<div className="builder-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowBuilder(false);}}><section className="variation-builder-modal" role="dialog" aria-modal="true" aria-labelledby="builder-title"><header><div><span className="admin-eyebrow">CATALOGUE EDITOR</span><h2 id="builder-title">{editingProduct?"Edit product":"Add a new product"}</h2><p>{editingProduct?"Update product information and photos.":"Create a product with combined variations and photos."}</p></div><button className="close-builder" onClick={()=>setShowBuilder(false)} aria-label="Close"><X size={19}/></button></header><form onSubmit={createProduct}><div className="builder-form-grid"><label className="builder-field full-field">Product name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. The Amara Body Wave" required/></label><label className="builder-field full-field">Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the wig, texture, construction and care…" rows={3} required/></label><label className="builder-field">Category<select value={category} onChange={e=>setCategory(e.target.value)}>{["Body Wave","Straight","Curly","Deep Wave","Water Wave","Kinky","Bundles","Other"].map(v=><option key={v}>{v}</option>)}</select></label>{!editingProduct&&<label className="builder-field">Price per variation (₦)<input type="number" min="1" value={basePrice} onChange={e=>setBasePrice(e.target.value)} required/></label>}<div className="builder-field full-field">Product photos <label className="image-upload-placeholder product-upload"><Upload size={20}/><span>{uploading?"Uploading images…":"Tap to upload product photos (up to 10MB each)"}</span><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={uploading} onChange={e=>{void uploadImages(e.target.files);e.currentTarget.value="";}}/></label><div className="product-upload-previews">{images.map((src,i)=><div key={src}><img src={src} alt={"Product photo "+(i+1)}/><button type="button" onClick={()=>setImages(old=>old.filter(x=>x!==src))} aria-label="Remove image"><X size={13}/></button></div>)}</div></div></div><label className="featured-check"><input type="checkbox" checked={featured} onChange={e=>setFeatured(e.target.checked)}/> Feature this product on the homepage</label>{!editingProduct&&<><div className="variation-section-title"><strong>COMBINED VARIATION BUILDER</strong><small>Each selected length becomes a purchasable variation.</small></div><div className="variation-control"><div><strong>Hair length</strong><small>Select available lengths</small></div><div className="variation-chips">{["12","14","16","18","20","22","24","26","28","30"].map(v=><button type="button" key={v} className={lengths.includes(v)?"variation-chip selected":"variation-chip"} onClick={()=>toggleLength(v)}>{v}"</button>)}</div></div><div className="variation-control"><div><strong>Lace type</strong><small>Construction</small></div><select value={lace} onChange={e=>setLace(e.target.value)}>{["13×4 HD Lace","13×6 HD Lace","5×5 Closure","4×4 Closure","Glueless"].map(v=><option key={v}>{v}</option>)}</select></div><div className="variation-control"><div><strong>Hair density</strong><small>Density options</small></div><select value={density} onChange={e=>setDensity(e.target.value)}>{["150%","180%","200%","250%"].map(v=><option key={v}>{v}</option>)}</select></div><div className="variation-control"><div><strong>Cap size</strong><small>Cap sizing</small></div><select value={cap} onChange={e=>setCap(e.target.value)}>{["Small","Medium","Large","Adjustable"].map(v=><option key={v}>{v}</option>)}</select></div><label className="builder-field stock-field">Stock per variation<input type="number" min="0" value={stock} onChange={e=>setStock(e.target.value)}/></label><div className="variation-summary"><strong>Variation setup preview</strong><p>{lengths.length} lengths · {lace} · {density} density · {cap} cap</p><small>{lengths.length} variations will be created at {money(Number(basePrice)||0)} each.</small></div></>}<footer><button type="button" className="outline-button" onClick={()=>{setShowBuilder(false);setEditingProduct(null);}}>CANCEL</button><button type="submit" className="admin-primary-btn" disabled={saving||uploading}><Plus size={14}/>{saving?" SAVING…":editingProduct?" SAVE CHANGES":" SAVE PRODUCT DRAFT"}</button></footer></form></section></div>}
      <footer className="admin-footer">ANGELUXE HAIR ADMIN · PRODUCT MANAGEMENT <span>STORE CATALOGUE</span></footer>
    </main>
  </div>;
}

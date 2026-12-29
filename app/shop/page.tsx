"use client";
import "./shop.css";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ArrowRight, Heart } from "lucide-react";

type StoreProduct = { id:string; slug:string; name:string; category:string; images:string[]; featured:boolean; variants:{price:number;length:string}[] };
const money=(n:number)=>"₦"+n.toLocaleString("en-NG");
export default function ShopPage(){
 const [items,setItems]=useState<StoreProduct[]>([]);
 const [query,setQuery]=useState("");
 const [kind,setKind]=useState("All styles");
 const [sort,setSort]=useState("featured");
 const [loading,setLoading]=useState(true);
 useEffect(()=>{fetch("/api/products").then(r=>r.json()).then(data=>{if(Array.isArray(data.products))setItems(data.products);}).catch(()=>{}).finally(()=>setLoading(false));},[]);
 const kinds=useMemo(()=>["All styles",...Array.from(new Set(items.map(p=>p.category))).sort()],[items]);
 const filtered=useMemo(()=>items.filter(p=>(kind==="All styles"||p.category===kind)&&p.name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>{const ap=Math.min(...a.variants.map(v=>v.price),Infinity),bp=Math.min(...b.variants.map(v=>v.price),Infinity);return sort==="low"?ap-bp:sort==="high"?bp-ap:Number(b.featured)-Number(a.featured);}),[items,query,kind,sort]);
 return <main className="inner-page"><div className="shop-hero"><span className="eyebrow">THE ANGELUXE HAIR COLLECTION</span><h1>Find your <em>forever look.</em></h1><p>Explore thoughtfully selected styles, made for your most confident days.</p></div><div className="shop-toolbar"><div className="shop-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search styles..." aria-label="Search products"/></div><div className="filter-select"><SlidersHorizontal size={16}/><select value={kind} onChange={e=>setKind(e.target.value)} aria-label="Filter by style">{kinds.map(x=><option key={x}>{x}</option>)}</select></div><select className="sort-select" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div><div className="shop-count">{loading?"LOADING THE COLLECTION":filtered.length+" BEAUTIFUL FINDS"}</div><div className="shop-grid">{filtered.map(p=>{const price=Math.min(...p.variants.map(v=>v.price),Infinity);return <article className="product-card" key={p.id}><Link href={"/product/"+p.slug} className="product-image-wrap">{p.images?.[0]?<img src={p.images[0]} alt={p.name}/>:<div className="homepage-media-empty"><span>{p.name}</span><small>Product photo coming soon</small></div>}{p.featured&&<span className="product-tag">FEATURED</span>}<button className="wishlist" aria-label={"Save "+p.name} onClick={e=>e.preventDefault()}><Heart size={17}/></button></Link><div className="product-info"><div><Link href={"/product/"+p.slug}><h3>{p.name}</h3></Link><p>{p.category} · {p.variants[0]?.length||"Custom options"}</p></div><strong>{Number.isFinite(price)?money(price):"Contact for price"}</strong></div><Link className="shop-view-link" href={"/product/"+p.slug}>VIEW DETAILS <ArrowRight size={13}/></Link></article>;})}</div>{!loading&&filtered.length===0&&<div className="empty-results">No styles are published yet. Please check back soon.</div>}</main>
}

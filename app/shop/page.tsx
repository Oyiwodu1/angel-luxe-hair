"use client";
import "./shop.css";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ArrowRight, Heart } from "lucide-react";

const items = [
 {slug:"amara-body-wave",name:"The Amara Body Wave",kind:"Body Wave",length:"20 inches",price:185000,image:"https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85",tag:"BESTSELLER"},
 {slug:"sade-sleek-straight",name:"The Sade Sleek Straight",kind:"Straight",length:"18 inches",price:210000,image:"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85",tag:"NEW"},
 {slug:"zuri-curly-unit",name:"The Zuri Curly Unit",kind:"Curly",length:"16 inches",price:165000,image:"https://images.unsplash.com/photo-1508213719750-5b4c6f2a7f7b?auto=format&fit=crop&w=900&q=85",tag:"CUSTOM FAVOURITE"},
 {slug:"amara-deep-wave",name:"The Amara Deep Wave",kind:"Deep Wave",length:"22 inches",price:225000,image:"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",tag:"JUST IN"},
 {slug:"nina-water-wave",name:"The Nina Water Wave",kind:"Water Wave",length:"18 inches",price:175000,image:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",tag:"POPULAR"},
 {slug:"lola-straight-bundle",name:"The Lola Straight Bundle",kind:"Straight",length:"24 inches",price:145000,image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",tag:"LUXE PICK"}
];
const money=(n:number)=>"₦"+n.toLocaleString("en-NG");
export default function ShopPage(){
 const [query,setQuery]=useState(""); const [kind,setKind]=useState("All styles"); const [sort,setSort]=useState("featured");
 const filtered=useMemo(()=>items.filter(p=>(kind==="All styles"||p.kind===kind)&&p.name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:0),[query,kind,sort]);
 return <main className="inner-page"><div className="shop-hero"><span className="eyebrow">THE ANGEL LUXE COLLECTION</span><h1>Find your <em>forever look.</em></h1><p>Explore thoughtfully selected styles, made for your most confident days.</p></div><div className="shop-toolbar"><div className="shop-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search styles..." aria-label="Search products"/></div><div className="filter-select"><SlidersHorizontal size={16}/><select value={kind} onChange={e=>setKind(e.target.value)} aria-label="Filter by style">{["All styles","Body Wave","Straight","Curly","Deep Wave","Water Wave"].map(x=><option key={x}>{x}</option>)}</select></div><select className="sort-select" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div><div className="shop-count">{filtered.length} BEAUTIFUL FINDS</div><div className="shop-grid">{filtered.map(p=><article className="product-card" key={p.slug}><Link href={"/product/"+p.slug} className="product-image-wrap"><img src={p.image} alt={p.name}/><span className="product-tag">{p.tag}</span><button className="wishlist" aria-label={"Save "+p.name} onClick={e=>e.preventDefault()}><Heart size={17}/></button></Link><div className="product-info"><div><Link href={"/product/"+p.slug}><h3>{p.name}</h3></Link><p>{p.kind} · {p.length}</p></div><strong>{money(p.price)}</strong></div><Link className="shop-view-link" href={"/product/"+p.slug}>VIEW DETAILS <ArrowRight size={13}/></Link></article>)}</div>{filtered.length===0&&<div className="empty-results">No styles found. Try another search or filter.</div>}</main>
}
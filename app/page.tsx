"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Search, ShoppingBag, Menu, X, Heart, Instagram, ChevronRight } from "lucide-react";

const categories = [
  { name: "Everyday Luxe", note: "Effortless styles for every day" },
  { name: "Signature Wigs", note: "Your statement-making look" },
  { name: "Bundles & More", note: "Create a look that is all yours" }
];
type StoreProduct = { id: string; slug: string; name: string; category: string; images: string[]; variants: { price: number; length: string; laceType: string }[]; featured: boolean };
const money = (amount: number) => "₦" + amount.toLocaleString("en-NG");

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [notice, setNotice] = useState("");
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [siteContent, setSiteContent] = useState<{logoUrl?:string|null;heroVideoUrl?:string|null;heroImageUrl?:string|null;categoryImages?:Record<string,string>;promoBannerText?:string|null}>({});

  useEffect(() => {
    fetch("/api/site-content").then(r => r.json()).then(data => { if (data.settings) setSiteContent(data.settings); }).catch(() => {});
    fetch("/api/products").then(r => r.json()).then(data => { if (Array.isArray(data.products)) setProducts(data.products); }).catch(() => {});
    fetch("/api/cart", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(data => { if (data && Array.isArray(data.items)) setCartCount(data.items.reduce((total: number, item: { quantity: number }) => total + item.quantity, 0)); }).catch(() => {});
  }, []);

  function addToBag(productName: string) {
    setCartCount((count) => count + 1);
    setNotice(productName + " added to your bag");
    window.setTimeout(() => setNotice(""), 2600);
  }

  return (
    <>
      <div className="announcement">{siteContent.promoBannerText || "A LITTLE LUXURY, DELIVERED TO YOU · COMPLIMENTARY CARE GUIDE WITH EVERY UNIT"}</div>
      <header className="site-header">
        <div className="header-inner">
          <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
          <a className="brand brand-logo" href="/" aria-label="Angeluxe Hair home"><img src={siteContent.logoUrl || "/angel-luxe-logo.svg"} alt="Angeluxe Hair" /></a>
          <nav className={menuOpen ? "nav nav-open" : "nav"}>
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="/shop" onClick={() => setMenuOpen(false)}>Shop all</a>
            <a href="#collections" onClick={() => setMenuOpen(false)}>Collections</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>Our story</a>
          </nav>
          <div className="header-actions">
            <button className="icon-button search-button" aria-label="Search"><Search /></button>
            <a className="icon-button bag-button" href="/cart" aria-label={`Shopping bag, ${cartCount} items`}><ShoppingBag /><span className="bag-count">{cartCount}</span></a>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <span className="eyebrow">THE ART OF LOOKING LUXE</span>
            <h1>Your crown.<br /><em>Your confidence.</em></h1>
            <p>Beautiful hair. Unforgettable presence. Discover thoughtfully selected wigs made to help you feel like your most confident self.</p>
            <a className="button-primary" href="/shop">SHOP THE COLLECTION <ArrowRight size={15} /></a>
            <div className="hero-note"><span className="note-line" /> Made for the woman who knows her worth.</div>
          </div>
          <div className="hero-image hero-video">{siteContent.heroVideoUrl ? <video autoPlay muted loop playsInline poster={siteContent.heroImageUrl || undefined} aria-label="Angeluxe Hair homepage video"><source src={siteContent.heroVideoUrl} type="video/mp4" /></video> : siteContent.heroImageUrl ? <img src={siteContent.heroImageUrl} alt="Angeluxe Hair homepage feature" /> : <div className="homepage-media-empty"><span>YOUR BRAND. YOUR BEAUTY.</span><small>Upload your homepage video or image in Website Content.</small></div>}<span className="video-caption">YOUR HAIR. YOUR MOMENT. YOUR LUXE.</span></div>
          <div className="hero-stamp"><span>ANGELUXE</span><strong>HAIR</strong><small>BEAUTY IN EVERY STRAND</small></div>
        </section>

        <section className="trust-strip">
          <div><span>✧</span> Carefully selected quality</div><div><span>✧</span> Secure checkout</div><div><span>✧</span> Delivery & pickup available</div><div><span>✧</span> A little luxury, always</div>
        </section>

        <section className="section" id="collections">
          <div className="section-heading"><span className="eyebrow">FIND YOUR SIGNATURE LOOK</span><h2>Made to feel like <em>you.</em></h2><p>Explore the styles that make every entrance your own.</p></div>
          <div className="category-grid">
            {categories.map((category) => <a className="category-card" href="/shop" key={category.name}>{siteContent.categoryImages?.[category.name] ? <img src={siteContent.categoryImages?.[category.name] || ""} alt={category.name} /> : <div className="homepage-media-empty category-media-empty"><span>{category.name}</span><small>Set this image in Website Content</small></div>}<div className="category-label"><strong>{category.name}</strong><small>{category.note}</small><span>EXPLORE <ArrowRight size={13} /></span></div></a>)}
          </div>
        </section>

        <section className="featured-section" id="shop">
          <div className="section">
            <div className="featured-top"><div><span className="eyebrow">THE ANGEL LUXE EDIT</span><h2>Our most-loved pieces</h2><p>Beautifully chosen. Ready for your next moment.</p></div><a className="text-link" href="/shop">VIEW ALL PRODUCTS <ArrowRight size={15} /></a></div>
            <div className="product-grid">
              {products.filter(product => product.featured).slice(0,3).map((product) => { const variant = [...product.variants].sort((a,b)=>a.price-b.price)[0]; return <article className="product-card" key={product.id}><a className="product-image-wrap" href={"/product/"+product.slug}>{product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <div className="homepage-media-empty"><span>{product.name}</span><small>Add product photos in the product editor</small></div>}<span className="product-tag">FEATURED</span></a><div className="product-info"><div><h3>{product.name}</h3><p>{product.category}{variant?.length ? " · "+variant.length : ""}</p></div><strong>{variant ? money(variant.price) : "View details"}</strong></div></article>; })}
            </div>
          </div>
        </section>

        <section className="story-section" id="about">
          <div className="story-image">{siteContent.categoryImages?.["Our Story"] ? <img src={siteContent.categoryImages?.["Our Story"] || ""} alt="Angeluxe Hair brand story" /> : <div className="homepage-media-empty"><span>OUR STORY</span><small>Add your brand image in Website Content</small></div>}</div>
          <div className="story-copy"><span className="eyebrow">A NOTE FROM ANGEL LUXE</span><h2>Luxury is how<br /><em>you feel.</em></h2><p>At Angeluxe Hair, we believe the right hair is more than an accessory. It is an expression of confidence, individuality and the beauty that is already yours.</p><p>Find the style that feels like you. We'll take care of the little details.</p><a className="text-link" href="#shop">DISCOVER ANGEL LUXE <ArrowRight size={15} /></a></div>
        </section>

        <section className="newsletter"><span className="eyebrow">A LITTLE LOVE IN YOUR INBOX</span><h2>Stay in the luxe loop.</h2><p>Be first to hear about new arrivals, special offers and hair care notes.</p><form onSubmit={(event) => { event.preventDefault(); setNotice("Thank you for joining the Angeluxe list!"); }}><input type="email" placeholder="Your email address" required aria-label="Email address" /><button type="submit">SIGN ME UP <ArrowRight size={14} /></button></form></section>
      </main>

      <footer className="footer"><div className="footer-main"><div><a className="brand footer-brand brand-logo footer-logo" href="/" aria-label="Angeluxe Hair home"><img src={siteContent.logoUrl || "/angel-luxe-logo.svg"} alt="Angeluxe Hair" /></a><p>Your crown. Your confidence. Your kind of luxury.</p><a className="social-link" href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Instagram size={17} /> FOLLOW OUR WORLD</a></div><div><h4>EXPLORE</h4><a href="#shop">Shop all</a><a href="#collections">Collections</a><a href="#about">Our story</a></div><div><h4>HELP & INFORMATION</h4><a href="#footer">Contact</a><a href="#footer">Delivery & pickup</a><a href="#footer">Returns & exchanges</a><a href="#footer">FAQs</a></div><div><h4>YOUR ACCOUNT</h4><a href="#footer">Sign in</a><a href="#footer">Create account</a><a href="#footer">Wishlist</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Angeluxe Hair. All rights reserved.</span><span>MADE WITH LOVE, WORN WITH CONFIDENCE.</span></div></footer>
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}
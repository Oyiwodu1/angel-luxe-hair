"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Search, ShoppingBag, Menu, X, Heart, Instagram, ChevronRight } from "lucide-react";

const categories = [
  { name: "Everyday Luxe", note: "Effortless styles for every day", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85" },
  { name: "Signature Wigs", note: "Your statement-making look", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85" },
  { name: "Bundles & More", note: "Create a look that is all yours", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85" }
];

const products = [
  { name: "The Amara Body Wave", type: "HD Lace · 20 inches", price: "₦185,000", image: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=85", tag: "BESTSELLER" },
  { name: "The Sade Sleek Straight", type: "13×4 Lace · 18 inches", price: "₦210,000", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85", tag: "NEW" },
  { name: "The Zuri Curly Unit", type: "Glueless · 16 inches", price: "₦165,000", image: "https://images.unsplash.com/photo-1508213719750-5b4c6f2a7f7b?auto=format&fit=crop&w=800&q=85", tag: "CUSTOM FAVOURITE" }
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [notice, setNotice] = useState("");
  const [siteContent, setSiteContent] = useState<{logoUrl?:string|null;heroVideoUrl?:string|null;heroImageUrl?:string|null;categoryImages?:Record<string,string>;promoBannerText?:string|null}>({});

  useEffect(() => { fetch("/api/site-content").then(r => r.json()).then(data => { if (data.settings) setSiteContent(data.settings); }).catch(() => {}); }, []);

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
          <a className="brand brand-logo" href="/" aria-label="Angel Luxe Hair home"><img src={siteContent.logoUrl || "/angel-luxe-logo.svg"} alt="Angel Luxe Hair" /></a>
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
          <div className="hero-image hero-video"><video autoPlay muted loop playsInline poster={siteContent.heroImageUrl || "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1400&q=85"} aria-label="Hair model showcasing a flowing hairstyle"><source src={siteContent.heroVideoUrl || "https://videos.pexels.com/video-files/3998422/3998422-hd_1920_1080_25fps.mp4"} type="video/mp4" /></video><span className="video-caption">YOUR HAIR. YOUR MOMENT. YOUR LUXE.</span></div>
          <div className="hero-stamp"><span>ANGEL LUXE</span><strong>HAIR</strong><small>BEAUTY IN EVERY STRAND</small></div>
        </section>

        <section className="trust-strip">
          <div><span>✧</span> Carefully selected quality</div><div><span>✧</span> Secure checkout</div><div><span>✧</span> Delivery & pickup available</div><div><span>✧</span> A little luxury, always</div>
        </section>

        <section className="section" id="collections">
          <div className="section-heading"><span className="eyebrow">FIND YOUR SIGNATURE LOOK</span><h2>Made to feel like <em>you.</em></h2><p>Explore the styles that make every entrance your own.</p></div>
          <div className="category-grid">
            {categories.map((category) => <a className="category-card" href="/shop" key={category.name}><img src={siteContent.categoryImages?.[category.name] || category.image} alt={category.name} /><div className="category-label"><strong>{category.name}</strong><small>{category.note}</small><span>EXPLORE <ArrowRight size={13} /></span></div></a>)}
          </div>
        </section>

        <section className="featured-section" id="shop">
          <div className="section">
            <div className="featured-top"><div><span className="eyebrow">THE ANGEL LUXE EDIT</span><h2>Our most-loved pieces</h2><p>Beautifully chosen. Ready for your next moment.</p></div><a className="text-link" href="/shop">VIEW ALL PRODUCTS <ArrowRight size={15} /></a></div>
            <div className="product-grid">
              {products.map((product) => <article className="product-card" key={product.name}><div className="product-image-wrap"><img src={product.image} alt={product.name} /><span className="product-tag">{product.tag}</span><button className="wishlist" aria-label={`Save ${product.name} to wishlist`}><Heart size={17} /></button><button className="quick-add" onClick={() => addToBag(product.name)}>ADD TO BAG <span>+</span></button></div><div className="product-info"><div><h3>{product.name}</h3><p>{product.type}</p></div><strong>{product.price}</strong></div></article>)}
            </div>
          </div>
        </section>

        <section className="story-section" id="about">
          <div className="story-image"><img src="https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=1200&q=85" alt="Beauty and hair editorial" /></div>
          <div className="story-copy"><span className="eyebrow">A NOTE FROM ANGEL LUXE</span><h2>Luxury is how<br /><em>you feel.</em></h2><p>At Angel Luxe Hair, we believe the right hair is more than an accessory. It is an expression of confidence, individuality and the beauty that is already yours.</p><p>Find the style that feels like you. We'll take care of the little details.</p><a className="text-link" href="#shop">DISCOVER ANGEL LUXE <ArrowRight size={15} /></a></div>
        </section>

        <section className="newsletter"><span className="eyebrow">A LITTLE LOVE IN YOUR INBOX</span><h2>Stay in the luxe loop.</h2><p>Be first to hear about new arrivals, special offers and hair care notes.</p><form onSubmit={(event) => { event.preventDefault(); setNotice("Thank you for joining the Angel Luxe list!"); }}><input type="email" placeholder="Your email address" required aria-label="Email address" /><button type="submit">SIGN ME UP <ArrowRight size={14} /></button></form></section>
      </main>

      <footer className="footer"><div className="footer-main"><div><a className="brand footer-brand brand-logo footer-logo" href="/" aria-label="Angel Luxe Hair home"><img src={siteContent.logoUrl || "/angel-luxe-logo.svg"} alt="Angel Luxe Hair" /></a><p>Your crown. Your confidence. Your kind of luxury.</p><a className="social-link" href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Instagram size={17} /> FOLLOW OUR WORLD</a></div><div><h4>EXPLORE</h4><a href="#shop">Shop all</a><a href="#collections">Collections</a><a href="#about">Our story</a></div><div><h4>HELP & INFORMATION</h4><a href="#footer">Contact</a><a href="#footer">Delivery & pickup</a><a href="#footer">Returns & exchanges</a><a href="#footer">FAQs</a></div><div><h4>YOUR ACCOUNT</h4><a href="#footer">Sign in</a><a href="#footer">Create account</a><a href="#footer">Wishlist</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Angel Luxe Hair. All rights reserved.</span><span>MADE WITH LOVE, WORN WITH CONFIDENCE.</span></div></footer>
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </>
  );
}
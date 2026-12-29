"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, Tag, Truck } from "lucide-react";
import "./cart.css";

const initialItems = [
  { id: 1, name: "The Amara Body Wave", detail: "20 inches · HD Lace · Natural Black", price: 185000, quantity: 1, image: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=500&q=85" },
  { id: 2, name: "The Sade Sleek Straight", detail: "18 inches · 13×4 Lace · Natural Black", price: 210000, quantity: 1, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=500&q=85" }
];

const money = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);

export default function CartPage() {
  const [items, setItems] = useState(initialItems);
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(false);
  const [message, setMessage] = useState("");
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);
  const discount = applied ? Math.round(subtotal * 0.1) : 0;
  const updateQuantity = (id: number, amount: number) => setItems(current => current.map(item => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + amount) } : item));
  const removeItem = (id: number) => setItems(current => current.filter(item => item.id !== id));

  return <main className="commerce-page">
    <div className="commerce-top"><Link href="/shop" className="back-link"><ArrowLeft size={15}/> CONTINUE SHOPPING</Link><Link href="/" className="commerce-brand">ANGEL <span>LUXE</span> HAIR</Link><span className="secure-note">SECURE SHOPPING</span></div>
    <div className="commerce-heading"><span className="eyebrow">YOUR SELECTION</span><h1>Your shopping bag<span>.</span></h1><p>Almost there. Your next favourite look is waiting.</p></div>
    {items.length === 0 ? <section className="empty-cart"><ShoppingBag size={35}/><h2>Your bag is waiting for a little luxury.</h2><p>Explore our collection and find your next signature look.</p><Link href="/shop" className="commerce-button">EXPLORE THE COLLECTION <ArrowRight size={15}/></Link></section> :
    <div className="cart-layout"><section className="cart-items"><div className="cart-items-head"><span>PRODUCT</span><span>SUBTOTAL</span></div>
      {items.map(item => <article className="cart-item" key={item.id}><img src={item.image} alt={item.name}/><div className="cart-item-info"><h2>{item.name}</h2><p>{item.detail}</p><div className="quantity-control"><button onClick={() => updateQuantity(item.id, -1)} aria-label="Decrease quantity"><Minus size={13}/></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.id, 1)} aria-label="Increase quantity"><Plus size={13}/></button></div><button className="remove-item" onClick={() => removeItem(item.id)}><Trash2 size={13}/> REMOVE</button></div><strong className="cart-line-price">{money(item.price * item.quantity)}</strong></article>)}
      <div className="coupon-area"><div><Tag size={17}/><span>Have a little something for your order?</span></div><form onSubmit={event => { event.preventDefault(); if (coupon.trim().toUpperCase() === "ANGEL10") { setApplied(true); setMessage("ANGEL10 applied — you saved 10%."); } else { setApplied(false); setMessage("That code isn't valid. Try ANGEL10 for a demo discount."); } }}><input value={coupon} onChange={event => setCoupon(event.target.value)} placeholder="Enter coupon code"/><button type="submit">APPLY</button></form>{message && <small>{message}</small>}</div>
    </section><aside className="order-summary"><h2>Order summary</h2><div className="summary-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>{applied && <div className="summary-line discount-line"><span>ANGEL10 · 10% off</span><strong>−{money(discount)}</strong></div>}<div className="summary-line"><span>Delivery</span><span className="muted">Calculated at checkout</span></div><div className="summary-total"><span>Estimated total</span><strong>{money(subtotal - discount)}</strong></div><p className="summary-hint"><Truck size={16}/> Choose delivery or pickup at checkout.</p><Link href="/checkout" className="commerce-button full">PROCEED TO CHECKOUT <ArrowRight size={15}/></Link><div className="payment-note">SECURE PAYMENT WITH PAYSTACK</div></aside></div>}
    <footer className="commerce-footer">© {new Date().getFullYear()} Angel Luxe Hair · A little luxury, always.</footer>
  </main>;
}

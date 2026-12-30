"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, ImagePlus, LoaderCircle, Save, Truck, UploadCloud, Video } from "lucide-react";
import "../admin.css";

type Settings = {
  logoUrl: string;
  heroVideoUrl: string;
  heroImageUrl: string;
  categoryImages: Record<string, string>;
  promoBannerText: string;
};

const defaults: Settings = {
  logoUrl: "/angel-luxe-logo.svg",
  heroVideoUrl: "",
  heroImageUrl: "",
  categoryImages: {},
  promoBannerText: "A LITTLE LUXURY, DELIVERED TO YOU · COMPLIMENTARY CARE GUIDE WITH EVERY UNIT"
};

export default function WebsiteContentPage() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/site-content").then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load website content.");
      if (data.settings) setSettings({
        logoUrl: data.settings.logoUrl || defaults.logoUrl,
        heroVideoUrl: data.settings.heroVideoUrl || "",
        heroImageUrl: data.settings.heroImageUrl || "",
        categoryImages: data.settings.categoryImages || {},
        promoBannerText: data.settings.promoBannerText || defaults.promoBannerText
      });
    }).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);

  function update(key: keyof Settings, value: string) {
    setSettings(current => ({ ...current, [key]: value }));
  }

  async function upload(file: File | undefined, kind: "image" | "video", target: "logoUrl" | "heroVideoUrl" | "heroImageUrl" | "category", categoryName = "Everyday Luxe") {
    if (!file) return;
    setError(""); setMessage(""); setUploading(target === "category" ? categoryName : target);
    try {
      const validImage = ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type);
      const validVideo = ["video/mp4", "video/webm", "video/quicktime"].includes(file.type);
      if (kind === "image" && !validImage) throw new Error("Choose a JPG, PNG, WEBP or AVIF image.");
      if (kind === "video" && !validVideo) throw new Error("Choose an MP4, WEBM or MOV video.");
      if (file.size > (kind === "video" ? 50 : 10) * 1024 * 1024) throw new Error(kind === "video" ? "Video must be 50 MB or smaller." : "Image must be 10 MB or smaller.");
      const signatureResponse = await fetch("/api/admin/media", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind }) });
      const signatureData = await signatureResponse.json();
      if (!signatureResponse.ok) throw new Error(signatureData.error || "Could not prepare secure upload.");
      const uploadBody = new FormData();
      uploadBody.append("file", file);
      uploadBody.append("api_key", signatureData.apiKey);
      uploadBody.append("timestamp", signatureData.timestamp);
      uploadBody.append("folder", signatureData.folder);
      uploadBody.append("signature", signatureData.signature);
      const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${signatureData.cloudName}/${signatureData.resourceType}/upload`, { method: "POST", body: uploadBody });
      const uploaded = await uploadResponse.json();
      if (!uploadResponse.ok || !uploaded.secure_url) {
        const cloudinaryMessage = typeof uploaded?.error?.message === "string" ? uploaded.error.message : "Cloudinary rejected the upload. Check the Cloudinary account credentials and upload settings.";
        throw new Error(`Cloudinary upload failed: ${cloudinaryMessage}`);
      }
      if (target === "category") setSettings(current => ({ ...current, categoryImages: { ...current.categoryImages, [categoryName]: uploaded.secure_url } }));
      else update(target, uploaded.secure_url);
      setMessage("Upload complete. Remember to save and publish your changes.");
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
    finally { setUploading(""); }
  }

  async function save() {
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/site-content", {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save changes.");
      setMessage("Website content saved. Your homepage will now use these settings.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save changes."); }
    finally { setSaving(false); }
  }

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link href="/" className="admin-brand">ANGEL <span>LUXE</span><small>HAIR · ADMIN STUDIO</small></Link>
      <div className="admin-nav-label">WORKSPACE</div>
      <Link href="/admin" className="admin-nav"><ArrowLeft size={17}/>Overview</Link>
      <Link href="/admin/products" className="admin-nav">Products</Link>
      <Link href="/admin/content" className="admin-nav active"><ImagePlus size={17}/>Website content</Link>\n      <Link href="/admin/delivery" className="admin-nav"><Truck size={17}/>Delivery areas</Link>
      <div className="admin-sidebar-bottom"><div className="admin-avatar">AL</div><div><strong>Store Owner</strong><small>Administrator</small></div></div>
    </aside>
    <main className="admin-main content-manager">
      <header className="admin-topbar"><div><span className="admin-breadcrumb">STORE MANAGEMENT</span><span>›</span><strong>Website content</strong></div><Link href="/" target="_blank" className="content-view-link">View live store ↗</Link></header>
      <section className="admin-welcome"><div><span className="admin-eyebrow">MAKE THE STORE YOURS</span><h1>Website content<span>.</span></h1><p>Update the images and video customers see on your homepage.</p></div></section>
      {loading ? <div className="content-loading"><LoaderCircle/> Loading your website settings…</div> : <>
        {error && <div className="admin-notice content-error">{error} <Link href="/admin/login">Sign in as administrator</Link></div>}
        {message && <div className="admin-notice content-success"><Check size={15}/>{message}</div>}
        <section className="admin-panel content-card">
          <div className="content-card-heading"><div><span className="admin-eyebrow">BRAND IDENTITY</span><h2>Your logo</h2><p>This appears in the website header and footer.</p></div></div>
          <div className="content-editor-row">
            <div className="content-preview logo-preview"><img src={settings.logoUrl || defaults.logoUrl} alt="Angel Luxe Hair logo preview"/></div>
            <div className="content-edit-controls"><label className="content-field">Logo image URL<input value={settings.logoUrl} onChange={e=>update("logoUrl",e.target.value)} placeholder="https://…"/></label><label className="upload-control"><input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml" onChange={e=>upload(e.target.files?.[0],"image","logoUrl")}/><UploadCloud size={16}/>{uploading==="logoUrl"?"Uploading…":"Upload a new logo"}</label><small>PNG, JPG, WEBP or AVIF · max 10 MB</small></div>
          </div>
        </section>
        <section className="admin-panel content-card">
          <div className="content-card-heading"><div><span className="admin-eyebrow">HOMEPAGE HERO</span><h2>Hero video & image</h2><p>The large visual at the top of your homepage.</p></div><span className="content-status">VIDEO FIRST</span></div>
          <div className="content-preview hero-preview">{settings.heroVideoUrl ? <video src={settings.heroVideoUrl} controls muted playsInline/> : settings.heroImageUrl ? <img src={settings.heroImageUrl} alt="Homepage hero preview"/> : <div className="empty-media"><Video size={28}/><strong>No custom hero media uploaded</strong><small>The current website visual will be used.</small></div>}</div>
          <div className="content-edit-grid">
            <div className="content-edit-controls"><label className="content-field">Hero video URL<input value={settings.heroVideoUrl} onChange={e=>update("heroVideoUrl",e.target.value)} placeholder="https://…/hero-video.mp4"/></label><label className="upload-control"><input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={e=>upload(e.target.files?.[0],"video","heroVideoUrl")}/><UploadCloud size={16}/>{uploading==="heroVideoUrl"?"Uploading…":"Upload hero video"}</label><small>MP4, WEBM or MOV · max 50 MB · muted loop playback</small></div>
            <div className="content-edit-controls"><label className="content-field">Fallback hero image URL<input value={settings.heroImageUrl} onChange={e=>update("heroImageUrl",e.target.value)} placeholder="https://…"/></label><label className="upload-control"><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>upload(e.target.files?.[0],"image","heroImageUrl")}/><ImagePlus size={16}/>Upload hero image</label><small>Shown when a video is not set or cannot play.</small></div>
          </div>
        </section>
        <section className="admin-panel content-card">
          <div className="content-card-heading"><div><span className="admin-eyebrow">COLLECTIONS</span><h2>Category imagery</h2><p>Change the visual used for a homepage collection.</p></div></div>
          <div className="category-manager-grid">{["Everyday Luxe","Signature Wigs","Bundles & More","Our Story"].map(category => <div className="category-manager-item" key={category}><label className="content-field">{category} image URL<input value={settings.categoryImages[category] || ""} onChange={e=>setSettings(s=>({...s,categoryImages:{...s.categoryImages,[category]:e.target.value}}))} placeholder="https://…"/></label><label className="upload-control"><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>upload(e.target.files?.[0],"image","category",category)}/><UploadCloud size={15}/>{uploading===category?"Uploading…":"Upload image"}</label>{settings.categoryImages[category] && <img className="category-media-preview" src={settings.categoryImages[category]} alt={category+" preview"}/>}</div>)}</div>
        </section>
        <section className="admin-panel content-card">
          <div className="content-card-heading"><div><span className="admin-eyebrow">STORE ANNOUNCEMENT</span><h2>Announcement bar</h2><p>Short message shown at the very top of the store.</p></div></div>
          <label className="content-field">Announcement text<textarea rows={2} maxLength={160} value={settings.promoBannerText} onChange={e=>update("promoBannerText",e.target.value)} /></label>
        </section>
        <div className="content-save-row"><span>Changes are saved to the store database when you publish.</span><button className="admin-primary-btn" onClick={save} disabled={saving}>{saving?<LoaderCircle size={15} className="spin"/>:<Save size={15}/>} {saving?"SAVING…":"SAVE & PUBLISH"}</button></div>
      </>}
    </main>
  </div>;
}

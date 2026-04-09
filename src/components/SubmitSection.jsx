import { useEffect, useRef, useState } from "react";

const initialForm = {
  title: "",
  merchant: "",
  category: "electronics",
  city: "Online",
  dealMode: "online",
  storeAddress: "",
  publishMode: "published",
  scheduledFor: "",
  currentPrice: "",
  originalPrice: "",
  excerpt: "",
  details: "",
  tags: "",
};

function buildFormFromDeal(deal) {
  if (!deal) {
    return initialForm;
  }

  return {
    title: deal.title || "",
    merchant: deal.merchant || "",
    category: deal.category || "electronics",
    city: deal.city || "Online",
    dealMode: deal.dealMode || "online",
    storeAddress: deal.storeAddress || "",
    publishMode: deal.publishMode || "published",
    scheduledFor: deal.scheduledFor ? deal.scheduledFor.slice(0, 16) : "",
    currentPrice: deal.currentPrice?.toString() || "",
    originalPrice: deal.originalPrice?.toString() || "",
    excerpt: deal.excerpt || "",
    details: deal.details || "",
    tags: Array.isArray(deal.tags) ? deal.tags.join(", ") : "",
  };
}

function SubmitSection({ currentUser, editingDeal, onSubmitDeal, onOpenDashboard, onCancelEdit }) {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: "", message: "" });
  const sectionRef = useRef(null);

  useEffect(() => {
    setForm(buildFormFromDeal(editingDeal));
    setStatus({ type: "", message: "" });
  }, [editingDeal]);

  useEffect(() => {
    if (!editingDeal || !sectionRef.current) {
      return;
    }

    sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [editingDeal]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!currentUser) {
      setStatus({ type: "error", message: "Please log in first so the deal can be stored in your dashboard." });
      return;
    }

    const currentPrice = Number(form.currentPrice);
    const originalPrice = Number(form.originalPrice);

    if (!form.title.trim() || !form.merchant.trim() || !form.excerpt.trim() || !form.details.trim()) {
      setStatus({ type: "error", message: "Please fill in the title, merchant, short summary, and full detail fields." });
      return;
    }

    if (form.dealMode === "physical" && !form.storeAddress.trim()) {
      setStatus({ type: "error", message: "Please add the physical store address so we can show it on Google Maps." });
      return;
    }

    if (form.publishMode === "scheduled" && !form.scheduledFor) {
      setStatus({ type: "error", message: "Please choose a future publish time for scheduled deals." });
      return;
    }

    if (form.publishMode === "scheduled" && new Date(form.scheduledFor).getTime() <= Date.now()) {
      setStatus({ type: "error", message: "Scheduled deals need a future publish time." });
      return;
    }

    if (!currentPrice || !originalPrice || originalPrice <= currentPrice) {
      setStatus({ type: "error", message: "Use valid prices and make sure the original price is higher than the current price." });
      return;
    }

    const discount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);

    const isEditing = Boolean(editingDeal);
    const nextPublishedAt =
      form.publishMode === "published"
        ? editingDeal?.publishMode === "published" && editingDeal?.publishedAt
          ? editingDeal.publishedAt
          : new Date().toISOString()
        : "";

    const newDeal = {
      id: editingDeal?.id || Date.now(),
      ownerId: editingDeal?.ownerId || currentUser.id,
      ownerName: editingDeal?.ownerName || currentUser.name,
      createdAt: editingDeal?.createdAt || new Date().toISOString(),
      publishedAt: nextPublishedAt,
      scheduledFor: form.publishMode === "scheduled" ? form.scheduledFor : "",
      publishMode: form.publishMode,
      title: form.title.trim(),
      merchant: form.merchant.trim(),
      category: form.category,
      city: form.city,
      dealMode: form.dealMode,
      storeAddress: form.dealMode === "physical" ? form.storeAddress.trim() : "",
      temperature: editingDeal?.temperature || 180,
      discount,
      comments: editingDeal?.comments || 0,
      currentPrice,
      originalPrice,
      sponsored: editingDeal?.sponsored || false,
      sponsorTier: editingDeal?.sponsorTier || "",
      sponsorLabel: editingDeal?.sponsorLabel || "",
      excerpt: form.excerpt.trim(),
      details: form.details.trim(),
      highlights: [
        isEditing ? "Updated through the user dashboard" : "Submitted through the user dashboard",
        form.publishMode === "scheduled"
          ? "Scheduled for future publication"
          : "Published directly to the live feed",
        form.dealMode === "physical"
          ? "Includes a physical-store map for easier visits"
          : "Can be extended with screenshots and coupon codes",
      ],
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    try {
      await onSubmitDeal(newDeal);
      setForm(initialForm);
      setStatus({
        type: "success",
        message:
          isEditing
            ? form.publishMode === "scheduled"
              ? "Deal updated and kept on your schedule."
              : "Deal updated successfully."
            : form.publishMode === "scheduled"
              ? "Deal saved to your dashboard and scheduled for future publication."
              : "Deal published and stored in your dashboard.",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message || "Unable to save the deal to the backend.",
      });
    }
  }

  return (
    <section className="submit-section" id="submit" ref={sectionRef}>
      <div className="submit-card">
        <div>
          <p className="eyebrow">Post a deal</p>
          <h2>{editingDeal ? "Edit your deal" : "Create or schedule a deal"}</h2>
          <p>
            {editingDeal
              ? "Update pricing, timing, details, or location without losing the existing deal page."
              : "Logged-in users can now keep a personal history of posted deals and schedule future deals from their dashboard."}
          </p>
          <div className={`form-status ${status.type || "neutral"}`}>
            {status.message || (currentUser
              ? editingDeal
                ? `Editing as ${currentUser.name}.`
                : `Posting as ${currentUser.name}.`
              : "Log in from the user dashboard to start posting and managing deals.")}
          </div>
          {!currentUser ? (
            <button className="button secondary" type="button" onClick={onOpenDashboard}>
              Open user dashboard
            </button>
          ) : editingDeal ? (
            <button className="button secondary" type="button" onClick={onCancelEdit}>
              Cancel edit
            </button>
          ) : null}
        </div>

        <form className="submit-form" onSubmit={handleSubmit}>
          <label>
            Deal title
            <input name="title" type="text" value={form.title} onChange={updateField} placeholder="e.g. NIC Asia cashback on Samsung launch" />
          </label>
          <label>
            Merchant
            <input name="merchant" type="text" value={form.merchant} onChange={updateField} placeholder="e.g. Daraz Nepal" />
          </label>
          <div className="submit-grid">
            <label>
              Deal type
              <select name="dealMode" value={form.dealMode} onChange={updateField}>
                <option value="online">Online</option>
                <option value="physical">Physical store</option>
              </select>
            </label>
            <label>
              Publish mode
              <select name="publishMode" value={form.publishMode} onChange={updateField}>
                <option value="published">Publish now</option>
                <option value="scheduled">Schedule for later</option>
              </select>
            </label>
          </div>
          <div className="submit-grid">
            <label>
              Category
              <select name="category" value={form.category} onChange={updateField}>
                <option value="electronics">Electronics</option>
                <option value="food">Food</option>
                <option value="travel">Travel</option>
                <option value="fashion">Fashion</option>
                <option value="home">Home</option>
              </select>
            </label>
            <label>
              City
              <select name="city" value={form.city} onChange={updateField}>
                <option value="Online">Online</option>
                <option value="Kathmandu">Kathmandu</option>
                <option value="Pokhara">Pokhara</option>
                <option value="Lalitpur">Lalitpur</option>
              </select>
            </label>
          </div>
          {form.publishMode === "scheduled" ? (
            <label>
              Scheduled publish time
              <input name="scheduledFor" type="datetime-local" value={form.scheduledFor} onChange={updateField} />
            </label>
          ) : null}
          {form.dealMode === "physical" ? (
            <label>
              Store address
              <input
                name="storeAddress"
                type="text"
                value={form.storeAddress}
                onChange={updateField}
                placeholder="e.g. Durbar Marg, Kathmandu"
              />
            </label>
          ) : null}
          <div className="submit-grid">
            <label>
              Current price
              <input name="currentPrice" type="number" min="1" value={form.currentPrice} onChange={updateField} placeholder="34999" />
            </label>
            <label>
              Original price
              <input name="originalPrice" type="number" min="1" value={form.originalPrice} onChange={updateField} placeholder="42999" />
            </label>
          </div>
          <label>
            Short summary
            <input name="excerpt" type="text" value={form.excerpt} onChange={updateField} placeholder="One-line reason this deal is worth attention" />
          </label>
          <label>
            Full details
            <textarea name="details" rows="4" value={form.details} onChange={updateField} placeholder="Explain the discount, payment conditions, expiry, and why members should care" />
          </label>
          <label>
            Tags
            <input name="tags" type="text" value={form.tags} onChange={updateField} placeholder="cashback, festival, smartphone" />
          </label>
          <button className="button primary wide" type="submit">
            {editingDeal
              ? form.publishMode === "scheduled"
                ? "Update scheduled deal"
                : "Update deal"
              : form.publishMode === "scheduled"
                ? "Schedule deal"
                : "Publish deal"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default SubmitSection;

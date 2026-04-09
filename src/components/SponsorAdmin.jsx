import { sponsorTierOptions } from "../data/deals";

const invoiceOptions = [
  { value: "draft", label: "Draft invoice" },
  { value: "sent", label: "Invoice sent" },
  { value: "paid", label: "Paid" },
];

function SponsorAdmin({
  deals,
  isLoggedIn,
  loginForm,
  loginError,
  onLoginChange,
  onLogin,
  onLogout,
  onUpdateSponsor,
}) {
  if (!isLoggedIn) {
    return (
      <section className="sponsor-admin-section" id="sponsor-admin">
        <div className="section-heading split">
          <div>
            <p className="eyebrow">Sponsor admin</p>
            <h2>Local admin login</h2>
          </div>
          <p className="section-copy">Use the local demo credentials to manage sponsored placements, invoices, and booking windows.</p>
        </div>

        <div className="admin-login-card">
          <div>
            <span className="sponsored-badge">Demo access</span>
            <h3>Sponsor dashboard sign-in</h3>
            <p>Email: `admin@dealdoko.test`</p>
            <p>Password: `nepaldeals`</p>
          </div>

          <form className="submit-form" onSubmit={onLogin}>
            <label>
              Email
              <input
                name="email"
                type="email"
                value={loginForm.email}
                onChange={onLoginChange}
                placeholder="admin@dealdoko.test"
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                value={loginForm.password}
                onChange={onLoginChange}
                placeholder="nepaldeals"
              />
            </label>
            <div className={`form-status ${loginError ? "error" : "neutral"}`}>
              {loginError || "This is a local demo gate for the sponsorship workflow."}
            </div>
            <button className="button primary" type="submit">Open sponsor dashboard</button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="sponsor-admin-section" id="sponsor-admin">
      <div className="section-heading split">
        <div>
          <p className="eyebrow">Sponsor manager</p>
          <h2>Turn deals into paid placements</h2>
        </div>
        <div className="admin-topbar">
          <p className="section-copy">This acts like a lightweight admin and pricing panel so you can test monetization without a backend yet.</p>
          <button className="button secondary" type="button" onClick={onLogout}>Log out</button>
        </div>
      </div>

      <div className="sponsor-pricing-grid">
        {sponsorTierOptions.map((tier) => (
          <article className="pricing-card" key={tier.value}>
            <span className="sponsored-badge">{tier.label}</span>
            <h3>{tier.price}</h3>
            <p>{tier.description}</p>
          </article>
        ))}
      </div>

      <div className="sponsor-admin-list">
        {deals.map((deal) => (
          <article className="sponsor-admin-card" key={deal.id}>
            <div>
              <strong>{deal.title}</strong>
              <p>{deal.merchant}</p>
              <div className="admin-metrics">
                <span>{deal.sponsorStats?.views ?? 0} views</span>
                <span>{deal.sponsorStats?.clicks ?? 0} clicks</span>
                <span>{deal.sponsorStats?.ctr ?? "0.0%"} CTR</span>
              </div>
            </div>
            <div className="sponsor-admin-controls">
              <label>
                Placement
                <select
                  value={deal.sponsored ? deal.sponsorTier || "featured-card" : "none"}
                  onChange={(event) => onUpdateSponsor(deal.id, "tier", event.target.value)}
                >
                  <option value="none">Not sponsored</option>
                  {sponsorTierOptions.map((tier) => (
                    <option key={tier.value} value={tier.value}>
                      {tier.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="submit-grid">
                <label>
                  Starts
                  <input
                    type="date"
                    value={deal.sponsorBooking?.startDate || ""}
                    onChange={(event) => onUpdateSponsor(deal.id, "startDate", event.target.value)}
                  />
                </label>
                <label>
                  Ends
                  <input
                    type="date"
                    value={deal.sponsorBooking?.endDate || ""}
                    onChange={(event) => onUpdateSponsor(deal.id, "endDate", event.target.value)}
                  />
                </label>
              </div>
              <label>
                Invoice
                <select
                  value={deal.sponsorBooking?.invoiceStatus || "draft"}
                  onChange={(event) => onUpdateSponsor(deal.id, "invoiceStatus", event.target.value)}
                >
                  {invoiceOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className={`form-status compact ${deal.sponsored ? "success" : "neutral"}`}>
                {deal.sponsored
                  ? `${deal.sponsorLabel || "Sponsored"}${deal.sponsorBooking?.invoiceStatus ? ` • ${deal.sponsorBooking.invoiceStatus}` : ""}`
                  : "Organic listing"}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default SponsorAdmin;

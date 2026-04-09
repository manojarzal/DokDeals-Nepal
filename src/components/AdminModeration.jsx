function AdminModeration({
  isAdminLoggedIn,
  adminForm,
  adminError,
  moderationQueue,
  moderationSummary,
  onAdminFieldChange,
  onAdminLogin,
  onAdminLogout,
  onUpdateDealStatus,
  onUpdateCommentStatus,
}) {
  if (!isAdminLoggedIn) {
    return (
      <section className="sponsor-admin-section" id="admin">
        <div className="section-heading split">
          <div>
            <p className="eyebrow">Admin moderation</p>
            <h2>Review deals and community activity</h2>
          </div>
        </div>

        <div className="admin-login-card">
          <div>
            <span className="sponsored-badge">Internal access</span>
            <h3>Moderation dashboard</h3>
            <p>Use the internal admin account to review newly posted deals, hide problematic content, and keep the community feed clean.</p>
          </div>

          <form className="submit-form" onSubmit={onAdminLogin}>
            <label>
              Admin email
              <input
                name="email"
                type="email"
                value={adminForm.email}
                onChange={onAdminFieldChange}
                placeholder="admin@dealdoko.test"
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                value={adminForm.password}
                onChange={onAdminFieldChange}
                placeholder="Internal password"
              />
            </label>
            <div className={`form-status ${adminError ? "error" : "neutral"}`}>
              {adminError || "Use the internal admin login to open moderation controls."}
            </div>
            <button className="button primary" type="submit">Open moderation</button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="sponsor-admin-section" id="admin">
      <div className="section-heading split">
        <div>
          <p className="eyebrow">Admin moderation</p>
          <h2>Content review dashboard</h2>
        </div>
        <div className="admin-topbar">
          <p className="section-copy">Approve quality content, hide weak or problematic posts, and keep the live feed trustworthy.</p>
          <button className="button secondary" type="button" onClick={onAdminLogout}>Log out</button>
        </div>
      </div>

      <div className="dashboard-grid user-overview-grid">
        <article className="dashboard-card">
          <p className="card-label">Pending deals</p>
          <h3>{moderationSummary.pendingDeals}</h3>
          <p>New or unreviewed deal posts waiting for moderation.</p>
        </article>
        <article className="dashboard-card">
          <p className="card-label">Hidden deals</p>
          <h3>{moderationSummary.hiddenDeals}</h3>
          <p>These are removed from the public feed until reapproved.</p>
        </article>
        <article className="dashboard-card">
          <p className="card-label">Hidden comments</p>
          <h3>{moderationSummary.hiddenComments}</h3>
          <p>Suppressed community messages no longer visible publicly.</p>
        </article>
      </div>

      <div className="moderation-layout">
        <section className="detail-panel">
          <div className="section-heading split">
            <div>
              <p className="eyebrow">Deal queue</p>
              <h2>Review posted deals</h2>
            </div>
          </div>

          <div className="moderation-list">
            {moderationQueue.deals.length ? (
              moderationQueue.deals.map((item) => (
                <article className="moderation-card" key={item.id}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.ownerName} • {item.merchant} • {item.city}</p>
                    <div className="admin-metrics">
                      <span>{item.publishMode}</span>
                      <span>{item.moderationStatus}</span>
                    </div>
                  </div>
                  <div className="deal-actions">
                    <button className="button secondary" type="button" onClick={() => onUpdateDealStatus(item.id, "approved")}>
                      Approve
                    </button>
                    <button className="button icon-button" type="button" onClick={() => onUpdateDealStatus(item.id, "hidden")}>
                      Hide
                    </button>
                    <button className="button secondary" type="button" onClick={() => onUpdateDealStatus(item.id, "pending")}>
                      Mark pending
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="hidden-state">No deals need moderation right now.</div>
            )}
          </div>
        </section>

        <section className="detail-panel">
          <div className="section-heading split">
            <div>
              <p className="eyebrow">Comment queue</p>
              <h2>Review community comments</h2>
            </div>
          </div>

          <div className="moderation-list">
            {moderationQueue.comments.length ? (
              moderationQueue.comments.map((item) => (
                <article className="moderation-card" key={item.id}>
                  <div>
                    <strong>{item.userName}</strong>
                    <p>{item.body}</p>
                    <div className="admin-metrics">
                      <span>{item.dealTitle}</span>
                      <span>{item.moderationStatus}</span>
                    </div>
                  </div>
                  <div className="deal-actions">
                    <button className="button secondary" type="button" onClick={() => onUpdateCommentStatus(item.id, "approved")}>
                      Approve
                    </button>
                    <button className="button icon-button" type="button" onClick={() => onUpdateCommentStatus(item.id, "hidden")}>
                      Hide
                    </button>
                    <button className="button secondary" type="button" onClick={() => onUpdateCommentStatus(item.id, "pending")}>
                      Mark pending
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="hidden-state">No comments need moderation right now.</div>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

export default AdminModeration;

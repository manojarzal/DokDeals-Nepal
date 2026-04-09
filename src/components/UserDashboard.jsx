import { getDealLifecycleLabel } from "../utils/deals";
import { formatPrice } from "../utils/format";

function UserDashboard({
  currentUser,
  backendMode,
  loginForm,
  authError,
  userDeals,
  onAuthFieldChange,
  onAuthSubmit,
  onLogout,
  onOpenDeal,
  onEditDeal,
  onPublishNow,
  onDeleteDeal,
}) {
  if (!currentUser) {
    return (
      <section className="user-dashboard-section" id="dashboard">
        <div className="section-heading split">
          <div>
            <p className="eyebrow">User dashboard</p>
            <h2>Login to manage your deals</h2>
          </div>
          <a className="button primary" href="#/signup">Sign up</a>
        </div>

        <div className="admin-login-card">
          <div>
            <span className="sponsored-badge">User access</span>
            <h3>Welcome back</h3>
            <p>Logged-in users can post deals, store their history, and schedule future deals from one dashboard.</p>
          </div>

          <form className="submit-form" onSubmit={onAuthSubmit}>
            <label>
              Email
              <input
                name="email"
                type="email"
                value={loginForm.email}
                onChange={onAuthFieldChange}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                value={loginForm.password}
                onChange={onAuthFieldChange}
                placeholder="Create a password"
              />
            </label>
            <div className={`form-status ${authError ? "error" : "neutral"}`}>
              {authError || (backendMode === "supabase"
                ? "Connected to Supabase auth and database."
                : "Running in local prototype mode until Supabase keys are added.")}
            </div>
            <button className="button primary" type="submit">Open dashboard</button>
          </form>
        </div>
      </section>
    );
  }

  const scheduledDeals = userDeals.filter((deal) => deal.publishMode === "scheduled");
  const publishedDeals = userDeals.filter((deal) => deal.publishMode !== "scheduled" && deal.moderationStatus !== "hidden");
  const hiddenDeals = userDeals.filter((deal) => deal.moderationStatus === "hidden");

  return (
    <section className="user-dashboard-section" id="dashboard">
      <div className="section-heading split">
        <div>
          <p className="eyebrow">User dashboard</p>
          <h2>{currentUser.name}'s deals</h2>
        </div>
        <div className="admin-topbar">
          <p className="section-copy">Manage your published history and anything scheduled for the future.</p>
          <button className="button secondary" type="button" onClick={onLogout}>Log out</button>
        </div>
      </div>

      <div className="dashboard-grid user-overview-grid">
        <article className="dashboard-card">
          <p className="card-label">Published</p>
          <h3>{publishedDeals.length} deals live</h3>
          <p>These are visible in the public feed and on their own deal pages.</p>
        </article>
        <article className="dashboard-card">
          <p className="card-label">Scheduled</p>
          <h3>{scheduledDeals.length} queued</h3>
          <p>These stay private until their scheduled publish time arrives.</p>
        </article>
        <article className="dashboard-card">
          <p className="card-label">Hidden</p>
          <h3>{hiddenDeals.length} moderated</h3>
          <p>These deals are still editable here, but they no longer appear in the public feed.</p>
        </article>
      </div>

      <div className="sponsor-admin-list">
        {userDeals.length === 0 ? (
          <div className="hidden-state">You have not posted any deals yet. Use the post form below to create one now or schedule one for later.</div>
        ) : (
          userDeals.map((deal) => (
            <article className="sponsor-admin-card" key={deal.id}>
              <div>
                <strong>{deal.title}</strong>
                <p>{deal.merchant}</p>
                <div className="admin-metrics">
                  <span>{getDealLifecycleLabel(deal)}</span>
                  <span>{deal.moderationStatus === "hidden" ? "Hidden by admin" : deal.moderationStatus === "pending" ? "Pending review" : "Approved"}</span>
                  <span>{formatPrice(deal.currentPrice)}</span>
                  {deal.scheduledFor ? <span>{new Date(deal.scheduledFor).toLocaleString()}</span> : null}
                </div>
              </div>
              <div className="sponsor-admin-controls">
                <div className={`form-status compact ${
                  deal.moderationStatus === "hidden"
                    ? "error"
                    : deal.publishMode === "scheduled" || deal.moderationStatus === "pending"
                      ? "neutral"
                      : "success"
                }`}>
                  {deal.moderationStatus === "hidden"
                    ? "Hidden from the public site by moderation"
                    : deal.publishMode === "scheduled"
                      ? `Scheduled for ${new Date(deal.scheduledFor).toLocaleString()}`
                      : deal.moderationStatus === "pending"
                        ? "Published but pending moderation review"
                        : `Published${deal.publishedAt ? ` on ${new Date(deal.publishedAt).toLocaleDateString()}` : ""}`}
                </div>
                <div className="deal-actions">
                  {deal.moderationStatus !== "hidden" ? (
                    <button className="button secondary" type="button" onClick={() => onOpenDeal(deal.id)}>
                      Open deal page
                    </button>
                  ) : null}
                  <button className="button secondary" type="button" onClick={() => onEditDeal(deal.id)}>
                    Edit
                  </button>
                  {deal.publishMode === "scheduled" ? (
                    <button className="button secondary" type="button" onClick={() => onPublishNow(deal.id)}>
                      Publish now
                    </button>
                  ) : null}
                  <button className="button icon-button" type="button" onClick={() => onDeleteDeal(deal.id)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default UserDashboard;

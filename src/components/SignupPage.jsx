import SiteNav from "./SiteNav";

function SignupPage({
  form,
  error,
  onFieldChange,
  onSubmit,
  savedCount,
  currentUser,
  backendMode,
  onLogout,
  notifications,
  unreadNotificationCount,
  onOpenNotifications,
}) {
  return (
    <div className="page-shell">
      <header className="site-header" id="top">
        <SiteNav
          savedCount={savedCount}
          currentUser={currentUser}
          onLogout={onLogout}
          notifications={notifications}
          unreadNotificationCount={unreadNotificationCount}
          onOpenNotifications={onOpenNotifications}
        />
      </header>

      <main className="deal-page">
        <section className="user-dashboard-section">
          <div className="section-heading split">
            <div>
              <p className="eyebrow">Create account</p>
              <h2>Sign up to post and schedule deals</h2>
            </div>
            <p className="section-copy">
              {backendMode === "supabase"
                ? "Your account will be created in Supabase."
                : "Your account stays local until Supabase keys are configured."}
            </p>
          </div>

          <div className="admin-login-card">
            <div>
              <span className="sponsored-badge">User access</span>
              <h3>Join DokoDeals</h3>
              <p>Create an account to manage your personal deal history and schedule future deals.</p>
            </div>

            <form className="submit-form" onSubmit={onSubmit}>
              <label>
                Name
                <input name="name" type="text" value={form.name} onChange={onFieldChange} placeholder="Your name" />
              </label>
              <label>
                Email
                <input name="email" type="email" value={form.email} onChange={onFieldChange} placeholder="you@example.com" />
              </label>
              <label>
                Password
                <input name="password" type="password" value={form.password} onChange={onFieldChange} placeholder="Create a password" />
              </label>
              <div className={`form-status ${error ? "error" : "neutral"}`}>
                {error || "After signup, you'll be redirected to your personal dashboard."}
              </div>
              <button className="button primary" type="submit">Create account</button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}

export default SignupPage;

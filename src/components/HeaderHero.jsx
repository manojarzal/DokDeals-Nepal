import { formatPrice } from "../utils/format";
import SiteNav from "./SiteNav";

function HeaderHero({
  dealCount,
  averageSavings,
  totalComments,
  hottestDeal,
  savedCount,
  currentUser,
  onLogout,
  notifications,
  unreadNotificationCount,
  onOpenNotifications,
}) {
  return (
    <header className="site-header" id="top">
      <div className="announcement-bar">
        <span>New on DokoDeals</span>
        <a href="#feed">Explore today's hottest offers</a>
      </div>

      <SiteNav
        savedCount={savedCount}
        currentUser={currentUser}
        onLogout={onLogout}
        notifications={notifications}
        unreadNotificationCount={unreadNotificationCount}
        onOpenNotifications={onOpenNotifications}
      />

      <div className="subnav-bar" aria-label="Browse sections">
        <a href="#feed">All deals</a>
        <a href="#feed">Electronics</a>
        <a href="#feed">Food</a>
        <a href="#feed">Travel</a>
        <a href="#feed">Home</a>
        <a href="#/dashboard">My deals</a>
      </div>

      <section className="hero-compact">
        <div className="hero-copy compact">
          <p className="eyebrow">Automated savings for Nepal</p>
          <h1>Find the best deals before everyone else.</h1>
          <p className="hero-text">
            DokoDeals brings top discounts, community picks, and local store offers into one clean feed for faster decisions.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#feed">Browse deals</a>
            <a className="button secondary" href="#/dashboard">Post a deal</a>
          </div>
          <div className="hero-inline-stats">
            <span>{dealCount} live offers</span>
            <span>{averageSavings}% average savings</span>
            <span>{totalComments}+ community comments</span>
          </div>
        </div>

        <div className="hero-stats compact" aria-label="Deal platform stats">
          <article>
            <strong>{dealCount}</strong>
            <span>Live deals</span>
          </article>
          <article>
            <strong>{averageSavings}%</strong>
            <span>Avg savings</span>
          </article>
          <article>
            <strong>{totalComments}+</strong>
            <span>Comments</span>
          </article>
        </div>

        <aside className="hero-panel compact" aria-label="Featured hot deal">
          <div className="hero-visual">
            <div className="hero-orb hero-orb-large" />
            <div className="hero-orb hero-orb-small" />
            <div className="hero-device">
              <div className="hero-device-top">
                <span className="hero-device-dot" />
                <span className="hero-device-dot" />
                <span className="hero-device-dot" />
              </div>
              <div className="hero-device-body">
                <div className="signal-row">
                  <span className="signal live">Hot now</span>
                  <span className="signal muted">{hottestDeal.merchant}</span>
                </div>
                <div className="featured-hot compact">
                  <h2>{hottestDeal.title}</h2>
                  <div className="price-line">
                    <strong>{formatPrice(hottestDeal.currentPrice)}</strong>
                    <span>{formatPrice(hottestDeal.originalPrice)}</span>
                  </div>
                  <div className="drawer-meta">
                    <span>{hottestDeal.temperature} deg</span>
                    <span>{hottestDeal.comments} comments</span>
                    <span>{hottestDeal.city}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-floating-card">
              <strong>Popular right now</strong>
              <span>{hottestDeal.merchant}</span>
              <span>{hottestDeal.discount}% off</span>
            </div>
          </div>
        </aside>
      </section>
    </header>
  );
}

export default HeaderHero;

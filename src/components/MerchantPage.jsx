import {
  buildMerchantGoogleMapsEmbedLink,
  buildMerchantGoogleMapsLink,
  categoryLabel,
  formatPrice,
} from "../utils/format";
import SiteNav from "./SiteNav";

function MerchantPage({
  merchant,
  merchantDeals,
  nearbyDeals,
  savedDeals,
  savedCount,
  currentUser,
  onLogout,
  onOpenDeal,
  onBack,
  onToggleSave,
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

      <main className="merchant-page">
        <div className="merchant-page-header">
          <button className="button secondary" type="button" onClick={onBack}>
            Back to deals
          </button>
          <span className="chip">{merchant.type}</span>
        </div>

        <section className="merchant-hero-card">
          <div className="merchant-hero-copy">
            <p className="eyebrow">Merchant profile</p>
            <h1 className="merchant-page-title">{merchant.name}</h1>
            <p className="hero-text">{merchant.tagline || merchant.description}</p>
            <div className="merchant-meta-row">
              <span>{merchant.city}</span>
              {merchant.coverage ? <span>{merchant.coverage}</span> : null}
              <span>{merchantDeals.length} live deals</span>
            </div>
            <div className="detail-tags">
              {(merchant.serviceModes || []).map((mode) => (
                <span className="chip" key={mode}>{mode}</span>
              ))}
            </div>
            <div className="deal-actions">
              {merchant.address ? (
                <a className="button primary" href={buildMerchantGoogleMapsLink(merchant)} target="_blank" rel="noreferrer">
                  Open store in Google Maps
                </a>
              ) : null}
              <a className="button secondary" href="#feed">
                Browse all deals
              </a>
            </div>
          </div>

          <div className="merchant-metric-grid">
            <article className="detail-panel">
              <p className="eyebrow">Presence</p>
              <strong>{merchant.coverage || merchant.city}</strong>
              <p className="detail-copy">{merchant.address || "Online-first merchant presence."}</p>
            </article>
            <article className="detail-panel">
              <p className="eyebrow">What works</p>
              <div className="detail-tags">
                {(merchant.specialties || []).map((specialty) => (
                  <span className="chip" key={specialty}>{specialty}</span>
                ))}
              </div>
            </article>
            <article className="detail-panel">
              <p className="eyebrow">Why it matters</p>
              <p className="detail-copy">{merchant.description}</p>
            </article>
          </div>
        </section>

        <section className="merchant-page-grid">
          <div className="merchant-page-main">
            <section className="detail-panel">
              <div className="section-heading split">
                <div>
                  <p className="eyebrow">Live deals</p>
                  <h2>{merchant.name} on DokoDeals</h2>
                </div>
                <p className="section-copy">Open any live offer from this merchant and jump straight into voting, comments, and savings details.</p>
              </div>

              <div className="merchant-deal-list">
                {merchantDeals.length ? (
                  merchantDeals.map((deal) => {
                    const isSaved = savedDeals.includes(deal.id);

                    return (
                      <article className="deal-card compact" key={deal.id}>
                        <div className="heat-column">
                          <strong className="heat-score">{deal.temperature}</strong>
                          <span className="heat-pill">Hot</span>
                          <span className="vote-balance">+{deal.upvotes} / -{deal.downvotes}</span>
                        </div>
                        <div className="deal-content">
                          <div className="deal-topline">
                            <span className="chip">{categoryLabel(deal.category)}</span>
                            <span>{deal.city}</span>
                            <span>{deal.comments} comments</span>
                            <span>{deal.discount}% off</span>
                          </div>
                          <h3>{deal.title}</h3>
                          <p>{deal.excerpt}</p>
                          <div className="card-footer">
                            <span>{formatPrice(deal.currentPrice)}</span>
                            <span>Was {formatPrice(deal.originalPrice)}</span>
                            <span>Score {deal.voteScore}</span>
                          </div>
                          <div className="deal-actions">
                            <button className="button secondary" type="button" onClick={() => onOpenDeal(deal.id)}>
                              Open deal
                            </button>
                            <button
                              className={`button icon-button ${isSaved ? "active" : ""}`}
                              type="button"
                              onClick={() => onToggleSave(deal.id)}
                            >
                              {isSaved ? "Saved" : "Save deal"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="hidden-state">No live deals from this merchant right now. Their profile is ready for the next campaign drop.</div>
                )}
              </div>
            </section>

            <section className="detail-panel">
              <div className="section-heading split">
                <div>
                  <p className="eyebrow">Nearby discovery</p>
                  <h2>More deals around {merchant.city}</h2>
                </div>
                <p className="section-copy">Useful cross-shopping options if the user is already planning a trip to the area.</p>
              </div>

              <div className="merchant-nearby-grid">
                {nearbyDeals.length ? (
                  nearbyDeals.map((deal) => (
                    <article className="merchant-nearby-card" key={deal.id}>
                      <span className="chip">{categoryLabel(deal.category)}</span>
                      <h3>{deal.title}</h3>
                      <p>{deal.excerpt}</p>
                      <div className="card-footer">
                        <span>{deal.merchant}</span>
                        <span>{deal.city}</span>
                        <span>{deal.comments} comments</span>
                      </div>
                      <button className="button secondary" type="button" onClick={() => onOpenDeal(deal.id)}>
                        Open deal
                      </button>
                    </article>
                  ))
                ) : (
                  <div className="hidden-state">No nearby city matches yet. More local deals will appear here as the community grows.</div>
                )}
              </div>
            </section>
          </div>

          <aside className="merchant-page-side">
            <section className="detail-panel">
              <p className="eyebrow">Store location</p>
              {merchant.address ? (
                <>
                  <p className="detail-copy">{merchant.address}</p>
                  <div className="map-frame">
                    <iframe
                      title={`Map for ${merchant.name}`}
                      src={buildMerchantGoogleMapsEmbedLink(merchant)}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                </>
              ) : (
                <p className="detail-copy">This merchant is currently represented as an online-first profile, so there is no mapped storefront yet.</p>
              )}
            </section>

            <section className="detail-panel">
              <p className="eyebrow">Merchant snapshot</p>
              <div className="drawer-meta merchant-summary-list">
                <span>{merchant.type}</span>
                <span>{merchant.city}</span>
                <span>{merchantDeals.length} live deals</span>
                <span>{nearbyDeals.length} nearby picks</span>
              </div>
            </section>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default MerchantPage;

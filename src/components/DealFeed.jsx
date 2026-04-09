import { sponsorTierOptions } from "../data/deals";
import { categoryLabel, formatPrice } from "../utils/format";

function SponsorRail({ title, deals, onOpenDeal }) {
  if (!deals.length) {
    return null;
  }

  return (
    <aside className="sponsor-rail">
      <div className="section-heading">
        <p className="eyebrow">Sponsored</p>
        <h2>{title}</h2>
      </div>
      <div className="sponsor-rail-list">
        {deals.map((deal) => (
          <article className="sponsored-card rail" key={deal.id}>
            <span className="sponsored-badge">{deal.sponsorLabel || "Sponsored"}</span>
            <h3>{deal.title}</h3>
            <p>{deal.excerpt}</p>
            <div className="card-footer">
              <span>{sponsorTierOptions.find((tier) => tier.value === deal.sponsorTier)?.label || "Sponsored"}</span>
              <span>{deal.merchant}</span>
            </div>
            <button className="button primary" type="button" onClick={() => onOpenDeal(deal.id)}>
              Open deal
            </button>
          </article>
        ))}
      </div>
    </aside>
  );
}

function DealFeed({
  search,
  setSearch,
  category,
  setCategory,
  city,
  setCity,
  sort,
  setSort,
  filteredDeals,
  sponsoredDeals,
  savedDeals,
  onReset,
  onOpenDeal,
  onOpenMerchant,
  onToggleSave,
}) {
  const leftSponsored = sponsoredDeals.slice(0, 1);
  const rightSponsored = sponsoredDeals.slice(1);

  return (
    <section className="feed-section landing-feed" id="feed">
      <div className="feed-shell">
        <SponsorRail title="Top placement" deals={leftSponsored} onOpenDeal={onOpenDeal} />

        <div className="feed-main feature-column">
          <div className="section-heading split">
            <div>
              <p className="eyebrow">Live deal feed</p>
              <h2>Latest deals</h2>
            </div>
            <p className="section-copy">A cleaner, faster deal stream with filters up top and community-ranked offers in the center.</p>
          </div>

          <div className="feed-controls">
            <label>
              Search
              <input
                type="search"
                placeholder="Search phones, momo, flights, cashback..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>

            <label>
              Category
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="all">All categories</option>
                <option value="electronics">Electronics</option>
                <option value="food">Food</option>
                <option value="travel">Travel</option>
                <option value="fashion">Fashion</option>
                <option value="home">Home</option>
              </select>
            </label>

            <label>
              City
              <select value={city} onChange={(event) => setCity(event.target.value)}>
                <option value="all">All cities</option>
                <option value="Kathmandu">Kathmandu</option>
                <option value="Pokhara">Pokhara</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Online">Online</option>
              </select>
            </label>

            <label>
              Sort
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="temperature">Hottest first</option>
                <option value="discount">Biggest discount</option>
                <option value="comments">Most discussed</option>
                <option value="price">Lowest current price</option>
              </select>
            </label>
          </div>

          <div className="feed-toolbar">
            <div>
              <strong>{filteredDeals.length} deals</strong>
              <span> ready to browse</span>
            </div>
            <button className="button secondary" type="button" onClick={onReset}>
              Reset filters
            </button>
          </div>

          <div className="deal-list">
            {filteredDeals.length === 0 ? (
              <div className="hidden-state">
                No deals matched those filters. Try a broader search or reset the city and category.
              </div>
            ) : (
              filteredDeals.map((deal) => {
                const isSaved = savedDeals.includes(deal.id);

                return (
                  <article className="deal-card" key={deal.id}>
                    <div className="heat-column">
                      <strong className="heat-score">{deal.temperature}</strong>
                      <span className="heat-pill">Hot</span>
                      <span className="vote-balance">+{deal.upvotes} / -{deal.downvotes}</span>
                    </div>
                    <div className="deal-content">
                      <div className="deal-topline">
                        <span className="chip">{categoryLabel(deal.category)}</span>
                        {deal.sponsored ? <span className="sponsored-badge inline">{deal.sponsorLabel || "Sponsored"}</span> : null}
                        <button className="inline-link-button" type="button" onClick={() => onOpenMerchant(deal.merchantSlug)}>
                          {deal.merchant}
                        </button>
                        <span>{deal.city}</span>
                        <span>{deal.comments} comments</span>
                        {deal.storeAddress ? <span>Map available</span> : <span>Online deal</span>}
                      </div>
                      <h3>{deal.title}</h3>
                      <p>{deal.excerpt}</p>
                      <div className="card-footer">
                        <span>{formatPrice(deal.currentPrice)}</span>
                        <span>{deal.discount}% off</span>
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
            )}
          </div>
        </div>

        <SponsorRail title="Featured brands" deals={rightSponsored} onOpenDeal={onOpenDeal} />
      </div>
    </section>
  );
}

export default DealFeed;

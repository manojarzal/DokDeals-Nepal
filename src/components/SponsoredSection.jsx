import { formatPrice } from "../utils/format";

import { sponsorTierOptions } from "../data/deals";

function SponsoredSection({ deals, onOpenDeal }) {
  if (!deals.length) {
    return null;
  }

  return (
    <section className="sponsored-section" id="sponsored">
      <div className="section-heading split">
        <div>
          <p className="eyebrow">Sponsored placements</p>
          <h2>Paid visibility for brands and stores</h2>
        </div>
        <p className="section-copy">This is the monetization layer: clearly labeled promotions that still feel native to the browsing experience.</p>
      </div>

      <div className="sponsored-grid">
        {deals.map((deal) => (
          <article className="sponsored-card" key={deal.id}>
            <span className="sponsored-badge">{deal.sponsorLabel || "Sponsored"}</span>
            <h3>{deal.title}</h3>
            <p>{deal.excerpt}</p>
            <div className="card-footer">
              <span>{sponsorTierOptions.find((tier) => tier.value === deal.sponsorTier)?.label || "Sponsored"}</span>
              <span>{deal.merchant}</span>
              <span>{formatPrice(deal.currentPrice)}</span>
              <span>{deal.discount}% off</span>
            </div>
            <button className="button primary" type="button" onClick={() => onOpenDeal(deal.id)}>
              View sponsored deal
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default SponsoredSection;

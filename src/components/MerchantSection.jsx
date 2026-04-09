function MerchantSection({ merchants, onOpenMerchant }) {
  return (
    <section className="merchant-section" id="merchants">
      <div className="section-heading">
        <p className="eyebrow">Featured merchants</p>
        <h2>Where Nepal shoppers already spend time</h2>
      </div>
      <div className="merchant-grid">
        {merchants.map((merchant) => (
          <article className="merchant-card" key={merchant.name}>
            <span>{merchant.type}</span>
            <h3>{merchant.name}</h3>
            <p>{merchant.description}</p>
            <div className="card-footer">
              <span>{merchant.city}</span>
              <span>{merchant.liveDeals || 0} live deals</span>
            </div>
            <button className="button secondary" type="button" onClick={() => onOpenMerchant(merchant.slug)}>
              Open merchant
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default MerchantSection;

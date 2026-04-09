function DashboardSection({ fastestCategory, savedTitles, hasSavedDeals }) {
  return (
    <section className="dashboard-section">
      <div className="section-heading split">
        <div>
          <p className="eyebrow">Member dashboard</p>
          <h2>What bargain hunters care about right now</h2>
        </div>
        <p className="section-copy">This is the bridge from prototype to real application structure.</p>
      </div>

      <div className="dashboard-grid">
        <article className="dashboard-card emphasis">
          <p className="card-label">Best time to buy</p>
          <h3>Electronics deals peak before Dashain and card promo weekends</h3>
          <p>Average stackable discount across top tech offers is trending above the usual baseline.</p>
        </article>
        <article className="dashboard-card">
          <p className="card-label">Fastest moving category</p>
          <h3>{fastestCategory}</h3>
          <p>Measured by combined heat and comment velocity across the current feed.</p>
        </article>
        <article className="dashboard-card">
          <p className="card-label">Most bookmarked</p>
          <h3>{hasSavedDeals ? savedTitles : "Start saving deals to build this list"}</h3>
          <p>Bookmarks help members return to offers before price drops expire.</p>
        </article>
      </div>
    </section>
  );
}

export default DashboardSection;

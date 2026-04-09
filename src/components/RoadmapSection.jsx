function RoadmapSection() {
  return (
    <section className="launch-section" id="launch">
      <div className="section-heading split">
        <div>
          <p className="eyebrow">From mockup to startup</p>
          <h2>What we can build next</h2>
        </div>
        <p className="section-copy">The app shell is now ready for auth, APIs, and backend persistence.</p>
      </div>
      <div className="roadmap-grid">
        <article><strong>Phase 1</strong><h3>Auth and posting</h3><p>Let members sign in, submit deals, comment, vote, and bookmark across devices.</p></article>
        <article><strong>Phase 2</strong><h3>Backend and moderation</h3><p>Store deals in a database, add admin review tools, and track merchant quality over time.</p></article>
        <article><strong>Phase 3</strong><h3>Business engine</h3><p>Add affiliate tracking, merchant partnerships, SEO pages, and personalized alerts.</p></article>
        <article><strong>Phase 4</strong><h3>Mobile and growth</h3><p>Push notifications, saved searches, app install flows, and location-based discovery.</p></article>
      </div>
    </section>
  );
}

export default RoadmapSection;

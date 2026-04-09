import {
  buildGoogleMapsEmbedLink,
  buildGoogleMapsLink,
  categoryLabel,
  formatPrice,
} from "../utils/format";
import { useMemo, useState } from "react";
import SiteNav from "./SiteNav";

function DealPage({
  deal,
  isSaved,
  onBack,
  onToggleSave,
  savedCount,
  currentUser,
  onLogout,
  onVote,
  onComment,
  onEditComment,
  onDeleteComment,
  onOpenMerchant,
  notifications,
  unreadNotificationCount,
  onOpenNotifications,
}) {
  const [commentBody, setCommentBody] = useState("");
  const [commentStatus, setCommentStatus] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingBody, setEditingBody] = useState("");
  const userVote = currentUser ? deal.communityVotes?.[currentUser.id] : null;
  const topLevelComments = useMemo(
    () => (deal.communityComments || []).filter((comment) => !comment.parentCommentId),
    [deal.communityComments],
  );

  function repliesFor(commentId) {
    return (deal.communityComments || []).filter((comment) => comment.parentCommentId === commentId);
  }

  async function handleCommentSubmit(event) {
    event.preventDefault();

    try {
      await onComment(deal.id, commentBody, replyingTo);
      setCommentBody("");
      setReplyingTo(null);
      setCommentStatus("Comment posted.");
    } catch (error) {
      setCommentStatus(error.message || "Unable to post comment.");
    }
  }

  async function handleEditSubmit(commentId) {
    try {
      await onEditComment(deal.id, commentId, editingBody);
      setEditingCommentId(null);
      setEditingBody("");
      setCommentStatus("Comment updated.");
    } catch (error) {
      setCommentStatus(error.message || "Unable to update comment.");
    }
  }

  async function handleDelete(commentId) {
    try {
      await onDeleteComment(deal.id, commentId);
      setCommentStatus("Comment deleted.");
    } catch (error) {
      setCommentStatus(error.message || "Unable to delete comment.");
    }
  }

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
        <div className="deal-page-header">
          <button className="button secondary" type="button" onClick={onBack}>
            Back to deals
          </button>
          <div className="deal-topline">
            <span className="chip">{categoryLabel(deal.category)}</span>
            {deal.sponsored ? <span className="sponsored-badge inline">{deal.sponsorLabel || "Sponsored"}</span> : null}
            <button className="inline-link-button" type="button" onClick={() => onOpenMerchant(deal.merchantSlug)}>
              {deal.merchant}
            </button>
            <span>{deal.city}</span>
            <span>{deal.comments} comments</span>
          </div>
        </div>

        <section className="deal-page-grid">
          <article className="deal-page-main">
            <p className="eyebrow">Deal page</p>
            <h1 className="deal-page-title">{deal.title}</h1>
            <p className="hero-text">{deal.details}</p>

            <div className="price-line">
              <strong>{formatPrice(deal.currentPrice)}</strong>
              <span>{formatPrice(deal.originalPrice)}</span>
            </div>

            <div className="vote-summary-row">
              <span className="vote-chip positive">{deal.upvotes} upvotes</span>
              <span className="vote-chip negative">{deal.downvotes} downvotes</span>
              <span className="vote-chip neutral">Score {deal.voteScore}</span>
            </div>

            <div className="deal-page-actions">
              <button
                className={`button icon-button ${userVote === "up" ? "active" : ""}`}
                type="button"
                onClick={() => onVote(deal.id, "up")}
              >
                Upvote
              </button>
              <button
                className={`button icon-button ${userVote === "down" ? "active" : ""}`}
                type="button"
                onClick={() => onVote(deal.id, "down")}
              >
                Downvote
              </button>
              <button className={`button icon-button ${isSaved ? "active" : ""}`} type="button" onClick={() => onToggleSave(deal.id)}>
                {isSaved ? "Saved" : "Save deal"}
              </button>
              {deal.storeAddress ? (
                <a className="button secondary" href={buildGoogleMapsLink(deal)} target="_blank" rel="noreferrer">
                  Open in Google Maps
                </a>
              ) : null}
            </div>

            <section className="detail-panel">
              <p className="eyebrow">Why members care</p>
              <ul>
                {deal.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </section>

            <section className="detail-panel">
              <p className="eyebrow">Tags</p>
              <div className="detail-tags">
                {deal.tags.map((tag) => (
                  <span className="chip" key={tag}>{tag}</span>
                ))}
              </div>
            </section>

            <section className="detail-panel">
              <p className="eyebrow">Community comments</p>
              <form className="submit-form" onSubmit={handleCommentSubmit}>
                <label>
                  {replyingTo ? "Write your reply" : "Add your comment"}
                  <textarea
                    rows="3"
                    value={commentBody}
                    onChange={(event) => setCommentBody(event.target.value)}
                    placeholder={currentUser ? "Share whether the deal is worth it, stock info, or payment tips" : "Log in to join the discussion"}
                    disabled={!currentUser}
                  />
                </label>
                <div className={`form-status compact ${commentStatus && commentStatus !== "Comment posted." ? "error" : "success"}`}>
                  {commentStatus || (currentUser ? "Comments are visible on this deal page instantly." : "Log in to comment and vote on deals.")}
                </div>
                <div className="deal-actions">
                  <button className="button primary" type="submit" disabled={!currentUser}>
                    {replyingTo ? "Post reply" : "Post comment"}
                  </button>
                  {replyingTo ? (
                    <button className="button secondary" type="button" onClick={() => setReplyingTo(null)}>
                      Cancel reply
                    </button>
                  ) : null}
                </div>
              </form>

              <div className="comment-list">
                {topLevelComments.length ? (
                  topLevelComments.map((comment) => (
                    <article className="comment-thread" key={comment.id}>
                      <div className="comment-card">
                        <div className="comment-topline">
                          <strong>{comment.userName}</strong>
                          <span>{new Date(comment.createdAt).toLocaleString()}</span>
                        </div>
                        {editingCommentId === comment.id ? (
                          <>
                            <textarea rows="3" value={editingBody} onChange={(event) => setEditingBody(event.target.value)} />
                            <div className="deal-actions">
                              <button className="button primary" type="button" onClick={() => handleEditSubmit(comment.id)}>
                                Save
                              </button>
                              <button className="button secondary" type="button" onClick={() => setEditingCommentId(null)}>
                                Cancel
                              </button>
                            </div>
                          </>
                        ) : (
                          <p>{comment.body}</p>
                        )}
                        <div className="comment-actions">
                          {currentUser ? (
                            <button className="button secondary" type="button" onClick={() => setReplyingTo(comment.id)}>
                              Reply
                            </button>
                          ) : null}
                          {currentUser && comment.userId === currentUser.id ? (
                            <>
                              <button className="button secondary" type="button" onClick={() => {
                                setEditingCommentId(comment.id);
                                setEditingBody(comment.body);
                              }}>
                                Edit
                              </button>
                              <button className="button icon-button" type="button" onClick={() => handleDelete(comment.id)}>
                                Delete
                              </button>
                            </>
                          ) : null}
                        </div>
                      </div>

                      {repliesFor(comment.id).length ? (
                        <div className="reply-list">
                          {repliesFor(comment.id).map((reply) => (
                            <article className="comment-card reply-card" key={reply.id}>
                              <div className="comment-topline">
                                <strong>{reply.userName}</strong>
                                <span>{new Date(reply.createdAt).toLocaleString()}</span>
                              </div>
                              {editingCommentId === reply.id ? (
                                <>
                                  <textarea rows="3" value={editingBody} onChange={(event) => setEditingBody(event.target.value)} />
                                  <div className="deal-actions">
                                    <button className="button primary" type="button" onClick={() => handleEditSubmit(reply.id)}>
                                      Save
                                    </button>
                                    <button className="button secondary" type="button" onClick={() => setEditingCommentId(null)}>
                                      Cancel
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <p>{reply.body}</p>
                              )}
                              {currentUser && reply.userId === currentUser.id ? (
                                <div className="comment-actions">
                                  <button className="button secondary" type="button" onClick={() => {
                                    setEditingCommentId(reply.id);
                                    setEditingBody(reply.body);
                                  }}>
                                    Edit
                                  </button>
                                  <button className="button icon-button" type="button" onClick={() => handleDelete(reply.id)}>
                                    Delete
                                  </button>
                                </div>
                              ) : null}
                            </article>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  ))
                ) : (
                  <div className="hidden-state">No community comments yet. Be the first to add context on stock, checkout, or value.</div>
                )}
              </div>
            </section>
          </article>

          <aside className="deal-page-side">
            <section className="detail-panel">
              <p className="eyebrow">Overview</p>
              <div className="drawer-meta">
                <span>{deal.temperature} deg hot</span>
                <span>{deal.discount}% off</span>
                <span>{deal.dealMode === "physical" ? "Physical store" : "Online deal"}</span>
                <span>{deal.upvotes} up / {deal.downvotes} down</span>
              </div>
            </section>

            <section className="detail-panel">
              <p className="eyebrow">Store location</p>
              {deal.storeAddress ? (
                <>
                  <p className="detail-copy">{deal.storeAddress}</p>
                  <div className="map-frame">
                    <iframe
                      title={`Map for ${deal.merchant}`}
                      src={buildGoogleMapsEmbedLink(deal)}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                </>
              ) : (
                <p className="detail-copy">This deal is online-only, so no store map is needed.</p>
              )}
            </section>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default DealPage;

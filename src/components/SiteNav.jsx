import logo from "../assets/dokodeals-logo.svg";
import { useState } from "react";

function SiteNav({ savedCount, currentUser, onLogout, notifications = [], unreadNotificationCount = 0, onOpenNotifications }) {
  const [showNotifications, setShowNotifications] = useState(false);

  function toggleNotifications() {
    const nextValue = !showNotifications;
    setShowNotifications(nextValue);

    if (nextValue) {
      onOpenNotifications?.();
    }
  }

  return (
    <nav className="topbar" aria-label="Primary navigation">
      <a className="brand" href="#top" aria-label="DokoDeals homepage">
        <img className="brand-logo" src={logo} alt="DokoDeals" />
        <span className="brand-copy">
          <strong>DokoDeals</strong>
          <span>Nepal's smarter way to save</span>
        </span>
      </a>

      <div className="nav-links">
        <a href="#feed">Deals</a>
        <a href="#/dashboard">Dashboard</a>
        <a href="#merchants">Merchants</a>
        <a href="#community">Community</a>
        <a href="#launch">Roadmap</a>
        <a href="#/admin">Admin</a>
      </div>

      <div className="nav-actions">
        {currentUser ? (
          <div className="notification-wrap">
            <button className="button ghost notification-button" type="button" onClick={toggleNotifications}>
              Alerts{unreadNotificationCount ? ` (${unreadNotificationCount})` : ""}
            </button>
            {showNotifications ? (
              <div className="notification-panel">
                {notifications.length ? (
                  notifications.map((item) => (
                    <a className={`notification-item ${item.isNew ? "new" : ""}`} key={item.id} href={item.href} onClick={() => setShowNotifications(false)}>
                      {item.label}
                    </a>
                  ))
                ) : (
                  <div className="notification-empty">No notifications yet.</div>
                )}
              </div>
            ) : null}
          </div>
        ) : null}
        <button className="button ghost" type="button" onClick={() => (window.location.hash = "#feed")}>
          Saved ({savedCount})
        </button>
        {currentUser ? (
          <>
            <a className="button secondary" href="#/dashboard">My dashboard</a>
            <button className="button primary" type="button" onClick={onLogout}>Log out</button>
          </>
        ) : (
          <>
            <a className="button secondary" href="#/dashboard">Login</a>
            <a className="button primary" href="#/signup">Sign up</a>
          </>
        )}
      </div>
    </nav>
  );
}

export default SiteNav;

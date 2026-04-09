import { useEffect, useMemo, useState } from "react";
import AdminModeration from "./components/AdminModeration";
import CommunitySection from "./components/CommunitySection";
import DealFeed from "./components/DealFeed";
import DealPage from "./components/DealPage";
import HeaderHero from "./components/HeaderHero";
import MerchantPage from "./components/MerchantPage";
import MerchantSection from "./components/MerchantSection";
import RoadmapSection from "./components/RoadmapSection";
import SubmitSection from "./components/SubmitSection";
import SignupPage from "./components/SignupPage";
import UserDashboard from "./components/UserDashboard";
import { deals as seedDeals, merchants, sponsorTierOptions } from "./data/deals";
import {
  deleteCommunityComment,
  deleteUserDealRecord,
  getBackendMode,
  hasSeededStarterDeals,
  listenToAuthChanges,
  loadCommunityData,
  loadPublishedDeals,
  loadSessionUser,
  loadUserDeals,
  markStarterDealsSeeded,
  setCommentModerationStatus,
  setDealModerationStatus,
  saveCommunityComment,
  saveCommunityVote,
  signInUser,
  signOutUser,
  signUpUser,
  updateCommunityComment,
  upsertUserDeal,
} from "./lib/backend";
import { normalizeUserDeals, isPublishedDeal } from "./utils/deals";
import { categoryLabel, slugify } from "./utils/format";

const SAVED_DEALS_KEY = "dealdoko-saved-deals";
const SPONSOR_CONFIG_KEY = "dealdoko-sponsor-config";
const SPONSOR_ADMIN_AUTH_KEY = "dealdoko-sponsor-admin-auth";
const CONTENT_ADMIN_AUTH_KEY = "dokodeals-content-admin-auth";
const MODERATION_STATE_KEY = "dokodeals-moderation-state";
const NOTIFICATION_SEEN_KEY = "dokodeals-notification-seen-at";
const DEMO_ADMIN = {
  email: "admin@dealdoko.test",
  password: "nepaldeals",
};

function buildStarterDealsForUser(user) {
  const baseId = Date.now();

  return [
    {
      id: baseId + 1,
      ownerId: user.id,
      ownerName: user.name,
      createdAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
      scheduledFor: "",
      publishMode: "published",
      title: "Manoj's Samsung New Year bank cashback stack",
      merchant: "Daraz Nepal",
      category: "electronics",
      city: "Online",
      dealMode: "online",
      storeAddress: "",
      temperature: 214,
      discount: 21,
      comments: 6,
      currentPrice: 44999,
      originalPrice: 56999,
      sponsored: false,
      sponsorTier: "",
      sponsorLabel: "",
      excerpt: "Solid phone launch discount with bank cashback and reward point stacking.",
      details: "Good candidate for editing because it has price, bank condition, and launch campaign details already in place.",
      highlights: [
        "Published from Manoj's starter dashboard",
        "Easy to test title and pricing edits",
        "Online deal with no map needed",
      ],
      tags: ["samsung", "cashback", "launch"],
    },
    {
      id: baseId + 2,
      ownerId: user.id,
      ownerName: user.name,
      createdAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
      scheduledFor: "",
      publishMode: "published",
      title: "Weekend coffee combo with wallet discount in Jhamsikhel",
      merchant: "Himalayan Java",
      category: "food",
      city: "Lalitpur",
      dealMode: "physical",
      storeAddress: "Jhamsikhel, Lalitpur",
      temperature: 156,
      discount: 25,
      comments: 4,
      currentPrice: 675,
      originalPrice: 899,
      sponsored: false,
      sponsorTier: "",
      sponsorLabel: "",
      excerpt: "Coffee and dessert combo with in-store redemption and digital wallet savings.",
      details: "Useful for testing edits on map-enabled deals and checking how address changes appear on the deal page.",
      highlights: [
        "Physical store with map support",
        "Good for testing store-address edits",
        "Food category example",
      ],
      tags: ["coffee", "wallet", "jhamsikhel"],
    },
    {
      id: baseId + 3,
      ownerId: user.id,
      ownerName: user.name,
      createdAt: new Date().toISOString(),
      publishedAt: "",
      scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 36).toISOString(),
      publishMode: "scheduled",
      title: "Pokhara getaway seat sale for upcoming long weekend",
      merchant: "Yeti Airlines",
      category: "travel",
      city: "Kathmandu",
      dealMode: "online",
      storeAddress: "",
      temperature: 142,
      discount: 18,
      comments: 2,
      currentPrice: 5999,
      originalPrice: 7299,
      sponsored: false,
      sponsorTier: "",
      sponsorLabel: "",
      excerpt: "Scheduled travel deal queued to go live tomorrow afternoon.",
      details: "This one is intentionally scheduled so you can test editing publish times or switching it to publish immediately.",
      highlights: [
        "Scheduled starter deal",
        "Useful for testing publish-time edits",
        "Travel category example",
      ],
      tags: ["travel", "pokhara", "flight"],
    },
    {
      id: baseId + 4,
      ownerId: user.id,
      ownerName: user.name,
      createdAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
      scheduledFor: "",
      publishMode: "published",
      title: "Streetwear markdown on jackets and cargos",
      merchant: "Instyle Nepal",
      category: "fashion",
      city: "Kathmandu",
      dealMode: "physical",
      storeAddress: "New Road, Kathmandu",
      temperature: 132,
      discount: 34,
      comments: 5,
      currentPrice: 2199,
      originalPrice: 3299,
      sponsored: false,
      sponsorTier: "",
      sponsorLabel: "",
      excerpt: "Sharp discount on local streetwear with decent size availability this week.",
      details: "A fashion deal with physical-store routing so you can test content updates, map behavior, and category changes.",
      highlights: [
        "Fashion category example",
        "Map-enabled physical deal",
        "Good for testing merchant/title edits",
      ],
      tags: ["fashion", "streetwear", "clearance"],
    },
    {
      id: baseId + 5,
      ownerId: user.id,
      ownerName: user.name,
      createdAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
      scheduledFor: "",
      publishMode: "published",
      title: "Home essentials basket deal for weekly stock-up",
      merchant: "Bhatbhateni",
      category: "home",
      city: "Kathmandu",
      dealMode: "physical",
      storeAddress: "Bhatbhateni Supermarket, Maharajgunj, Kathmandu",
      temperature: 118,
      discount: 17,
      comments: 3,
      currentPrice: 3890,
      originalPrice: 4690,
      sponsored: false,
      sponsorTier: "",
      sponsorLabel: "",
      excerpt: "Everyday essentials bundle with enough detail to test long-form editing.",
      details: "This one is meant to behave like a practical household deal so your dashboard includes a mix of product, travel, food, fashion, and home posts.",
      highlights: [
        "Home category example",
        "Physical store with address",
        "Useful for testing bundle descriptions",
      ],
      tags: ["home", "essentials", "groceries"],
    },
  ];
}

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState("all");
  const [sort, setSort] = useState("temperature");
  const [savedDeals, setSavedDeals] = useState([]);
  const [publicDeals, setPublicDeals] = useState([]);
  const [userDeals, setUserDeals] = useState([]);
  const [sponsorConfig, setSponsorConfig] = useState({});
  const [isSponsorAdminLoggedIn, setIsSponsorAdminLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [adminForm, setAdminForm] = useState({ email: "", password: "" });
  const [adminError, setAdminError] = useState("");
  const [userAccounts, setUserAccounts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [userAuthForm, setUserAuthForm] = useState({ name: "", email: "", password: "" });
  const [userAuthError, setUserAuthError] = useState("");
  const [route, setRoute] = useState({ type: "home", dealId: null });
  const [editingDealId, setEditingDealId] = useState(null);
  const [backendMode] = useState(getBackendMode());
  const [communityData, setCommunityData] = useState({});
  const [notificationSeenAt, setNotificationSeenAt] = useState(() => window.localStorage.getItem(NOTIFICATION_SEEN_KEY) || "");
  const [isContentAdminLoggedIn, setIsContentAdminLoggedIn] = useState(false);
  const [moderationState, setModerationState] = useState(() => {
    const stored = window.localStorage.getItem(MODERATION_STATE_KEY);
    return stored ? JSON.parse(stored) : { deals: {}, comments: {} };
  });

  useEffect(() => {
    const storedSavedDeals = window.localStorage.getItem(SAVED_DEALS_KEY);
    const storedSponsorConfig = window.localStorage.getItem(SPONSOR_CONFIG_KEY);
    const storedAdminAuth = window.localStorage.getItem(SPONSOR_ADMIN_AUTH_KEY);
    const storedContentAdminAuth = window.localStorage.getItem(CONTENT_ADMIN_AUTH_KEY);

    if (storedSavedDeals) {
      setSavedDeals(JSON.parse(storedSavedDeals));
    }

    if (storedSponsorConfig) {
      setSponsorConfig(JSON.parse(storedSponsorConfig));
    }

    if (storedAdminAuth === "true") {
      setIsSponsorAdminLoggedIn(true);
    }

    if (storedContentAdminAuth === "true") {
      setIsContentAdminLoggedIn(true);
    }
  }, []);

  useEffect(() => {
    loadSessionUser()
      .then((user) => setCurrentUser(user))
      .catch(() => setCurrentUser(null));

    const unsubscribe = listenToAuthChanges((user) => {
      setCurrentUser(user);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    function syncRoute() {
      const hash = window.location.hash;
      const dealMatch = hash.match(/^#\/deal\/(.+)$/);

      if (dealMatch) {
        setRoute({ type: "deal", dealId: Number(dealMatch[1]), merchantSlug: null });
        return;
      }

      const merchantMatch = hash.match(/^#\/merchant\/(.+)$/);

      if (merchantMatch) {
        setRoute({ type: "merchant", dealId: null, merchantSlug: merchantMatch[1] });
        return;
      }

      if (hash === "#/dashboard") {
        setRoute({ type: "dashboard", dealId: null, merchantSlug: null });
        return;
      }

      if (hash === "#/admin") {
        setRoute({ type: "admin", dealId: null, merchantSlug: null });
        return;
      }

      if (hash === "#/signup") {
        setRoute({ type: "signup", dealId: null, merchantSlug: null });
        return;
      }

      setRoute({ type: "home", dealId: null, merchantSlug: null });
    }

    syncRoute();
    window.addEventListener("hashchange", syncRoute);
    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(SAVED_DEALS_KEY, JSON.stringify(savedDeals));
  }, [savedDeals]);

  useEffect(() => {
    window.localStorage.setItem(SPONSOR_CONFIG_KEY, JSON.stringify(sponsorConfig));
  }, [sponsorConfig]);

  useEffect(() => {
    window.localStorage.setItem(SPONSOR_ADMIN_AUTH_KEY, JSON.stringify(isSponsorAdminLoggedIn));
  }, [isSponsorAdminLoggedIn]);

  useEffect(() => {
    window.localStorage.setItem(CONTENT_ADMIN_AUTH_KEY, JSON.stringify(isContentAdminLoggedIn));
  }, [isContentAdminLoggedIn]);

  useEffect(() => {
    if (notificationSeenAt) {
      window.localStorage.setItem(NOTIFICATION_SEEN_KEY, notificationSeenAt);
    }
  }, [notificationSeenAt]);

  useEffect(() => {
    window.localStorage.setItem(MODERATION_STATE_KEY, JSON.stringify(moderationState));
  }, [moderationState]);

  useEffect(() => {
    function syncModerationState(event) {
      if (event.key !== MODERATION_STATE_KEY || !event.newValue) {
        return;
      }

      try {
        setModerationState(JSON.parse(event.newValue));
      } catch {
        // Ignore malformed storage updates and keep current state.
      }
    }

    window.addEventListener("storage", syncModerationState);
    return () => window.removeEventListener("storage", syncModerationState);
  }, []);

  useEffect(() => {
    loadPublishedDeals()
      .then((deals) => setPublicDeals(deals))
      .catch(() => setPublicDeals([]));

    loadCommunityData()
      .then((data) => setCommunityData(data))
      .catch(() => setCommunityData({}));
  }, []);

  useEffect(() => {
    async function refreshSharedData() {
      try {
        const [publishedLoadedDeals, loadedCommunityData] = await Promise.all([
          loadPublishedDeals(),
          loadCommunityData(),
        ]);

        setPublicDeals(publishedLoadedDeals);
        setCommunityData(loadedCommunityData);
      } catch {
        // Keep the current UI state if background refresh fails.
      }
    }

    const intervalId = window.setInterval(refreshSharedData, 5000);
    window.addEventListener("focus", refreshSharedData);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshSharedData);
    };
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setUserDeals([]);
      return;
    }

    loadUserDeals(currentUser.id)
      .then((deals) => {
        setUserDeals(deals);

        const normalizedName = currentUser.name.trim().toLowerCase();
        const shouldSeedUser =
          normalizedName === "manoj aryal" ||
          currentUser.email.toLowerCase().includes("manoj");

        if (shouldSeedUser && !hasSeededStarterDeals(currentUser.id) && deals.length === 0) {
          const starterDeals = buildStarterDealsForUser(currentUser);

          Promise.all(starterDeals.map((deal) => upsertUserDeal(deal)))
            .then(() => loadUserDeals(currentUser.id))
            .then((seededDeals) => {
              setUserDeals(seededDeals);
              markStarterDealsSeeded(currentUser.id);
            })
            .catch((error) => {
              setUserAuthError(error.message || "Unable to seed starter deals in Supabase.");
            });
          return;
        }

        if (deals.length > 0) {
          markStarterDealsSeeded(currentUser.id);
        }
      })
      .catch((error) => {
        setUserDeals([]);
        setUserAuthError(error.message || "Unable to load your deals from the backend.");
      });
  }, [currentUser]);

  const allDeals = useMemo(() => {
    const mergedDeals = [...normalizeUserDeals(userDeals), ...publicDeals, ...seedDeals]
      .filter((deal, index, array) => array.findIndex((candidate) => candidate.id === deal.id) === index);

    return mergedDeals.map((deal) => {
      const override = sponsorConfig[deal.id];
      const community = communityData[deal.id] || { comments: [], votes: {} };
      const voteEntries = Object.values(community.votes || {});
      const voteDelta = voteEntries.reduce((sum, vote) => sum + (vote === "up" ? 1 : -1), 0);
      const upvotes = voteEntries.filter((vote) => vote === "up").length;
      const downvotes = voteEntries.filter((vote) => vote === "down").length;
      const computedTemperature = deal.temperature + (voteDelta * 8);
      const visibleComments = (community.comments || []).filter(
        (comment) => (moderationState.comments[comment.id]?.status || comment.moderationStatus || "approved") !== "hidden",
      );
      const computedComments = deal.comments + visibleComments.length;

      const baseDeal = {
        ...deal,
        merchantSlug: deal.merchantSlug || slugify(deal.merchant),
        moderationStatus: moderationState.deals[deal.id]?.status || deal.moderationStatus || "approved",
        temperature: computedTemperature,
        comments: computedComments,
        communityComments: visibleComments,
        communityVotes: community.votes || {},
        upvotes,
        downvotes,
        voteScore: upvotes - downvotes,
      };

      if (!override) {
        return baseDeal;
      }

      return {
        ...baseDeal,
        sponsored: override.sponsored,
        sponsorTier: override.sponsorTier,
        sponsorLabel: override.sponsorLabel,
        sponsorBooking: override.sponsorBooking || deal.sponsorBooking,
        sponsorStats: override.sponsorStats || deal.sponsorStats,
      };
    });
  }, [userDeals, publicDeals, sponsorConfig, communityData, moderationState]);

  const publishedDeals = useMemo(
    () => allDeals.filter((deal) => isPublishedDeal(deal) && deal.moderationStatus !== "hidden"),
    [allDeals],
  );

  const myDeals = useMemo(
    () => allDeals.filter((deal) => currentUser && deal.ownerId === currentUser.id),
    [allDeals, currentUser],
  );

  const editingDeal = useMemo(
    () => myDeals.find((deal) => deal.id === editingDealId) || null,
    [myDeals, editingDealId],
  );

  const filteredDeals = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...publishedDeals]
      .filter((deal) => {
        const matchesQuery =
          query === "" ||
          deal.title.toLowerCase().includes(query) ||
          deal.merchant.toLowerCase().includes(query) ||
          deal.tags.join(" ").toLowerCase().includes(query);

        const matchesCategory = category === "all" || deal.category === category;
        const matchesCity = city === "all" || deal.city === city;

        return matchesQuery && matchesCategory && matchesCity;
      })
      .sort((left, right) => {
        if (left.sponsored !== right.sponsored) {
          return left.sponsored ? -1 : 1;
        }

        if (left.sponsored && right.sponsored && left.sponsorTier !== right.sponsorTier) {
          const tierOrder = ["top-banner", "featured-card", "category-sponsor"];
          return tierOrder.indexOf(left.sponsorTier) - tierOrder.indexOf(right.sponsorTier);
        }

        if (sort === "price") {
          return left.currentPrice - right.currentPrice;
        }

        return right[sort] - left[sort];
      });
  }, [publishedDeals, search, category, city, sort]);

  const hottestDeal = useMemo(
    () => [...publishedDeals].sort((left, right) => right.temperature - left.temperature)[0],
    [publishedDeals],
  );

  const sponsoredDeals = useMemo(
    () => publishedDeals.filter((deal) => deal.sponsored).slice(0, 3),
    [publishedDeals],
  );

  const activeDeal = useMemo(() => {
    const match = allDeals.find((deal) => deal.id === route.dealId) || null;

    if (!match) {
      return null;
    }

    if (match.moderationStatus === "hidden") {
      return null;
    }

    return match;
  }, [allDeals, route.dealId]);

  const moderationQueue = useMemo(() => {
    const moderatedDeals = allDeals
      .filter((deal) => deal.ownerId)
      .map((deal) => ({
        ...deal,
        moderationStatus: moderationState.deals[deal.id]?.status || deal.moderationStatus || "approved",
      }))
      .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());

    const moderatedComments = allDeals
      .flatMap((deal) =>
        (communityData[deal.id]?.comments || []).map((comment) => ({
          ...comment,
          dealId: deal.id,
          dealTitle: deal.title,
          moderationStatus: moderationState.comments[comment.id]?.status || comment.moderationStatus || "approved",
        })),
      )
      .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());

    return {
      deals: moderatedDeals,
      comments: moderatedComments,
    };
  }, [allDeals, communityData, moderationState]);

  const moderationSummary = useMemo(() => ({
    pendingDeals: moderationQueue.deals.filter((item) => item.moderationStatus === "pending").length,
    hiddenDeals: moderationQueue.deals.filter((item) => item.moderationStatus === "hidden").length,
    hiddenComments: moderationQueue.comments.filter((item) => item.moderationStatus === "hidden").length,
  }), [moderationQueue]);

  const merchantDirectory = useMemo(() => {
    const registry = new Map();

    for (const merchant of merchants) {
      registry.set(merchant.slug, {
        ...merchant,
        liveDeals: 0,
      });
    }

    for (const deal of publishedDeals) {
      const merchantSlug = deal.merchantSlug || slugify(deal.merchant);
      const existing = registry.get(merchantSlug);

      if (existing) {
        registry.set(merchantSlug, {
          ...existing,
          city: existing.city || deal.city,
          address: existing.address || deal.storeAddress || "",
          liveDeals: existing.liveDeals + 1,
        });
        continue;
      }

      registry.set(merchantSlug, {
        slug: merchantSlug,
        type: deal.dealMode === "physical" ? "Local merchant" : "Online merchant",
        name: deal.merchant,
        description: `Live deal activity from ${deal.merchant} on DokoDeals.`,
        city: deal.city,
        address: deal.storeAddress || "",
        tagline: `${deal.merchant} is currently active in the ${categoryLabel(deal.category).toLowerCase()} category.`,
        coverage: deal.dealMode === "physical" ? `${deal.city} area` : "Online",
        specialties: [categoryLabel(deal.category), deal.dealMode === "physical" ? "In-store deals" : "Online offers"],
        serviceModes: [deal.dealMode === "physical" ? "In-store" : "Online"],
        liveDeals: 1,
      });
    }

    return Array.from(registry.values()).sort((left, right) => right.liveDeals - left.liveDeals);
  }, [publishedDeals]);

  const activeMerchant = useMemo(
    () => merchantDirectory.find((merchant) => merchant.slug === route.merchantSlug) || null,
    [merchantDirectory, route.merchantSlug],
  );

  const activeMerchantDeals = useMemo(
    () => activeMerchant
      ? publishedDeals.filter((deal) => deal.merchantSlug === activeMerchant.slug)
      : [],
    [activeMerchant, publishedDeals],
  );

  const nearbyMerchantDeals = useMemo(
    () => activeMerchant
      ? publishedDeals
        .filter((deal) => deal.city === activeMerchant.city && deal.merchantSlug !== activeMerchant.slug)
        .sort((left, right) => right.temperature - left.temperature)
        .slice(0, 4)
      : [],
    [activeMerchant, publishedDeals],
  );

  const averageSavings = Math.round(
    publishedDeals.reduce((sum, deal) => sum + deal.discount, 0) / publishedDeals.length,
  );
  const totalComments = publishedDeals.reduce((sum, deal) => sum + deal.comments, 0);

  const fastestCategory = useMemo(() => {
    const scores = publishedDeals.reduce((accumulator, deal) => {
      accumulator[deal.category] = (accumulator[deal.category] || 0) + deal.temperature + deal.comments;
      return accumulator;
    }, {});
    const [topCategory] = Object.entries(scores).sort((left, right) => right[1] - left[1])[0];
    return `${categoryLabel(topCategory)} is leading the feed`;
  }, [publishedDeals]);

  const savedTitles = publishedDeals
    .filter((deal) => savedDeals.includes(deal.id))
    .slice(0, 2)
    .map((deal) => deal.title)
    .join(" and ");

  const notifications = useMemo(() => {
    if (!currentUser) {
      return [];
    }

    const seenTimestamp = notificationSeenAt ? new Date(notificationSeenAt).getTime() : 0;
    const items = [];

    for (const deal of allDeals) {
      for (const comment of deal.communityComments || []) {
        if (deal.ownerId === currentUser.id && comment.userId !== currentUser.id) {
          items.push({
            id: `deal-comment-${comment.id}`,
            createdAt: comment.createdAt,
            href: `#/deal/${deal.id}`,
            label: `New comment on "${deal.title}"`,
            isNew: new Date(comment.createdAt).getTime() > seenTimestamp,
          });
        }

        const parentComment = (deal.communityComments || []).find((entry) => entry.id === comment.parentCommentId);
        if (parentComment && parentComment.userId === currentUser.id && comment.userId !== currentUser.id) {
          items.push({
            id: `reply-${comment.id}`,
            createdAt: comment.createdAt,
            href: `#/deal/${deal.id}`,
            label: `${comment.userName} replied to your comment`,
            isNew: new Date(comment.createdAt).getTime() > seenTimestamp,
          });
        }
      }

      if (deal.communityVotes?.[currentUser.id] && deal.temperature >= 300) {
        items.push({
          id: `hot-${deal.id}`,
          createdAt: deal.publishedAt || deal.createdAt,
          href: `#/deal/${deal.id}`,
          label: `"${deal.title}" is now ${deal.temperature} deg`,
          isNew: true,
        });
      }
    }

    return items
      .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
      .filter((item, index, array) => array.findIndex((candidate) => candidate.id === item.id) === index)
      .slice(0, 8);
  }, [allDeals, currentUser, notificationSeenAt]);

  const unreadNotificationCount = notifications.filter((item) => item.isNew).length;

  function toggleSave(dealId) {
    setSavedDeals((current) =>
      current.includes(dealId)
        ? current.filter((id) => id !== dealId)
        : [...current, dealId],
    );
  }

  function openNotifications() {
    setNotificationSeenAt(new Date().toISOString());
  }

  function submitVote(dealId, direction) {
    if (!currentUser) {
      setUserAuthError("Please log in to vote on deals.");
      window.location.hash = "#/dashboard";
      return;
    }

    const existing = communityData[dealId] || { comments: [], votes: {} };
    const currentVote = existing.votes?.[currentUser.id];
    const nextVote = currentVote === direction ? null : direction;

    saveCommunityVote({
      dealId,
      userId: currentUser.id,
      userName: currentUser.name,
      direction: nextVote,
    })
      .then(() => loadCommunityData())
      .then((data) => setCommunityData(data))
      .catch((error) => {
        setUserAuthError(error.message || "Unable to save your vote.");
      });
  }

  function submitComment(dealId, body, parentCommentId = null) {
    if (!currentUser) {
      setUserAuthError("Please log in to comment on deals.");
      window.location.hash = "#/dashboard";
      return Promise.reject(new Error("Please log in to comment."));
    }

    const trimmedBody = body.trim();
    if (!trimmedBody) {
      return Promise.reject(new Error("Comment cannot be empty."));
    }

    return saveCommunityComment({
      dealId,
      userId: currentUser.id,
      userName: currentUser.name,
      body: trimmedBody,
      parentCommentId,
    })
      .then(() => loadCommunityData())
      .then((data) => {
        setCommunityData(data);
      });
  }

  function editComment(dealId, commentId, body) {
    if (!currentUser) {
      return Promise.reject(new Error("Please log in to edit comments."));
    }

    const trimmedBody = body.trim();
    if (!trimmedBody) {
      return Promise.reject(new Error("Comment cannot be empty."));
    }

    return updateCommunityComment({
      dealId,
      commentId,
      userId: currentUser.id,
      body: trimmedBody,
    })
      .then(() => loadCommunityData())
      .then((data) => {
        setCommunityData(data);
      });
  }

  function removeComment(dealId, commentId) {
    if (!currentUser) {
      return Promise.reject(new Error("Please log in to delete comments."));
    }

    return deleteCommunityComment({
      dealId,
      commentId,
      userId: currentUser.id,
    })
      .then(() => loadCommunityData())
      .then((data) => {
        setCommunityData(data);
      });
  }

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setCity("all");
    setSort("temperature");
  }

  function handleSubmitDeal(newDeal) {
    return upsertUserDeal(newDeal)
      .then(() => Promise.all([loadUserDeals(newDeal.ownerId), loadPublishedDeals()]))
      .then(([myLoadedDeals, publishedLoadedDeals]) => {
        setUserDeals(myLoadedDeals);
        setPublicDeals(publishedLoadedDeals);
        setEditingDealId(null);
        window.location.hash = "#/dashboard";
        return myLoadedDeals;
      });
  }

  function updateSponsor(dealId, field, value) {
    const currentDeal = allDeals.find((deal) => deal.id === dealId);
    const existing = sponsorConfig[dealId] || {
      sponsored: currentDeal?.sponsored || false,
      sponsorTier: currentDeal?.sponsorTier || "",
      sponsorLabel: currentDeal?.sponsorLabel || "",
      sponsorBooking: currentDeal?.sponsorBooking || {
        startDate: "",
        endDate: "",
        invoiceStatus: "draft",
      },
      sponsorStats: currentDeal?.sponsorStats || {
        views: Math.floor(Math.random() * 3000) + 600,
        clicks: Math.floor(Math.random() * 240) + 40,
        ctr: "0.0%",
      },
    };

    if (field === "tier" && value === "none") {
      setSponsorConfig((current) => ({
        ...current,
        [dealId]: {
          sponsored: false,
          sponsorTier: "",
          sponsorLabel: "",
          sponsorBooking: existing.sponsorBooking,
          sponsorStats: existing.sponsorStats,
        },
      }));
      return;
    }

    if (field === "tier") {
      const tier = sponsorTierOptions.find((item) => item.value === value);
      const clicks = existing.sponsorStats?.clicks || 0;
      const views = existing.sponsorStats?.views || 1;

      setSponsorConfig((current) => ({
        ...current,
        [dealId]: {
          ...existing,
          sponsored: true,
          sponsorTier: value,
          sponsorLabel: tier?.label || "Sponsored",
          sponsorStats: {
            ...existing.sponsorStats,
            ctr: `${((clicks / views) * 100).toFixed(1)}%`,
          },
        },
      }));
      return;
    }

    setSponsorConfig((current) => ({
      ...current,
      [dealId]: {
        ...existing,
        sponsored: existing.sponsorTier !== "",
        sponsorBooking: {
          ...existing.sponsorBooking,
          [field]: value,
        },
      },
    }));
  }

  function handleLoginChange(event) {
    const { name, value } = event.target;
    setLoginForm((current) => ({ ...current, [name]: value }));
  }

  function handleSponsorLogin(event) {
    event.preventDefault();

    if (
      loginForm.email.trim().toLowerCase() === DEMO_ADMIN.email &&
      loginForm.password === DEMO_ADMIN.password
    ) {
      setIsSponsorAdminLoggedIn(true);
      setLoginError("");
      setLoginForm({ email: DEMO_ADMIN.email, password: "" });
      return;
    }

    setLoginError("Incorrect demo credentials. Use admin@dealdoko.test and nepaldeals.");
  }

  function handleSponsorLogout() {
    setIsSponsorAdminLoggedIn(false);
    setLoginForm({ email: "", password: "" });
    setLoginError("");
  }

  function handleUserAuthChange(event) {
    const { name, value } = event.target;
    setUserAuthForm((current) => ({ ...current, [name]: value }));
  }

  function handleAdminFieldChange(event) {
    const { name, value } = event.target;
    setAdminForm((current) => ({ ...current, [name]: value }));
  }

  function handleAdminLogin(event) {
    event.preventDefault();

    if (
      adminForm.email.trim().toLowerCase() === DEMO_ADMIN.email &&
      adminForm.password === DEMO_ADMIN.password
    ) {
      setIsContentAdminLoggedIn(true);
      setAdminError("");
      setAdminForm({ email: DEMO_ADMIN.email, password: "" });
      return;
    }

    setAdminError("Incorrect admin credentials. Use admin@dealdoko.test and nepaldeals.");
  }

  function handleAdminLogout() {
    setIsContentAdminLoggedIn(false);
    setAdminForm({ email: "", password: "" });
    setAdminError("");
  }

  async function handleUserAuthSubmit(event) {
    event.preventDefault();

    const email = userAuthForm.email.trim().toLowerCase();
    const password = userAuthForm.password;

    if (!email || !password) {
      setUserAuthError("Email and password are required.");
      return;
    }

    try {
      const user = await signInUser({ email, password });
      setCurrentUser(user);
      setUserAuthError("");
      setUserAuthForm({ name: "", email: "", password: "" });
      window.location.hash = "#/dashboard";
    } catch (error) {
      setUserAuthError(error.message || "Unable to log in right now.");
    }
  }

  async function handleSignupSubmit(event) {
    event.preventDefault();

    const email = userAuthForm.email.trim().toLowerCase();
    const password = userAuthForm.password;
    const name = userAuthForm.name.trim();

    if (!name || !email || !password) {
      setUserAuthError("Name, email, and password are required.");
      return;
    }

    try {
      const user = await signUpUser({ name, email, password });
      setCurrentUser(user);
      setUserAuthError("");
      setUserAuthForm({ name: "", email: "", password: "" });
      window.location.hash = "#/dashboard";
    } catch (error) {
      setUserAuthError(error.message || "Unable to create account right now.");
    }
  }

  async function handleUserLogout() {
    try {
      await signOutUser();
    } finally {
      setCurrentUser(null);
      setUserDeals([]);
      setEditingDealId(null);
      setUserAuthError("");
      window.location.hash = "#top";
    }
  }

  function openDealPage(dealId) {
    window.location.hash = `#/deal/${dealId}`;
  }

  function openMerchantPage(merchantSlug) {
    if (!merchantSlug) {
      return;
    }

    window.location.hash = `#/merchant/${merchantSlug}`;
  }

  function openDashboard() {
    window.location.hash = "#/dashboard";
  }

  function startEditingDeal(dealId) {
    setEditingDealId(dealId);
    window.location.hash = "#/dashboard";
  }

  function cancelEditingDeal() {
    setEditingDealId(null);
  }

  function closeDealPage() {
    window.location.hash = "#feed";
  }

  function publishDealNow(dealId) {
    const targetDeal = userDeals.find((deal) => deal.id === dealId);
    if (!targetDeal) {
      return;
    }

    const nextDeal = {
      ...targetDeal,
      publishMode: "published",
      publishedAt: new Date().toISOString(),
    };

    handleSubmitDeal(nextDeal);
  }

  function deleteDeal(dealId) {
    deleteUserDealRecord(dealId)
      .then(() => Promise.all([
        currentUser ? loadUserDeals(currentUser.id) : Promise.resolve([]),
        loadPublishedDeals(),
      ]))
      .then(([myLoadedDeals, publishedLoadedDeals]) => {
        setUserDeals(myLoadedDeals);
        setPublicDeals(publishedLoadedDeals);
        setSavedDeals((current) => current.filter((id) => id !== dealId));
        if (editingDealId === dealId) {
          setEditingDealId(null);
        }
      })
      .catch((error) => {
        setUserAuthError(error.message || "Unable to delete that deal from the backend.");
      });
  }

  function updateDealModerationStatus(dealId, status) {
    return setDealModerationStatus({ dealId, status })
      .then(() => Promise.all([loadPublishedDeals(), currentUser ? loadUserDeals(currentUser.id) : Promise.resolve([])]))
      .then(([publishedLoadedDeals, loadedUserDeals]) => {
        setPublicDeals(publishedLoadedDeals);
        setUserDeals(loadedUserDeals);
        setModerationState((current) => ({
          ...current,
          deals: {
            ...current.deals,
            [dealId]: { status, updatedAt: new Date().toISOString() },
          },
        }));
      })
      .catch((error) => {
        setAdminError(error.message || "Unable to update deal moderation right now.");
      });
  }

  function updateCommentModerationStatus(commentId, status) {
    return setCommentModerationStatus({ commentId, status })
      .then(() => loadCommunityData())
      .then((data) => {
        setCommunityData(data);
        setModerationState((current) => ({
          ...current,
          comments: {
            ...current.comments,
            [commentId]: { status, updatedAt: new Date().toISOString() },
          },
        }));
      })
      .catch((error) => {
        setAdminError(error.message || "Unable to update comment moderation right now.");
      });
  }

  if (route.type === "deal" && activeDeal) {
    return (
      <>
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <DealPage
          deal={activeDeal}
          isSaved={savedDeals.includes(activeDeal.id)}
          onBack={closeDealPage}
          onToggleSave={toggleSave}
          savedCount={savedDeals.length}
          currentUser={currentUser}
          onLogout={handleUserLogout}
          onVote={submitVote}
          onComment={submitComment}
          onEditComment={editComment}
          onDeleteComment={removeComment}
          onOpenMerchant={openMerchantPage}
          notifications={notifications}
          unreadNotificationCount={unreadNotificationCount}
          onOpenNotifications={openNotifications}
        />
      </>
    );
  }

  if (route.type === "merchant" && activeMerchant) {
    return (
      <>
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <MerchantPage
          merchant={activeMerchant}
          merchantDeals={activeMerchantDeals}
          nearbyDeals={nearbyMerchantDeals}
          savedDeals={savedDeals}
          savedCount={savedDeals.length}
          currentUser={currentUser}
          onLogout={handleUserLogout}
          onOpenDeal={openDealPage}
          onBack={closeDealPage}
          onToggleSave={toggleSave}
          notifications={notifications}
          unreadNotificationCount={unreadNotificationCount}
          onOpenNotifications={openNotifications}
        />
      </>
    );
  }

  if (route.type === "dashboard") {
    return (
      <>
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="page-shell">
          <HeaderHero
            dealCount={publishedDeals.length}
            averageSavings={averageSavings}
            totalComments={totalComments}
            hottestDeal={hottestDeal}
            savedCount={savedDeals.length}
            currentUser={currentUser}
            onLogout={handleUserLogout}
            notifications={notifications}
            unreadNotificationCount={unreadNotificationCount}
            onOpenNotifications={openNotifications}
          />
          <main>
            <UserDashboard
              currentUser={currentUser}
              backendMode={backendMode}
              loginForm={userAuthForm}
              authError={userAuthError}
              userDeals={myDeals}
              onAuthFieldChange={handleUserAuthChange}
              onAuthSubmit={handleUserAuthSubmit}
              onLogout={handleUserLogout}
              onOpenDeal={openDealPage}
              onEditDeal={startEditingDeal}
              onPublishNow={publishDealNow}
              onDeleteDeal={deleteDeal}
            />
            <SubmitSection
              currentUser={currentUser}
              editingDeal={editingDeal}
              onSubmitDeal={handleSubmitDeal}
              onOpenDashboard={openDashboard}
              onCancelEdit={cancelEditingDeal}
            />
          </main>
        </div>
      </>
    );
  }

  if (route.type === "signup") {
    return (
      <>
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <SignupPage
          form={userAuthForm}
          error={userAuthError}
          onFieldChange={handleUserAuthChange}
          onSubmit={handleSignupSubmit}
          savedCount={savedDeals.length}
          currentUser={currentUser}
          backendMode={backendMode}
          onLogout={handleUserLogout}
          notifications={notifications}
          unreadNotificationCount={unreadNotificationCount}
          onOpenNotifications={openNotifications}
        />
      </>
    );
  }

  if (route.type === "admin") {
    return (
      <>
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="page-shell">
          <HeaderHero
            dealCount={publishedDeals.length}
            averageSavings={averageSavings}
            totalComments={totalComments}
            hottestDeal={hottestDeal}
            savedCount={savedDeals.length}
            currentUser={currentUser}
            onLogout={handleUserLogout}
            notifications={notifications}
            unreadNotificationCount={unreadNotificationCount}
            onOpenNotifications={openNotifications}
          />
          <main>
            <AdminModeration
              isAdminLoggedIn={isContentAdminLoggedIn}
              adminForm={adminForm}
              adminError={adminError}
              moderationQueue={moderationQueue}
              moderationSummary={moderationSummary}
              onAdminFieldChange={handleAdminFieldChange}
              onAdminLogin={handleAdminLogin}
              onAdminLogout={handleAdminLogout}
              onUpdateDealStatus={updateDealModerationStatus}
              onUpdateCommentStatus={updateCommentModerationStatus}
            />
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />

      <div className="page-shell">
        <HeaderHero
          dealCount={publishedDeals.length}
          averageSavings={averageSavings}
          totalComments={totalComments}
          hottestDeal={hottestDeal}
          savedCount={savedDeals.length}
          currentUser={currentUser}
          onLogout={handleUserLogout}
          notifications={notifications}
          unreadNotificationCount={unreadNotificationCount}
          onOpenNotifications={openNotifications}
        />

        <main>
          <DealFeed
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            city={city}
            setCity={setCity}
            sort={sort}
            setSort={setSort}
            filteredDeals={filteredDeals}
            sponsoredDeals={sponsoredDeals}
            savedDeals={savedDeals}
            onReset={resetFilters}
            onOpenDeal={openDealPage}
            onOpenMerchant={openMerchantPage}
            onToggleSave={toggleSave}
          />
          <MerchantSection merchants={merchantDirectory} onOpenMerchant={openMerchantPage} />
          <CommunitySection />
          <RoadmapSection />
          <AdminModeration
            isAdminLoggedIn={isContentAdminLoggedIn}
            adminForm={adminForm}
            adminError={adminError}
            moderationQueue={moderationQueue}
            moderationSummary={moderationSummary}
            onAdminFieldChange={handleAdminFieldChange}
            onAdminLogin={handleAdminLogin}
            onAdminLogout={handleAdminLogout}
            onUpdateDealStatus={updateDealModerationStatus}
            onUpdateCommentStatus={updateCommentModerationStatus}
          />
          <SubmitSection
            currentUser={currentUser}
            editingDeal={editingDeal}
            onSubmitDeal={handleSubmitDeal}
            onOpenDashboard={openDashboard}
            onCancelEdit={cancelEditingDeal}
          />
        </main>
      </div>
    </>
  );
}

export default App;

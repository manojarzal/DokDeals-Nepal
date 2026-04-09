import { normalizeUserDeals } from "../utils/deals";
import { isSupabaseConfigured, supabase } from "./supabase";

const LOCAL_ACCOUNTS_KEY = "dokodeals-user-accounts";
const LOCAL_SESSION_KEY = "dokodeals-user-session";
const LOCAL_DEALS_KEY = "dokodeals-user-deals";
const LOCAL_STARTER_DEALS_KEY = "dokodeals-user-starter-deals";
const LOCAL_COMMUNITY_KEY = "dokodeals-community-data";

function readJson(key, fallback) {
  const value = window.localStorage.getItem(key);
  return value ? JSON.parse(value) : fallback;
}

function writeJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function mapDealFromDb(row) {
  return {
    id: row.id,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    createdAt: row.created_at,
    publishedAt: row.published_at || "",
    scheduledFor: row.scheduled_for || "",
    publishMode: row.publish_mode,
    title: row.title,
    merchant: row.merchant,
    category: row.category,
    city: row.city,
    dealMode: row.deal_mode,
    storeAddress: row.store_address,
    temperature: row.temperature,
    discount: row.discount,
    comments: row.comments,
    currentPrice: row.current_price,
    originalPrice: row.original_price,
    sponsored: row.sponsored,
    sponsorTier: row.sponsor_tier,
    sponsorLabel: row.sponsor_label,
    excerpt: row.excerpt,
    details: row.details,
    highlights: row.highlights || [],
    tags: row.tags || [],
    moderationStatus: row.moderation_status || "approved",
  };
}

function mapDealToDb(deal) {
  return {
    id: deal.id,
    owner_id: deal.ownerId,
    owner_name: deal.ownerName,
    created_at: deal.createdAt,
    published_at: deal.publishedAt || null,
    scheduled_for: deal.scheduledFor || null,
    publish_mode: deal.publishMode,
    title: deal.title,
    merchant: deal.merchant,
    category: deal.category,
    city: deal.city,
    deal_mode: deal.dealMode,
    store_address: deal.storeAddress || "",
    temperature: deal.temperature,
    discount: deal.discount,
    comments: deal.comments,
    current_price: deal.currentPrice,
    original_price: deal.originalPrice,
    sponsored: deal.sponsored,
    sponsor_tier: deal.sponsorTier || "",
    sponsor_label: deal.sponsorLabel || "",
    excerpt: deal.excerpt,
    details: deal.details,
    highlights: deal.highlights || [],
    tags: deal.tags || [],
    moderation_status: deal.moderationStatus || "approved",
  };
}

export function getBackendMode() {
  return isSupabaseConfigured ? "supabase" : "local";
}

export async function loadSessionUser() {
  if (!isSupabaseConfigured) {
    return readJson(LOCAL_SESSION_KEY, null);
  }

  const { data } = await supabase.auth.getSession();
  const sessionUser = data.session?.user;

  if (!sessionUser) {
    return null;
  }

  return {
    id: sessionUser.id,
    name: sessionUser.user_metadata?.name || sessionUser.email?.split("@")[0] || "User",
    email: sessionUser.email,
  };
}

export function listenToAuthChanges(callback) {
  if (!isSupabaseConfigured) {
    return () => {};
  }

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const sessionUser = session?.user;
    callback(
      sessionUser
        ? {
            id: sessionUser.id,
            name: sessionUser.user_metadata?.name || sessionUser.email?.split("@")[0] || "User",
            email: sessionUser.email,
          }
        : null,
    );
  });

  return () => data.subscription.unsubscribe();
}

export async function signUpUser({ name, email, password }) {
  if (!isSupabaseConfigured) {
    const accounts = readJson(LOCAL_ACCOUNTS_KEY, []);

    if (accounts.some((account) => account.email === email)) {
      throw new Error("That email already exists. Try logging in instead.");
    }

    const newUser = { id: Date.now(), name, email, password };
    writeJson(LOCAL_ACCOUNTS_KEY, [newUser, ...accounts]);

    const sessionUser = { id: newUser.id, name: newUser.name, email: newUser.email };
    writeJson(LOCAL_SESSION_KEY, sessionUser);
    return sessionUser;
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });

  if (error) {
    throw error;
  }

  const authUser = data.user;
  const session = data.session;

  if (!session) {
    throw new Error("Signup succeeded, but there is no active session yet. If email confirmation is enabled in Supabase, confirm your email first, then log in.");
  }

  return {
    id: authUser.id,
    name: authUser.user_metadata?.name || name,
    email: authUser.email,
  };
}

export async function signInUser({ email, password }) {
  if (!isSupabaseConfigured) {
    const accounts = readJson(LOCAL_ACCOUNTS_KEY, []);
    const existingUser = accounts.find(
      (account) => account.email === email && account.password === password,
    );

    if (!existingUser) {
      throw new Error("Incorrect email or password.");
    }

    const sessionUser = { id: existingUser.id, name: existingUser.name, email: existingUser.email };
    writeJson(LOCAL_SESSION_KEY, sessionUser);
    return sessionUser;
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    throw error;
  }

  return {
    id: data.user.id,
    name: data.user.user_metadata?.name || data.user.email?.split("@")[0] || "User",
    email: data.user.email,
  };
}

export async function signOutUser() {
  if (!isSupabaseConfigured) {
    window.localStorage.removeItem(LOCAL_SESSION_KEY);
    return;
  }

  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

export async function loadUserDeals(userId) {
  if (!userId) {
    return [];
  }

  if (!isSupabaseConfigured) {
    return normalizeUserDeals(readJson(LOCAL_DEALS_KEY, []).filter((deal) => deal.ownerId === userId));
  }

  const { data, error } = await supabase
    .from("deals")
    .select("*")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return normalizeUserDeals((data || []).map(mapDealFromDb));
}

export async function loadPublishedDeals() {
  if (!isSupabaseConfigured) {
    return [];
  }

  const { data, error } = await supabase
    .from("deals")
    .select("*")
    .eq("publish_mode", "published")
    .neq("moderation_status", "hidden")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return normalizeUserDeals((data || []).map(mapDealFromDb));
}

export async function upsertUserDeal(deal) {
  if (!isSupabaseConfigured) {
    const current = readJson(LOCAL_DEALS_KEY, []);
    const next = current.some((item) => item.id === deal.id)
      ? current.map((item) => (item.id === deal.id ? deal : item))
      : [deal, ...current];

    writeJson(LOCAL_DEALS_KEY, normalizeUserDeals(next));
    return deal;
  }

  const { error } = await supabase.from("deals").upsert(mapDealToDb(deal));
  if (error) {
    throw error;
  }

  return deal;
}

export async function deleteUserDealRecord(dealId) {
  if (!isSupabaseConfigured) {
    const current = readJson(LOCAL_DEALS_KEY, []);
    writeJson(
      LOCAL_DEALS_KEY,
      current.filter((deal) => deal.id !== dealId),
    );
    return;
  }

  const { error } = await supabase.from("deals").delete().eq("id", dealId);
  if (error) {
    throw error;
  }
}

export function hasSeededStarterDeals(userId) {
  const starterState = readJson(LOCAL_STARTER_DEALS_KEY, {});
  return Boolean(starterState[userId]);
}

export function markStarterDealsSeeded(userId) {
  const starterState = readJson(LOCAL_STARTER_DEALS_KEY, {});
  writeJson(LOCAL_STARTER_DEALS_KEY, { ...starterState, [userId]: true });
}

export async function loadCommunityData() {
  if (!isSupabaseConfigured) {
    return readJson(LOCAL_COMMUNITY_KEY, {});
  }

  const [{ data: comments, error: commentsError }, { data: votes, error: votesError }] = await Promise.all([
    supabase.from("community_comments").select("*").order("created_at", { ascending: false }),
    supabase.from("community_votes").select("*"),
  ]);

  if (commentsError) {
    throw commentsError;
  }

  if (votesError) {
    throw votesError;
  }

  const community = {};

  for (const comment of comments || []) {
    if (!community[comment.deal_id]) {
      community[comment.deal_id] = { comments: [], votes: {} };
    }

      community[comment.deal_id].comments.push({
        id: comment.id,
        userId: comment.user_id,
        userName: comment.user_name,
        parentCommentId: comment.parent_comment_id || null,
        body: comment.body,
        createdAt: comment.created_at,
        updatedAt: comment.updated_at || comment.created_at,
        moderationStatus: comment.moderation_status || "approved",
      });
  }

  for (const vote of votes || []) {
    if (!community[vote.deal_id]) {
      community[vote.deal_id] = { comments: [], votes: {} };
    }

    community[vote.deal_id].votes[vote.user_id] = vote.direction;
  }

  return community;
}

export async function saveCommunityVote({ dealId, userId, userName, direction }) {
  if (!isSupabaseConfigured) {
    const current = readJson(LOCAL_COMMUNITY_KEY, {});
    const existing = current[dealId] || { comments: [], votes: {} };
    const nextVotes = { ...(existing.votes || {}) };

    if (direction) {
      nextVotes[userId] = direction;
    } else {
      delete nextVotes[userId];
    }

    writeJson(LOCAL_COMMUNITY_KEY, {
      ...current,
      [dealId]: {
        comments: existing.comments || [],
        votes: nextVotes,
      },
    });

    return;
  }

  if (!direction) {
    const { error } = await supabase
      .from("community_votes")
      .delete()
      .eq("deal_id", dealId)
      .eq("user_id", userId);

    if (error) {
      throw error;
    }

    return;
  }

  const { error } = await supabase.from("community_votes").upsert(
    {
      deal_id: dealId,
      user_id: userId,
      user_name: userName,
      direction,
    },
    { onConflict: "deal_id,user_id" },
  );

  if (error) {
    throw error;
  }
}

export async function saveCommunityComment({ dealId, userId, userName, body, parentCommentId = null }) {
  if (!isSupabaseConfigured) {
    const current = readJson(LOCAL_COMMUNITY_KEY, {});
    const existing = current[dealId] || { comments: [], votes: {} };

    writeJson(LOCAL_COMMUNITY_KEY, {
      ...current,
      [dealId]: {
        comments: [
          {
            id: Date.now(),
            userId,
            userName,
            parentCommentId,
            body,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            moderationStatus: "approved",
          },
          ...(existing.comments || []),
        ],
        votes: existing.votes || {},
      },
    });

    return;
  }

  const { error } = await supabase.from("community_comments").insert({
    id: Date.now(),
    deal_id: dealId,
    user_id: userId,
    user_name: userName,
    parent_comment_id: parentCommentId,
    body,
    moderation_status: "approved",
  });

  if (error) {
    throw error;
  }
}

export async function updateCommunityComment({ dealId, commentId, userId, body }) {
  if (!isSupabaseConfigured) {
    const current = readJson(LOCAL_COMMUNITY_KEY, {});
    const existing = current[dealId] || { comments: [], votes: {} };

    writeJson(LOCAL_COMMUNITY_KEY, {
      ...current,
      [dealId]: {
        comments: (existing.comments || []).map((comment) =>
          comment.id === commentId && comment.userId === userId
            ? { ...comment, body, updatedAt: new Date().toISOString() }
            : comment,
        ),
        votes: existing.votes || {},
      },
    });
    return;
  }

  const { error } = await supabase
    .from("community_comments")
    .update({ body, updated_at: new Date().toISOString() })
    .eq("id", commentId)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}

export async function deleteCommunityComment({ dealId, commentId, userId }) {
  if (!isSupabaseConfigured) {
    const current = readJson(LOCAL_COMMUNITY_KEY, {});
    const existing = current[dealId] || { comments: [], votes: {} };
    const targetComment = (existing.comments || []).find((comment) => comment.id === commentId);

    if (!targetComment || targetComment.userId !== userId) {
      return;
    }

    const descendants = new Set([commentId]);
    let changed = true;

    while (changed) {
      changed = false;
      for (const comment of existing.comments || []) {
        if (comment.parentCommentId && descendants.has(comment.parentCommentId) && !descendants.has(comment.id)) {
          descendants.add(comment.id);
          changed = true;
        }
      }
    }

    writeJson(LOCAL_COMMUNITY_KEY, {
      ...current,
      [dealId]: {
        comments: (existing.comments || []).filter((comment) => !descendants.has(comment.id)),
        votes: existing.votes || {},
      },
    });
    return;
  }

  const { data: ownedComments, error: fetchError } = await supabase
    .from("community_comments")
    .select("id,parent_comment_id,user_id")
    .eq("deal_id", dealId);

  if (fetchError) {
    throw fetchError;
  }

  const descendants = new Set([commentId]);
  let changed = true;

  while (changed) {
    changed = false;
    for (const comment of ownedComments || []) {
      if (comment.parent_comment_id && descendants.has(comment.parent_comment_id) && !descendants.has(comment.id)) {
        descendants.add(comment.id);
        changed = true;
      }
    }
  }

  const { error } = await supabase
    .from("community_comments")
    .delete()
    .in("id", Array.from(descendants));

  if (error) {
    throw error;
  }
}

export async function setDealModerationStatus({ dealId, status }) {
  if (!isSupabaseConfigured) {
    const current = readJson(LOCAL_DEALS_KEY, []);
    writeJson(
      LOCAL_DEALS_KEY,
      current.map((deal) => (deal.id === dealId ? { ...deal, moderationStatus: status } : deal)),
    );
    return;
  }

  const { error } = await supabase
    .from("deals")
    .update({ moderation_status: status })
    .eq("id", dealId);

  if (error) {
    throw error;
  }
}

export async function setCommentModerationStatus({ commentId, status }) {
  if (!isSupabaseConfigured) {
    const current = readJson(LOCAL_COMMUNITY_KEY, {});
    const next = Object.fromEntries(
      Object.entries(current).map(([dealId, payload]) => [
        dealId,
        {
          ...payload,
          comments: (payload.comments || []).map((comment) =>
            comment.id === commentId ? { ...comment, moderationStatus: status } : comment,
          ),
        },
      ]),
    );

    writeJson(LOCAL_COMMUNITY_KEY, next);
    return;
  }

  const { error } = await supabase
    .from("community_comments")
    .update({ moderation_status: status })
    .eq("id", commentId);

  if (error) {
    throw error;
  }
}

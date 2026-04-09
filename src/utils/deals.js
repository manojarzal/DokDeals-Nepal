export function normalizeUserDeals(deals) {
  const now = Date.now();

  return deals.map((deal) => {
    if (deal.publishMode === "scheduled" && deal.scheduledFor) {
      const scheduledTime = new Date(deal.scheduledFor).getTime();

      if (!Number.isNaN(scheduledTime) && scheduledTime <= now) {
        return {
          ...deal,
          publishMode: "published",
          publishedAt: deal.publishedAt || new Date(scheduledTime).toISOString(),
        };
      }
    }

    return deal;
  });
}

export function isPublishedDeal(deal) {
  return deal.publishMode !== "scheduled";
}

export function getDealLifecycleLabel(deal) {
  if (deal.publishMode === "scheduled") {
    return "Scheduled";
  }

  return "Published";
}

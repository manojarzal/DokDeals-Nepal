export function formatPrice(amount) {
  return `NPR ${amount.toLocaleString("en-US")}`;
}

export function categoryLabel(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildMapQuery(deal) {
  return [deal.storeAddress, deal.merchant, deal.city].filter(Boolean).join(", ");
}

export function buildMerchantMapQuery(merchant) {
  return [merchant.address, merchant.city, merchant.name].filter(Boolean).join(", ");
}

export function buildGoogleMapsLink(deal) {
  const query = encodeURIComponent(buildMapQuery(deal));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildGoogleMapsEmbedLink(deal) {
  const query = encodeURIComponent(buildMapQuery(deal));
  return `https://www.google.com/maps?q=${query}&output=embed`;
}

export function buildMerchantGoogleMapsLink(merchant) {
  const query = encodeURIComponent(buildMerchantMapQuery(merchant));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildMerchantGoogleMapsEmbedLink(merchant) {
  const query = encodeURIComponent(buildMerchantMapQuery(merchant));
  return `https://www.google.com/maps?q=${query}&output=embed`;
}

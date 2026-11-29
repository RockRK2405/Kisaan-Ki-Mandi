import { colors } from "./theme";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("en-IN");

export const formatINR = (value) => inr.format(Number(value) || 0);
export const formatNumber = (value) => num.format(Number(value) || 0);
export const formatQtl = (value) => `${formatNumber(value)} qtl`;

export function timeAgo(iso) {
  if (!iso) return "";
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const units = [
    [60 * 60 * 24 * 30, "mo"],
    [60 * 60 * 24 * 7, "w"],
    [60 * 60 * 24, "d"],
    [60 * 60, "h"],
    [60, "m"],
  ];
  for (const [size, label] of units) {
    if (seconds >= size) return `${Math.floor(seconds / size)}${label} ago`;
  }
  return "";
}

export function firstName(name = "") {
  return name.replace(/_/g, " ").trim().split(/\s+/)[0] || "";
}

export function initials(name = "") {
  const parts = name.replace(/_/g, " ").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "?";
}

export const BUYER_TYPES = {
  g: { label: "Govt only", icon: "bank-outline" },
  p: { label: "Private only", icon: "store-outline" },
  b: { label: "Govt & Private", icon: "account-group-outline" },
};

export const DEALER_TYPES = {
  govt: { label: "Government dealer", short: "Govt", icon: "bank-outline" },
  private: { label: "Private trader", short: "Private", icon: "store-outline" },
};

export const DEAL_STATUS = {
  waiting_for_farmer: { label: "Awaiting farmer", color: colors.accentText, bg: colors.accentSoft, icon: "timer-sand" },
  deal_done: { label: "To be delivered", color: colors.accentText, bg: colors.accentSoft, icon: "truck-outline", step: 1 },
  delivered: { label: "Delivered", color: colors.info, bg: colors.infoSoft, icon: "truck-check-outline", step: 2 },
  payment_done: { label: "Paid", color: colors.primaryDark, bg: colors.primarySoft, icon: "check-decagram", step: 3 },
  late: { label: "Late", color: colors.danger, bg: colors.dangerSoft, icon: "alert-outline", step: 1 },
  rejected: { label: "Declined", color: colors.danger, bg: colors.dangerSoft, icon: "close-circle-outline" },
  cancelled: { label: "Withdrawn", color: colors.muted, bg: "#EEF1EA", icon: "cancel" },
};

export const LISTING_STATUS = {
  open: { label: "Open for offers", color: colors.primaryDark, bg: colors.primarySoft, icon: "storefront-outline" },
  sold: { label: "Sold", color: colors.info, bg: colors.infoSoft, icon: "handshake-outline" },
  withdrawn: { label: "Withdrawn", color: colors.muted, bg: "#EEF1EA", icon: "archive-outline" },
};

export const ACTIVE_DEAL = ["deal_done", "delivered", "late"];
export const ALL_DEALS = ["deal_done", "delivered", "payment_done", "late"];

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

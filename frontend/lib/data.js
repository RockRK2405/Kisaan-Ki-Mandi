import useSWR, { useSWRConfig } from "swr";
import { api, fetcher } from "./api";

const LIVE = { refreshInterval: 15000, revalidateOnFocus: true };

export function useCrops() {
  const { data, error, isLoading } = useSWR("crops/", fetcher, { revalidateOnFocus: false });
  return { crops: data || [], error, isLoading };
}

export function useListings(params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  ).toString();
  const key = `listings/${query ? `?${query}` : ""}`;
  const { data, error, isLoading, mutate, isValidating } = useSWR(key, fetcher, LIVE);
  return { listings: data || [], error, isLoading, mutate, isValidating };
}

export function useTransactions() {
  const { data, error, isLoading, mutate, isValidating } = useSWR("transactions/", fetcher, LIVE);
  return { transactions: data || [], error, isLoading, mutate, isValidating };
}

export function useHealth() {
  const { data } = useSWR("health/", fetcher, { revalidateOnFocus: false });
  return data;
}

/** Revalidate every listings/transactions query after a change. */
export function useRefreshAll() {
  const { mutate } = useSWRConfig();
  return () =>
    mutate((key) => typeof key === "string" && (key.startsWith("listings/") || key.startsWith("transactions/")));
}

export const actions = {
  createListing: (payload) => api.post("listings/", payload).then((r) => r.data),
  withdrawListing: (id) => api.delete(`listings/${id}/`),
  makeOffer: (listingId, price) =>
    api.post("transactions/", { crop_register: listingId, price }).then((r) => r.data),
  setDealStatus: (id, status) => api.patch(`transactions/${id}/`, { status }).then((r) => r.data),
};

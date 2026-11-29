import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { FAB } from "react-native-paper";
import AppHeader from "../components/AppHeader";
import ConfirmSheet from "../components/ConfirmSheet";
import Greeting from "../components/Greeting";
import ListCropSheet from "../components/ListCropSheet";
import ProfileSheet from "../components/ProfileSheet";
import { DealCard, ListingCard, OfferCard } from "../components/cards";
import images from "../components/images";
import { EmptyState, ErrorBanner, Grid, Loader, Page, SectionTitle, StatCard, StatRow, Tabs, useLayout } from "../components/ui";
import { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { actions, useListings, useTransactions } from "../lib/data";
import { ACTIVE_DEAL, ALL_DEALS, formatINR, formatQtl } from "../lib/format";
import { useToast } from "../lib/toast";

const LISTING_ORDER = { open: 0, sold: 1, withdrawn: 2 };

export default function FarmerDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const { isMedium } = useLayout();
  const { listings, isLoading: listingsLoading, error: listingsError, mutate: reloadListings } = useListings();
  const { transactions, isLoading: dealsLoading, error: dealsError, mutate: reloadDeals } = useTransactions();
  const [tab, setTab] = useState(null);
  const [selling, setSelling] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const offers = transactions.filter((t) => t.status === "waiting_for_farmer");
  const deals = transactions.filter((t) => ALL_DEALS.includes(t.status));
  const activeDeals = deals.filter((t) => ACTIVE_DEAL.includes(t.status));
  const openListings = listings.filter((l) => l.status === "open");
  const earned = deals.filter((t) => t.status === "payment_done").reduce((s, t) => s + t.total, 0);
  const expected = activeDeals.reduce((s, t) => s + t.total, 0);
  const sortedListings = useMemo(
    () => [...listings].sort((a, b) => LISTING_ORDER[a.status] - LISTING_ORDER[b.status]),
    [listings]
  );
  const current = tab ?? (offers.length ? "offers" : "crops");

  const reload = () => Promise.all([reloadListings(), reloadDeals()]);
  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  const run = async (fn, success) => {
    try {
      await fn();
      toast(success);
    } catch (e) {
      toast(errorMessage(e), "error");
    }
    await reload();
  };

  const accept = (deal) =>
    setConfirm({
      title: "Accept this offer?",
      message: `You will sell ${formatQtl(deal.crop_register.quantity)} of ${deal.crop_register.name} to ${deal.dealer.display_name} for ${formatINR(deal.total)}. Other offers on this crop will be declined automatically.`,
      action: "Accept offer",
      onConfirm: () =>
        run(async () => {
          await actions.setDealStatus(deal.id, "deal_done");
          setTab("deals");
        }, "Offer accepted! Deliver your crop to the dealer."),
    });

  const decline = (deal) =>
    setConfirm({
      title: "Decline this offer?",
      message: `${deal.dealer.display_name}'s offer of ${formatINR(deal.price)}/qtl will be declined. Your crop stays listed for other dealers.`,
      action: "Decline",
      danger: true,
      onConfirm: () => run(() => actions.setDealStatus(deal.id, "rejected"), "Offer declined."),
    });

  const withdraw = (listing) =>
    setConfirm({
      title: "Withdraw this listing?",
      message: `${listing.name} (${formatQtl(listing.quantity)}) will be removed from the mandi and any pending offers will be declined.`,
      action: "Withdraw",
      danger: true,
      onConfirm: () => run(() => actions.withdrawListing(listing.id), "Listing withdrawn."),
    });

  const loading = listingsLoading || dealsLoading;
  const loadError = listingsError || dealsError;

  return (
    <Page
      header={<AppHeader onRefresh={refresh} onEditProfile={() => setEditing(true)} />}
      onRefresh={refresh}
      refreshing={refreshing}
      footer={
        <>
          <FAB icon="plus" label={isMedium ? "Sell a crop" : "Sell crop"} style={styles.fab} color="#fff" onPress={() => setSelling(true)} />
          <ListCropSheet
            visible={selling}
            onDismiss={() => setSelling(false)}
            onCreated={(l) => {
              setSelling(false);
              setTab("crops");
              toast(`${l.name} listed for sale. Dealers can now send offers.`);
              reload();
            }}
          />
          <ConfirmSheet confirm={confirm} onDismiss={() => setConfirm(null)} />
          <ProfileSheet visible={editing} onDismiss={() => setEditing(false)} onSaved={() => { setEditing(false); toast("Profile updated."); }} />
        </>
      }
    >
      <Greeting
        name={user?.display_name}
        line={`${user?.city}, ${user?.state} · Kisaan ID ${user?.id}`}
        tag={{ label: "Farmer", icon: "sprout" }}
        art={images.tractor}
        artStyle={{ width: 150, height: 118 }}
      />
      <ErrorBanner message={loadError ? errorMessage(loadError) : null} onRetry={refresh} />
      <StatRow>
        <StatCard icon="storefront-outline" label="Crops for sale" value={openListings.length} hint={formatQtl(openListings.reduce((s, l) => s + l.quantity, 0))} onPress={() => setTab("crops")} active={current === "crops"} />
        <StatCard icon="bell-ring-outline" tone="gold" label="New offers" value={offers.length} hint={offers.length ? "Waiting for you" : "No new offers"} onPress={() => setTab("offers")} active={current === "offers"} />
        <StatCard icon="truck-outline" tone="blue" label="Deals in progress" value={activeDeals.length} hint={`${formatINR(expected)} expected`} onPress={() => setTab("deals")} active={current === "deals"} />
        <StatCard icon="cash-check" label="Earned" value={formatINR(earned)} hint="Payments received" onPress={() => setTab("deals")} />
      </StatRow>

      <Tabs
        value={current}
        onChange={setTab}
        buttons={[
            { value: "offers", label: `Offers${offers.length ? ` (${offers.length})` : ""}`, icon: "bell-outline" },
            { value: "crops", label: "My crops", icon: "sprout-outline" },
            { value: "deals", label: `Deals${deals.length ? ` (${deals.length})` : ""}`, icon: "handshake-outline" },
          ]}
      />

      {loading ? (
        <View style={{ marginTop: 16 }}>
          <Loader />
        </View>
      ) : null}

      {!loading && current === "offers" ? (
        <>
          <SectionTitle title="Offers from dealers" subtitle="Compare prices and accept the best offer for each crop." />
          {offers.length ? (
            <Grid>
              {offers.map((deal) => (
                <OfferCard key={deal.id} deal={deal} onAccept={accept} onDecline={decline} />
              ))}
            </Grid>
          ) : (
            <EmptyState icon="bell-sleep-outline" title="No offers yet" message="When dealers make offers on your crops, they will appear here." action={openListings.length ? null : "Sell a crop"} onAction={() => setSelling(true)} />
          )}
        </>
      ) : null}

      {!loading && current === "crops" ? (
        <>
          <SectionTitle title="My crops" subtitle="Everything you have listed in the mandi." />
          {sortedListings.length ? (
            <Grid>
              {sortedListings.map((l) => (
                <ListingCard key={l.id} listing={l} onWithdraw={withdraw} />
              ))}
            </Grid>
          ) : (
            <EmptyState title="List your first crop" message="Tell dealers what you are selling. You will get offers at or above MSP." action="Sell a crop" onAction={() => setSelling(true)} />
          )}
        </>
      ) : null}

      {!loading && current === "deals" ? (
        <>
          <SectionTitle title="My deals" subtitle="Track delivery and payment for every accepted offer." />
          {deals.length ? (
            <Grid>
              {deals.map((deal) => (
                <DealCard key={deal.id} deal={deal} perspective="farmer" />
              ))}
            </Grid>
          ) : (
            <EmptyState icon="handshake-outline" title="No deals yet" message="Accept an offer to start a deal." />
          )}
        </>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  fab: { position: "absolute", right: 20, bottom: 24, backgroundColor: "#1E7B34" },
});

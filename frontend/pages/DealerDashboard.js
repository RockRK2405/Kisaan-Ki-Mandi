import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Chip, Text } from "react-native-paper";
import AppHeader from "../components/AppHeader";
import ConfirmSheet from "../components/ConfirmSheet";
import Greeting from "../components/Greeting";
import MakeOfferSheet from "../components/MakeOfferSheet";
import ProfileSheet from "../components/ProfileSheet";
import SelectField from "../components/SelectField";
import StorageMeter from "../components/StorageMeter";
import { DealCard, ListingCard, OfferCard } from "../components/cards";
import images from "../components/images";
import { EmptyState, ErrorBanner, Grid, Loader, Page, SectionTitle, StatCard, StatRow, Tabs, useLayout } from "../components/ui";
import { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { actions, useCrops, useListings, useTransactions } from "../lib/data";
import { ACTIVE_DEAL, ALL_DEALS, DEALER_TYPES, formatINR, formatQtl } from "../lib/format";
import { colors } from "../lib/theme";
import { useToast } from "../lib/toast";

export default function DealerDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const { isWide } = useLayout();
  const { crops } = useCrops();
  const [scope, setScope] = useState("mine");
  const [cropFilter, setCropFilter] = useState("");
  const { listings, isLoading: listingsLoading, error: listingsError, mutate: reloadListings } = useListings({
    city: scope === "mine" ? user?.city : "all",
    crop: cropFilter,
  });
  const { transactions, isLoading: dealsLoading, error: dealsError, mutate: reloadDeals } = useTransactions();
  const [tab, setTab] = useState("market");
  const [hidden, setHidden] = useState([]);
  const [offerFor, setOfferFor] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const dealerType = DEALER_TYPES[user?.dealer_type] || DEALER_TYPES.private;
  const myOffers = transactions.filter((t) => t.status === "waiting_for_farmer");
  const offerByListing = useMemo(() => Object.fromEntries(myOffers.map((t) => [t.crop_register.id, t])), [myOffers]);
  const deals = transactions.filter((t) => ALL_DEALS.includes(t.status));
  const activeDeals = deals.filter((t) => ACTIVE_DEAL.includes(t.status));
  const market = listings.filter((l) => !hidden.includes(l.id));
  const stored = deals.filter((t) => ["delivered", "payment_done"].includes(t.status)).reduce((s, t) => s + t.crop_register.quantity, 0);
  const committed = deals.filter((t) => ["deal_done", "late"].includes(t.status)).reduce((s, t) => s + t.crop_register.quantity, 0);
  const paid = deals.filter((t) => t.status === "payment_done").reduce((s, t) => s + t.total, 0);
  const due = deals.filter((t) => t.status === "delivered").reduce((s, t) => s + t.total, 0);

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

  const withdrawOffer = (deal) =>
    setConfirm({
      title: "Withdraw your offer?",
      message: `Your offer of ${formatINR(deal.price)}/qtl for ${deal.crop_register.name} from ${deal.farmer.display_name} will be withdrawn.`,
      action: "Withdraw offer",
      danger: true,
      onConfirm: () => run(() => actions.setDealStatus(deal.id, "cancelled"), "Offer withdrawn."),
    });

  const advance = (deal, status) =>
    setConfirm({
      title: status === "delivered" ? "Mark as delivered?" : "Confirm payment?",
      message:
        status === "delivered"
          ? `Confirm that ${formatQtl(deal.crop_register.quantity)} of ${deal.crop_register.name} from ${deal.farmer.display_name} has reached your depot.`
          : `Confirm that ${formatINR(deal.total)} has been paid to ${deal.farmer.display_name}.`,
      action: status === "delivered" ? "Mark delivered" : "Payment done",
      onConfirm: () => run(() => actions.setDealStatus(deal.id, status), status === "delivered" ? "Marked as delivered." : "Payment recorded. Deal complete!"),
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
          <MakeOfferSheet
            listing={offerFor}
            dealerType={user?.dealer_type}
            onDismiss={() => setOfferFor(null)}
            onSent={() => {
              setOfferFor(null);
              toast("Offer sent! The farmer will be notified.");
              reload();
            }}
          />
          <ConfirmSheet confirm={confirm} onDismiss={() => setConfirm(null)} />
          <ProfileSheet visible={editing} onDismiss={() => setEditing(false)} onSaved={() => { setEditing(false); toast("Profile updated."); }} />
        </>
      }
    >
      <View style={[styles.top, isWide && { flexDirection: "row" }]}>
        <View style={isWide ? { flex: 3 } : null}>
          <Greeting
            name={user?.display_name}
            line={`${user?.city}, ${user?.state} · Dealer ID ${user?.id}`}
            tag={{ label: dealerType.label, icon: dealerType.icon }}
            art={images.market}
            artStyle={{ width: 120, height: 105 }}
          />
        </View>
        <View style={isWide ? { flex: 2 } : { marginBottom: 14 }}>
          <StorageMeter capacity={user?.storage_capacity || 0} stored={stored} committed={committed} onEdit={() => setEditing(true)} />
        </View>
      </View>
      <ErrorBanner message={loadError ? errorMessage(loadError) : null} onRetry={refresh} />
      <StatRow>
        <StatCard icon="storefront-outline" label="Lots available" value={market.length} hint={scope === "mine" ? `In ${user?.city}` : "All cities"} onPress={() => setTab("market")} active={tab === "market"} />
        <StatCard icon="send-clock-outline" tone="gold" label="My offers" value={myOffers.length} hint="Awaiting farmers" onPress={() => setTab("offers")} active={tab === "offers"} />
        <StatCard icon="truck-outline" tone="blue" label="Deals in progress" value={activeDeals.length} hint={due ? `${formatINR(due)} payment due` : "Up to date"} onPress={() => setTab("deals")} active={tab === "deals"} />
        <StatCard icon="cash-check" label="Paid out" value={formatINR(paid)} hint="Completed deals" onPress={() => setTab("deals")} />
      </StatRow>

      <Tabs
        value={tab}
        onChange={setTab}
        buttons={[
            { value: "market", label: "Market", icon: "storefront-outline" },
            { value: "offers", label: `Offers${myOffers.length ? ` (${myOffers.length})` : ""}`, icon: "send-outline" },
            { value: "deals", label: `Deals${deals.length ? ` (${deals.length})` : ""}`, icon: "handshake-outline" },
          ]}
      />

      {tab === "market" ? (
        <>
          <SectionTitle
            title="Crops for sale"
            subtitle={user?.dealer_type === "govt" ? "Lots open to government procurement at MSP." : "Lots open to private traders. Offer MSP or more."}
          />
          <View style={[styles.filters, isWide && { flexDirection: "row", alignItems: "center" }]}>
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              <Chip selected={scope === "mine"} showSelectedCheck icon="map-marker-outline" onPress={() => setScope("mine")} style={scope === "mine" ? styles.chipOn : styles.chip}>
                {user?.city}
              </Chip>
              <Chip selected={scope === "all"} showSelectedCheck icon="earth" onPress={() => setScope("all")} style={scope === "all" ? styles.chipOn : styles.chip}>
                All cities
              </Chip>
              {hidden.length ? (
                <Chip icon="eye-outline" onPress={() => setHidden([])} style={styles.chip}>
                  Show {hidden.length} hidden
                </Chip>
              ) : null}
            </View>
            <View style={{ flex: 1, maxWidth: isWide ? 280 : undefined, marginLeft: isWide ? "auto" : 0 }}>
              <SelectField
                label="Crop"
                value={cropFilter}
                options={[{ value: "", label: "All crops" }, ...crops.map((c) => ({ value: c.name, label: c.name }))]}
                onChange={setCropFilter}
                icon="filter-variant"
              />
            </View>
          </View>
          {loading ? (
            <Loader />
          ) : market.length ? (
            <Grid>
              {market.map((l) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  variant="dealer"
                  myOffer={offerByListing[l.id]}
                  onOffer={setOfferFor}
                  onHide={(x) => setHidden((h) => [...h, x.id])}
                />
              ))}
            </Grid>
          ) : (
            <EmptyState
              icon="storefront-outline"
              title="No crops available right now"
              message={scope === "mine" ? `No open lots in ${user?.city} match your filters. Try "All cities".` : "Check back soon — new lots appear as farmers list them."}
            />
          )}
        </>
      ) : null}

      {tab === "offers" ? (
        <>
          <SectionTitle title="My offers" subtitle="Offers waiting for the farmer's answer." />
          {myOffers.length ? (
            <Grid>
              {myOffers.map((deal) => (
                <OfferCard key={deal.id} deal={deal} perspective="dealer" onWithdraw={withdrawOffer} />
              ))}
            </Grid>
          ) : (
            <EmptyState icon="send-outline" title="No pending offers" message="Browse the marketplace and make an offer on a crop." />
          )}
        </>
      ) : null}

      {tab === "deals" ? (
        <>
          <SectionTitle title="Deals" subtitle="Confirm delivery, then record payment to complete each deal." />
          {deals.length ? (
            <Grid>
              {deals.map((deal) => (
                <DealCard key={deal.id} deal={deal} perspective="dealer" onAdvance={advance} />
              ))}
            </Grid>
          ) : (
            <EmptyState icon="handshake-outline" title="No deals yet" message="When a farmer accepts your offer, the deal appears here." />
          )}
          {deals.length ? (
            <Text variant="bodySmall" style={{ color: colors.subtle, marginTop: 8 }}>
              Storage counts delivered stock as stored and accepted deals as incoming.
            </Text>
          ) : null}
        </>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  top: { gap: 14 },
  filters: { gap: 12, marginBottom: 8 },
  chip: { backgroundColor: "#fff", borderWidth: 1, borderColor: colors.border },
  chipOn: { backgroundColor: colors.primarySoft },
});

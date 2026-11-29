import React from "react";
import { Linking, StyleSheet, View } from "react-native";
import { Avatar, Button, Icon, Text } from "react-native-paper";
import {
  BUYER_TYPES,
  DEALER_TYPES,
  DEAL_STATUS,
  LISTING_STATUS,
  formatINR,
  formatQtl,
  initials,
  timeAgo,
} from "../lib/format";
import { colors } from "../lib/theme";
import DealProgress from "./DealProgress";
import { Card, KeyValue, Pill } from "./ui";

export function cropIcon(name = "") {
  const n = name.toLowerCase();
  if (n.includes("wheat") || n.includes("barley")) return "barley";
  if (n.includes("paddy") || n.includes("rice")) return "rice";
  if (n.includes("maize") || n.includes("corn")) return "corn";
  if (n.includes("cotton")) return "flower-outline";
  if (n.includes("sunflower") || n.includes("safflower")) return "flower";
  if (n.includes("groundnut") || n.includes("soy")) return "peanut-outline";
  return "sprout-outline";
}

function CropBadge({ name }) {
  return (
    <View style={styles.cropBadge}>
      <Icon source={cropIcon(name)} size={24} color={colors.primary} />
    </View>
  );
}

function abovePct(price, msp) {
  if (!msp || !price) return 0;
  return Math.round(((price - msp) / msp) * 100);
}

function PriceVsMsp({ price, msp }) {
  const pct = abovePct(price, msp);
  if (!msp) return null;
  if (pct <= 0) return <Pill label="At MSP" icon="shield-check-outline" />;
  return <Pill label={`${pct}% above MSP`} icon="trending-up" color={colors.accentText} bg={colors.accentSoft} />;
}

function Party({ name, sub, tag }) {
  return (
    <View style={styles.party}>
      <Avatar.Text size={40} label={initials(name)} style={{ backgroundColor: colors.primarySoft }} color={colors.primaryDark} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="titleMedium" style={{ fontWeight: "700" }} numberOfLines={1}>
          {name}
        </Text>
        <Text variant="bodySmall" style={{ color: colors.muted }} numberOfLines={1}>
          {sub}
        </Text>
      </View>
      {tag}
    </View>
  );
}

function CallButton({ phone }) {
  if (!phone) return null;
  return (
    <Button compact icon="phone-outline" onPress={() => Linking.openURL(`tel:${phone}`)}>
      {phone}
    </Button>
  );
}

/** A crop listing, from the farmer's or the dealer's point of view. */
export function ListingCard({ listing, variant = "farmer", myOffer, onWithdraw, onOffer, onHide, busy }) {
  const status = LISTING_STATUS[listing.status] || LISTING_STATUS.open;
  const buyer = BUYER_TYPES[listing.dealer_type] || BUYER_TYPES.b;
  const value = (listing.msp || 0) * listing.quantity;
  return (
    <Card accent={listing.status === "open" ? colors.primary : colors.border}>
      <View style={styles.rowTop}>
        <CropBadge name={listing.name} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="titleMedium" style={{ fontWeight: "800" }} numberOfLines={1}>
            {listing.name}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.muted }} numberOfLines={1}>
            {variant === "dealer" ? `${listing.farmer_name} · ${listing.farmer_city}` : `Listed ${timeAgo(listing.created_at)}`}
          </Text>
        </View>
        {variant === "farmer" ? (
          <Pill label={status.label} icon={status.icon} color={status.color} bg={status.bg} />
        ) : (
          <Pill label={buyer.label} icon={buyer.icon} color={colors.muted} bg="#EEF1EA" />
        )}
      </View>

      <View style={styles.metrics}>
        <KeyValue label="Quantity" value={formatQtl(listing.quantity)} />
        <KeyValue label="MSP / qtl" value={listing.msp ? formatINR(listing.msp) : "—"} />
        <KeyValue label="Value at MSP" value={formatINR(value)} strong valueColor={colors.primaryDark} />
      </View>

      {variant === "farmer" ? (
        <View style={styles.footer}>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", flex: 1 }}>
            <Pill label={buyer.label} icon={buyer.icon} color={colors.muted} bg="#EEF1EA" />
            {listing.status === "open" && listing.offers_pending > 0 ? (
              <Pill
                label={`${listing.offers_pending} offer${listing.offers_pending > 1 ? "s" : ""} waiting`}
                icon="bell-ring-outline"
                color={colors.accentText}
                bg={colors.accentSoft}
              />
            ) : null}
          </View>
          {listing.status === "open" && onWithdraw ? (
            <Button compact textColor={colors.danger} icon="archive-arrow-down-outline" onPress={() => onWithdraw(listing)} disabled={busy}>
              Withdraw
            </Button>
          ) : null}
        </View>
      ) : (
        <View style={styles.footer}>
          <Text variant="bodySmall" style={{ color: colors.subtle, flex: 1 }}>
            Listed {timeAgo(listing.created_at)}
            {listing.offers_pending > 0 ? ` · ${listing.offers_pending} offer${listing.offers_pending > 1 ? "s" : ""} so far` : ""}
          </Text>
          {onHide && !myOffer ? (
            <Button compact textColor={colors.muted} onPress={() => onHide(listing)}>
              Hide
            </Button>
          ) : null}
          {myOffer ? (
            <Pill label={`Offer sent · ${formatINR(myOffer.price)}/qtl`} icon="send-check-outline" color={colors.accentText} bg={colors.accentSoft} />
          ) : (
            <Button mode="contained" icon="handshake-outline" onPress={() => onOffer(listing)} disabled={busy}>
              Make offer
            </Button>
          )}
        </View>
      )}
    </Card>
  );
}

/** A pending offer. Farmers accept/decline; dealers can withdraw. */
export function OfferCard({ deal, perspective = "farmer", onAccept, onDecline, onWithdraw, busy }) {
  const listing = deal.crop_register;
  const other = perspective === "farmer" ? deal.dealer : deal.farmer;
  const dealerType = DEALER_TYPES[deal.dealer.dealer_type];
  return (
    <Card accent={colors.accent}>
      <Party
        name={other.display_name || other.username}
        sub={`${perspective === "farmer" ? dealerType?.label || "Dealer" : "Farmer"} · ${other.city} · ${timeAgo(deal.created_at)}`}
        tag={<PriceVsMsp price={deal.price} msp={listing.msp} />}
      />
      <View style={styles.offerCrop}>
        <Icon source={cropIcon(listing.name)} size={18} color={colors.primary} />
        <Text variant="bodyLarge" style={{ fontWeight: "600" }}>
          {listing.name} · {formatQtl(listing.quantity)}
        </Text>
      </View>
      <View style={styles.metrics}>
        <KeyValue label="Offer / qtl" value={formatINR(deal.price)} />
        <KeyValue label="MSP / qtl" value={listing.msp ? formatINR(listing.msp) : "—"} />
        <KeyValue
          label={perspective === "farmer" ? "You get" : "You pay"}
          value={formatINR(deal.total)}
          strong
          valueColor={colors.primaryDark}
        />
      </View>
      <View style={[styles.footer, { justifyContent: "flex-end" }]}>
        {perspective === "farmer" ? (
          <>
            <Button mode="outlined" textColor={colors.danger} style={{ borderColor: "#F0C4C0" }} onPress={() => onDecline(deal)} disabled={busy}>
              Decline
            </Button>
            <Button mode="contained" icon="check" onPress={() => onAccept(deal)} disabled={busy}>
              Accept offer
            </Button>
          </>
        ) : (
          <>
            <Pill label="Waiting for farmer" icon="timer-sand" color={colors.accentText} bg={colors.accentSoft} style={{ marginRight: "auto" }} />
            <Button mode="text" textColor={colors.danger} onPress={() => onWithdraw(deal)} disabled={busy}>
              Withdraw offer
            </Button>
          </>
        )}
      </View>
    </Card>
  );
}

const NEXT_ACTION = {
  deal_done: { status: "delivered", label: "Mark as delivered", icon: "truck-check-outline" },
  late: { status: "delivered", label: "Mark as delivered", icon: "truck-check-outline" },
  delivered: { status: "payment_done", label: "Mark payment done", icon: "cash-check" },
};

/** An accepted deal moving through delivery and payment. */
export function DealCard({ deal, perspective = "farmer", onAdvance, busy }) {
  const listing = deal.crop_register;
  const other = perspective === "farmer" ? deal.dealer : deal.farmer;
  const status = DEAL_STATUS[deal.status] || DEAL_STATUS.deal_done;
  const next = perspective === "dealer" ? NEXT_ACTION[deal.status] : null;
  const closed = ["rejected", "cancelled"].includes(deal.status);
  return (
    <Card accent={deal.status === "payment_done" ? colors.primary : closed ? colors.border : status.color}>
      <View style={styles.rowTop}>
        <CropBadge name={listing.name} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="titleMedium" style={{ fontWeight: "800" }} numberOfLines={1}>
            {listing.name} · {formatQtl(listing.quantity)}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.muted }} numberOfLines={1}>
            {perspective === "farmer" ? "Buyer" : "Seller"}: {other.display_name || other.username} · {other.city}
          </Text>
        </View>
        <Pill label={status.label} icon={status.icon} color={status.color} bg={status.bg} />
      </View>
      <View style={styles.metrics}>
        <KeyValue label="Price / qtl" value={formatINR(deal.price)} />
        <KeyValue label="Updated" value={timeAgo(deal.updated_at || deal.created_at)} />
        <KeyValue
          label={perspective === "farmer" ? (deal.status === "payment_done" ? "Received" : "You get") : "Total"}
          value={formatINR(deal.total)}
          strong
          valueColor={colors.primaryDark}
        />
      </View>
      {!closed ? <DealProgress status={deal.status} /> : null}
      <View style={[styles.footer, { justifyContent: "space-between" }]}>
        <CallButton phone={other.phone} />
        {next ? (
          <Button mode="contained" icon={next.icon} onPress={() => onAdvance(deal, next.status)} disabled={busy}>
            {next.label}
          </Button>
        ) : deal.status === "payment_done" ? (
          <Pill label="Completed" icon="check-decagram" />
        ) : perspective === "farmer" && !closed ? (
          <Text variant="bodySmall" style={{ color: colors.muted }}>
            {deal.status === "delivered" ? "Awaiting payment from dealer" : "Deliver to the dealer's depot"}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  rowTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  cropBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  metrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footer: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12, flexWrap: "wrap" },
  party: { flexDirection: "row", alignItems: "center", gap: 12 },
  offerCrop: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 },
});

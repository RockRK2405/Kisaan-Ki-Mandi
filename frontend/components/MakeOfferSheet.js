import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, HelperText, Icon, Text, TextInput } from "react-native-paper";
import { actions } from "../lib/data";
import { errorMessage, fieldErrors } from "../lib/api";
import { formatINR, formatQtl } from "../lib/format";
import { colors } from "../lib/theme";
import Sheet from "./Sheet";
import { ErrorBanner, KeyValue } from "./ui";

export default function MakeOfferSheet({ listing, dealerType, onDismiss, onSent }) {
  const isGovt = dealerType === "govt";
  const msp = listing?.msp || 0;
  const [price, setPrice] = useState("");
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (listing) {
      setPrice(String(listing.msp || ""));
      setError(null);
      setFormError(null);
    }
  }, [listing]);

  const value = isGovt ? msp : parseInt(price, 10) || 0;
  const total = value * (listing?.quantity || 0);
  const pct = msp ? Math.round(((value - msp) / msp) * 100) : 0;

  const submit = async () => {
    if (!isGovt && value < msp) {
      setError(`Offer must be at least the MSP of ${formatINR(msp)} per quintal.`);
      return;
    }
    setSending(true);
    setFormError(null);
    try {
      const deal = await actions.makeOffer(listing.id, value);
      onSent?.(deal);
    } catch (e) {
      const fe = fieldErrors(e);
      if (fe.price) setError(fe.price);
      else setFormError(errorMessage(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <Sheet
      visible={!!listing}
      onDismiss={onDismiss}
      title={isGovt ? "Procure at MSP" : "Make an offer"}
      subtitle={listing ? `${listing.name} from ${listing.farmer_name}, ${listing.farmer_city}` : ""}
      width={480}
      footer={
        <>
          <Button onPress={onDismiss}>Cancel</Button>
          <Button mode="contained" icon="send-outline" onPress={submit} loading={sending} disabled={sending}>
            {isGovt ? "Send MSP offer" : "Send offer"}
          </Button>
        </>
      }
    >
      <ErrorBanner message={formError} />
      <View style={styles.facts}>
        <KeyValue label="Quantity" value={formatQtl(listing?.quantity || 0)} />
        <KeyValue label="MSP / qtl" value={formatINR(msp)} />
      </View>
      {isGovt ? (
        <View style={styles.note}>
          <Icon source="bank-outline" size={20} color={colors.info} />
          <Text variant="bodyMedium" style={{ flex: 1, color: colors.info }}>
            Government procurement is made at the Minimum Support Price.
          </Text>
        </View>
      ) : (
        <View>
          <TextInput
            mode="outlined"
            label="Your price per quintal"
            value={price}
            onChangeText={(t) => {
              setPrice(t.replace(/[^0-9]/g, ""));
              setError(null);
            }}
            keyboardType="number-pad"
            left={<TextInput.Affix text="₹" />}
            right={<TextInput.Affix text="/ qtl" />}
            error={!!error}
            outlineStyle={{ borderRadius: 12 }}
            autoFocus
          />
          <HelperText type={error ? "error" : "info"} visible>
            {error || (pct > 0 ? `${pct}% above MSP — a better price wins the farmer faster.` : `Minimum ${formatINR(msp)} (MSP)`)}
          </HelperText>
        </View>
      )}
      <View style={styles.total}>
        <Text variant="bodyMedium" style={{ color: colors.primaryDark }}>
          Total payable to farmer
        </Text>
        <Text variant="headlineSmall" style={{ fontWeight: "800", color: colors.primaryDark }}>
          {formatINR(total)}
        </Text>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  facts: { flexDirection: "row", gap: 32 },
  note: { flexDirection: "row", gap: 10, alignItems: "center", padding: 12, borderRadius: 12, backgroundColor: colors.infoSoft },
  total: { padding: 14, borderRadius: 14, backgroundColor: colors.primarySoft, gap: 2 },
});

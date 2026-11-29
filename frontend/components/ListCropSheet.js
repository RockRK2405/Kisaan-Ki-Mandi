import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Button, HelperText, Icon, Searchbar, SegmentedButtons, Text, TextInput } from "react-native-paper";
import { actions, useCrops } from "../lib/data";
import { errorMessage, fieldErrors } from "../lib/api";
import { formatINR, formatQtl } from "../lib/format";
import { colors } from "../lib/theme";
import { cropIcon } from "./cards";
import Sheet from "./Sheet";
import { ErrorBanner } from "./ui";

export default function ListCropSheet({ visible, onDismiss, onCreated }) {
  const { crops } = useCrops();
  const [query, setQuery] = useState("");
  const [crop, setCrop] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [buyer, setBuyer] = useState("b");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setQuery("");
      setCrop(null);
      setQuantity("");
      setBuyer("b");
      setErrors({});
    }
  }, [visible]);

  const filtered = useMemo(
    () => crops.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())),
    [crops, query]
  );
  const qty = parseInt(quantity, 10) || 0;

  const submit = async () => {
    const errs = {};
    if (!crop) errs.name = "Choose the crop you want to sell.";
    if (!qty || qty <= 0) errs.quantity = "Enter the quantity in quintals.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const listing = await actions.createListing({ name: crop.name, quantity: qty, dealer_type: buyer });
      onCreated?.(listing);
    } catch (e) {
      setErrors({ ...fieldErrors(e), form: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      visible={visible}
      onDismiss={onDismiss}
      title="Sell your crop"
      subtitle="Dealers in your mandi will see this and send offers."
      footer={
        <>
          <Button onPress={onDismiss}>Cancel</Button>
          <Button mode="contained" icon="storefront-outline" onPress={submit} loading={saving} disabled={saving}>
            List for sale
          </Button>
        </>
      }
    >
      <ErrorBanner message={errors.form && !errors.name && !errors.quantity ? errors.form : null} />
      <View style={{ gap: 8 }}>
        <Text variant="labelLarge">1. Crop</Text>
        <Searchbar
          placeholder="Search crops"
          value={query}
          onChangeText={setQuery}
          style={styles.search}
          inputStyle={{ minHeight: 44 }}
        />
        <View style={styles.cropGrid}>
          {filtered.map((c) => {
            const active = crop?.id === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => setCrop(c)}
                style={[styles.cropTile, active && styles.cropTileActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Icon source={cropIcon(c.name)} size={20} color={active ? "#fff" : colors.primary} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="labelLarge" numberOfLines={1} style={{ color: active ? "#fff" : colors.text }}>
                    {c.name}
                  </Text>
                  <Text variant="labelSmall" style={{ color: active ? "#E6F3E8" : colors.muted }}>
                    MSP {formatINR(c.msp)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
          {!filtered.length ? (
            <Text variant="bodyMedium" style={{ color: colors.muted, padding: 8 }}>
              No crop matches “{query}”.
            </Text>
          ) : null}
        </View>
        {errors.name ? <HelperText type="error">{errors.name}</HelperText> : null}
      </View>

      <View style={{ gap: 4 }}>
        <Text variant="labelLarge">2. Quantity</Text>
        <TextInput
          mode="outlined"
          label="Quantity"
          value={quantity}
          onChangeText={(t) => setQuantity(t.replace(/[^0-9]/g, ""))}
          keyboardType="number-pad"
          right={<TextInput.Affix text="quintals" />}
          error={!!errors.quantity}
          outlineStyle={{ borderRadius: 12 }}
        />
        <HelperText type={errors.quantity ? "error" : "info"} visible>
          {errors.quantity || "1 quintal = 100 kg"}
        </HelperText>
      </View>

      <View style={{ gap: 8 }}>
        <Text variant="labelLarge">3. Who can buy?</Text>
        <SegmentedButtons
          value={buyer}
          onValueChange={setBuyer}
          buttons={[
            { value: "g", label: "Govt", icon: "bank-outline" },
            { value: "p", label: "Private", icon: "store-outline" },
            { value: "b", label: "Both", icon: "account-group-outline" },
          ]}
        />
        <Text variant="bodySmall" style={{ color: colors.muted }}>
          Government dealers buy at MSP. Private traders can offer MSP or more.
        </Text>
      </View>

      {crop && qty > 0 ? (
        <View style={styles.summary}>
          <Icon source="calculator-variant-outline" size={22} color={colors.primaryDark} />
          <View style={{ flex: 1 }}>
            <Text variant="bodyMedium" style={{ color: colors.primaryDark }}>
              {formatQtl(qty)} {crop.name} at MSP {formatINR(crop.msp)}/qtl
            </Text>
            <Text variant="titleLarge" style={{ fontWeight: "800", color: colors.primaryDark }}>
              ≈ {formatINR(qty * crop.msp)}
            </Text>
          </View>
        </View>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  search: { backgroundColor: "#F1F4EE", borderRadius: 12, elevation: 0 },
  cropGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  cropTile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    width: "48%",
    flexGrow: 1,
    minWidth: 140,
  },
  cropTileActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
});

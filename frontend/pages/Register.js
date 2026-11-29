import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Button, HelperText, Icon, SegmentedButtons, Text, TextInput } from "react-native-paper";
import { Image } from "expo-image";
import AuthLayout from "../components/AuthLayout";
import SelectField from "../components/SelectField";
import images from "../components/images";
import { ErrorBanner } from "../components/ui";
import { useAuth } from "../lib/auth";
import { errorMessage, fieldErrors } from "../lib/api";
import { INDIAN_STATES } from "../lib/format";
import { colors } from "../lib/theme";

const STEPS = ["About you", "Your role", "Account"];
const STEP_FIELDS = [
  ["username", "phone", "state", "city"],
  ["role", "dealer_type", "storage_capacity"],
  ["id", "password", "confirm"],
];

export default function Register({ navigation }) {
  const { register } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    first: "",
    last: "",
    phone: "",
    state: "",
    city: "",
    role: "",
    dealer_type: "",
    storage_capacity: "",
    id: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (s) => {
    const e = {};
    if (s === 0) {
      if (!form.first.trim()) e.first = "Enter your first name.";
      if (!form.last.trim()) e.last = "Enter your last name.";
      if (form.phone && !/^\+?\d{10,13}$/.test(form.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a valid 10-digit mobile number.";
      if (!form.state) e.state = "Select your state.";
      if (!form.city.trim()) e.city = "Enter your city or mandi.";
    }
    if (s === 1) {
      if (!form.role) e.role = "Choose whether you are a farmer or a dealer.";
      if (form.role === "dealer" && !form.dealer_type) e.dealer_type = "Choose your dealer type.";
    }
    if (s === 2) {
      if (!/^[A-Za-z0-9_-]{3,60}$/.test(form.id.trim())) e.id = "Use 3-60 letters or numbers, no spaces.";
      if (form.password.length < 6) e.password = "Use at least 6 characters.";
      if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => validate(step) && setStep((s) => s + 1);

  const submit = async () => {
    if (!validate(2)) return;
    setSaving(true);
    setFormError(null);
    try {
      await register({
        id: form.id.trim(),
        username: `${form.first.trim()} ${form.last.trim()}`,
        phone: form.phone,
        city: form.city,
        state: form.state,
        role: form.role,
        dealer_type: form.role === "dealer" ? form.dealer_type : "farmer",
        storage_capacity: form.role === "dealer" ? parseInt(form.storage_capacity, 10) || 0 : 0,
        password: form.password,
      });
    } catch (e) {
      const fe = fieldErrors(e);
      if (fe.username) fe.first = fe.username;
      setErrors(fe);
      const back = STEP_FIELDS.findIndex((fields) => fields.some((f) => fe[f]));
      if (back >= 0 && back !== 2) setStep(back);
      setFormError(Object.keys(fe).length ? null : errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle={`Step ${step + 1} of 3 · ${STEPS[step]}`}>
      <View style={styles.progress}>
        {STEPS.map((label, i) => (
          <View key={label} style={[styles.progressBar, i <= step && { backgroundColor: colors.primary }]} />
        ))}
      </View>
      <ErrorBanner message={formError} />

      {step === 0 ? (
        <>
          <View style={styles.row}>
            <Field label="First name" value={form.first} onChangeText={set("first")} error={errors.first} style={{ flex: 1 }} />
            <Field label="Last name" value={form.last} onChangeText={set("last")} error={errors.last} style={{ flex: 1 }} />
          </View>
          <Field label="Mobile number (optional)" value={form.phone} onChangeText={set("phone")} keyboardType="phone-pad" icon="phone-outline" error={errors.phone} />
          <SelectField label="State" value={form.state} options={INDIAN_STATES} onChange={set("state")} error={errors.state} icon="map-outline" />
          <Field label="City / Mandi" value={form.city} onChangeText={set("city")} icon="map-marker-outline" error={errors.city} />
        </>
      ) : null}

      {step === 1 ? (
        <>
          <Text variant="titleMedium" style={{ fontWeight: "700" }}>
            Who are you?
          </Text>
          <View style={styles.row}>
            <RoleCard title="Farmer" text="I grow and sell crops" image={images.farmer} imageStyle={{ width: 44, height: 84 }} active={form.role === "farmer"} onPress={() => set("role")("farmer")} />
            <RoleCard title="Dealer" text="I buy crops from farmers" image={images.market} imageStyle={{ width: 92, height: 80 }} active={form.role === "dealer"} onPress={() => set("role")("dealer")} />
          </View>
          {errors.role ? <HelperText type="error">{errors.role}</HelperText> : null}
          {form.role === "dealer" ? (
            <>
              <Text variant="labelLarge" style={{ marginTop: 4 }}>
                Dealer type
              </Text>
              <SegmentedButtons
                value={form.dealer_type}
                onValueChange={set("dealer_type")}
                buttons={[
                  { value: "govt", label: "Government", icon: "bank-outline" },
                  { value: "private", label: "Private trader", icon: "store-outline" },
                ]}
              />
              <HelperText type={errors.dealer_type ? "error" : "info"} visible>
                {errors.dealer_type || "Government dealers (FCI / state agencies) procure at MSP."}
              </HelperText>
              <Field
                label="Storage capacity (optional)"
                value={form.storage_capacity}
                onChangeText={(t) => set("storage_capacity")(t.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                icon="warehouse"
                affix="quintals"
              />
            </>
          ) : null}
        </>
      ) : null}

      {step === 2 ? (
        <>
          <Field
            label={form.role === "dealer" ? "Choose a Dealer ID" : "Choose a Kisaan ID"}
            value={form.id}
            onChangeText={set("id")}
            autoCapitalize="characters"
            icon="card-account-details-outline"
            error={errors.id}
            hint="You'll use this ID to log in."
          />
          <Field
            label="Password"
            value={form.password}
            onChangeText={set("password")}
            secureTextEntry={!showPwd}
            icon="lock-outline"
            right={<TextInput.Icon icon={showPwd ? "eye-off-outline" : "eye-outline"} onPress={() => setShowPwd((s) => !s)} />}
            error={errors.password}
          />
          <Field label="Confirm password" value={form.confirm} onChangeText={set("confirm")} secureTextEntry={!showPwd} icon="lock-check-outline" error={errors.confirm} onSubmitEditing={submit} />
        </>
      ) : null}

      <View style={styles.actions}>
        {step > 0 ? (
          <Button mode="outlined" onPress={() => setStep((s) => s - 1)} icon="arrow-left" style={{ flex: 1 }} contentStyle={{ height: 48 }}>
            Back
          </Button>
        ) : null}
        {step < 2 ? (
          <Button mode="contained" onPress={next} icon="arrow-right" contentStyle={{ height: 48, flexDirection: "row-reverse" }} style={{ flex: 2 }}>
            Continue
          </Button>
        ) : (
          <Button mode="contained" onPress={submit} loading={saving} disabled={saving} icon="check" contentStyle={{ height: 48 }} style={{ flex: 2 }}>
            Create account
          </Button>
        )}
      </View>
      <View style={styles.switch}>
        <Text variant="bodyMedium" style={{ color: colors.muted }}>
          Already have an account?
        </Text>
        <Button compact onPress={() => navigation.navigate("login")}>
          Log in
        </Button>
      </View>
    </AuthLayout>
  );
}

function Field({ label, error, hint, icon, affix, style, right, ...props }) {
  return (
    <View style={style}>
      <TextInput
        mode="outlined"
        label={label}
        error={!!error}
        left={icon ? <TextInput.Icon icon={icon} /> : undefined}
        right={right || (affix ? <TextInput.Affix text={affix} /> : undefined)}
        outlineStyle={{ borderRadius: 12 }}
        {...props}
      />
      {error || hint ? (
        <HelperText type={error ? "error" : "info"} visible>
          {error || hint}
        </HelperText>
      ) : null}
    </View>
  );
}

function RoleCard({ title, text, image, imageStyle, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.role, active && styles.roleActive]} accessibilityRole="radio" accessibilityState={{ checked: active }}>
      {active ? (
        <View style={styles.check}>
          <Icon source="check" size={14} color="#fff" />
        </View>
      ) : null}
      <View style={styles.roleArt}>
        <Image source={image} style={imageStyle} contentFit="contain" />
      </View>
      <Text variant="titleMedium" style={{ fontWeight: "800" }}>
        {title}
      </Text>
      <Text variant="bodySmall" style={{ color: colors.muted, textAlign: "center" }}>
        {text}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: "row", gap: 6, marginBottom: 4 },
  progressBar: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.border },
  row: { flexDirection: "row", gap: 12 },
  actions: { flexDirection: "row", gap: 10, marginTop: 4 },
  switch: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap" },
  role: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    padding: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: "#FAFBF8",
  },
  roleActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  roleArt: { height: 92, justifyContent: "flex-end", alignItems: "center", marginBottom: 6 },
  check: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});

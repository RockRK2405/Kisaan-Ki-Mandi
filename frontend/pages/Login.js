import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Chip, Divider, HelperText, Text, TextInput } from "react-native-paper";
import AuthLayout from "../components/AuthLayout";
import { ErrorBanner } from "../components/ui";
import { useAuth } from "../lib/auth";
import { errorMessage } from "../lib/api";
import { useHealth } from "../lib/data";
import { colors } from "../lib/theme";

const DEMOS = [
  { label: "Farmer", icon: "sprout", id: "KISAAN001", password: "kisaan123" },
  { label: "Govt dealer", icon: "bank-outline", id: "FCI001", password: "dealer123" },
  { label: "Private trader", icon: "store-outline", id: "TRADER001", password: "dealer123" },
];

export default function Login({ navigation }) {
  const { login } = useAuth();
  const health = useHealth();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState(null);
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (creds) => {
    const uid = creds?.id ?? id;
    const pwd = creds?.password ?? password;
    setTouched(true);
    if (!uid.trim() || !pwd) return;
    setLoading(true);
    setError(null);
    try {
      await login(uid, pwd);
    } catch (e) {
      setError(errorMessage(e));
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in with your Kisaan ID or Dealer ID.">
      <ErrorBanner message={error} />
      <TextInput
        mode="outlined"
        label="Kisaan ID / Dealer ID"
        value={id}
        onChangeText={setId}
        autoCapitalize="characters"
        autoCorrect={false}
        left={<TextInput.Icon icon="card-account-details-outline" />}
        error={touched && !id.trim()}
        outlineStyle={{ borderRadius: 12 }}
        returnKeyType="next"
      />
      <TextInput
        mode="outlined"
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!show}
        left={<TextInput.Icon icon="lock-outline" />}
        right={<TextInput.Icon icon={show ? "eye-off-outline" : "eye-outline"} onPress={() => setShow((s) => !s)} />}
        error={touched && !password}
        outlineStyle={{ borderRadius: 12 }}
        onSubmitEditing={() => submit()}
        returnKeyType="go"
      />
      {touched && (!id.trim() || !password) ? <HelperText type="error">Enter your ID and password.</HelperText> : null}
      <Button mode="contained" onPress={() => submit()} loading={loading} disabled={loading} contentStyle={{ height: 50 }} labelStyle={{ fontSize: 16 }}>
        Log in
      </Button>
      <View style={styles.switch}>
        <Text variant="bodyMedium" style={{ color: colors.muted }}>
          New to Kisaan ki Mandi?
        </Text>
        <Button compact onPress={() => navigation.navigate("register")}>
          Create an account
        </Button>
      </View>

      {health?.demo ? (
        <View style={{ gap: 10 }}>
          <View style={styles.dividerRow}>
            <Divider style={{ flex: 1 }} />
            <Text variant="labelMedium" style={{ color: colors.subtle }}>
              OR TRY A DEMO ACCOUNT
            </Text>
            <Divider style={{ flex: 1 }} />
          </View>
          <View style={styles.demos}>
            {DEMOS.map((d) => (
              <Chip
                key={d.id}
                icon={d.icon}
                onPress={() => {
                  setId(d.id);
                  setPassword(d.password);
                  submit(d);
                }}
                disabled={loading}
                style={styles.demoChip}
              >
                {d.label}
              </Chip>
            ))}
          </View>
        </View>
      ) : null}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  switch: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  demos: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  demoChip: { backgroundColor: colors.primarySoft },
});

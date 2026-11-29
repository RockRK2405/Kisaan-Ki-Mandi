import React, { useEffect, useState } from "react";
import { Button, HelperText, TextInput } from "react-native-paper";
import { useAuth } from "../lib/auth";
import { errorMessage, fieldErrors } from "../lib/api";
import { INDIAN_STATES } from "../lib/format";
import SelectField from "./SelectField";
import Sheet from "./Sheet";
import { ErrorBanner } from "./ui";

export default function ProfileSheet({ visible, onDismiss, onSaved }) {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible && user) {
      setForm({
        username: user.username || "",
        phone: user.phone || "",
        city: user.city || "",
        state: user.state || "",
        storage_capacity: String(user.storage_capacity || ""),
      });
      setErrors({});
    }
  }, [visible, user]);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const isDealer = user?.role === "dealer";

  const save = async () => {
    setSaving(true);
    try {
      const payload = { username: form.username, phone: form.phone, city: form.city, state: form.state };
      if (isDealer) payload.storage_capacity = parseInt(form.storage_capacity, 10) || 0;
      await updateProfile(payload);
      onSaved?.();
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
      title="Edit profile"
      width={460}
      footer={
        <>
          <Button onPress={onDismiss}>Cancel</Button>
          <Button mode="contained" onPress={save} loading={saving} disabled={saving}>
            Save
          </Button>
        </>
      }
    >
      <ErrorBanner message={Object.keys(errors).length > 1 ? null : errors.form} />
      <TextInput mode="outlined" label="Full name" value={form.username} onChangeText={set("username")} error={!!errors.username} outlineStyle={{ borderRadius: 12 }} />
      {errors.username ? <HelperText type="error">{errors.username}</HelperText> : null}
      <TextInput mode="outlined" label="Mobile number" value={form.phone} onChangeText={set("phone")} keyboardType="phone-pad" error={!!errors.phone} outlineStyle={{ borderRadius: 12 }} />
      {errors.phone ? <HelperText type="error">{errors.phone}</HelperText> : null}
      <SelectField label="State" value={form.state} options={INDIAN_STATES} onChange={set("state")} error={errors.state} />
      <TextInput mode="outlined" label="City / Mandi" value={form.city} onChangeText={set("city")} error={!!errors.city} outlineStyle={{ borderRadius: 12 }} />
      {isDealer ? (
        <TextInput
          mode="outlined"
          label="Storage capacity"
          value={form.storage_capacity}
          onChangeText={(t) => set("storage_capacity")(t.replace(/[^0-9]/g, ""))}
          keyboardType="number-pad"
          right={<TextInput.Affix text="quintals" />}
          outlineStyle={{ borderRadius: 12 }}
        />
      ) : null}
    </Sheet>
  );
}

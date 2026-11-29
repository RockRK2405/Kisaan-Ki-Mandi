import React, { useState } from "react";
import { Button, Text } from "react-native-paper";
import { colors } from "../lib/theme";
import Sheet from "./Sheet";

/** Generic confirmation dialog. `confirm` = { title, message, action, danger, onConfirm }. */
export default function ConfirmSheet({ confirm, onDismiss }) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await confirm.onConfirm();
    } finally {
      setBusy(false);
      onDismiss();
    }
  };
  return (
    <Sheet
      visible={!!confirm}
      onDismiss={onDismiss}
      title={confirm?.title}
      width={440}
      footer={
        <>
          <Button onPress={onDismiss} disabled={busy}>
            Cancel
          </Button>
          <Button
            mode="contained"
            buttonColor={confirm?.danger ? colors.danger : colors.primary}
            onPress={run}
            loading={busy}
            disabled={busy}
          >
            {confirm?.action || "Confirm"}
          </Button>
        </>
      }
    >
      <Text variant="bodyLarge" style={{ color: colors.muted }}>
        {confirm?.message}
      </Text>
    </Sheet>
  );
}

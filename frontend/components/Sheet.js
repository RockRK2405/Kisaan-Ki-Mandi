import React from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { IconButton, Modal, Portal, Text } from "react-native-paper";
import { colors } from "../lib/theme";

/** Centered modal card with a title, scrollable body and footer actions. */
export default function Sheet({ visible, onDismiss, title, subtitle, children, footer, width = 520 }) {
  const { height } = useWindowDimensions();
  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={[styles.box, { maxWidth: width, maxHeight: height - 48 }]}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Text variant="titleLarge" style={{ fontWeight: "700" }}>
              {title}
            </Text>
            {subtitle ? (
              <Text variant="bodyMedium" style={{ color: colors.muted, marginTop: 2 }}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          <IconButton icon="close" onPress={onDismiss} accessibilityLabel="Close" style={{ margin: -4 }} />
        </View>
        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginHorizontal: 16,
    alignSelf: "center",
    width: "92%",
    overflow: "hidden",
  },
  head: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8, gap: 8 },
  body: { paddingHorizontal: 20, paddingBottom: 12, gap: 14 },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: "#FAFBF8",
  },
});

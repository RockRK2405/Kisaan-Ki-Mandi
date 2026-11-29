import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Avatar, Divider, IconButton, Menu, Text, TouchableRipple } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../lib/auth";
import { DEALER_TYPES, initials } from "../lib/format";
import { colors } from "../lib/theme";
import Logo from "./Logo";
import { MAX_WIDTH, useLayout } from "./ui";

export default function AppHeader({ onRefresh, onEditProfile }) {
  const { user, logout } = useAuth();
  const { isMedium } = useLayout();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const roleLabel = user?.role === "dealer" ? DEALER_TYPES[user.dealer_type]?.label || "Dealer" : "Farmer";

  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.inner}>
        <Logo height={isMedium ? 46 : 38} />
        <View style={{ flex: 1 }} />
        {onRefresh ? <IconButton icon="refresh" onPress={onRefresh} accessibilityLabel="Refresh" /> : null}
        <Menu
          visible={open}
          onDismiss={() => setOpen(false)}
          anchorPosition="bottom"
          contentStyle={{ backgroundColor: colors.surface }}
          anchor={
            <TouchableRipple onPress={() => setOpen(true)} style={styles.userBtn} borderless accessibilityLabel="Account menu">
              <View style={styles.userRow}>
                <Avatar.Text size={36} label={initials(user?.display_name || user?.username)} style={{ backgroundColor: colors.primary }} color="#fff" />
                {isMedium ? (
                  <View style={{ maxWidth: 200 }}>
                    <Text variant="labelLarge" numberOfLines={1} style={{ fontWeight: "700" }}>
                      {user?.display_name || user?.username}
                    </Text>
                    <Text variant="bodySmall" numberOfLines={1} style={{ color: colors.muted }}>
                      {roleLabel} · {user?.id}
                    </Text>
                  </View>
                ) : null}
                <IconButton icon="chevron-down" size={18} style={{ margin: 0 }} />
              </View>
            </TouchableRipple>
          }
        >
          <View style={{ paddingHorizontal: 16, paddingVertical: 8, maxWidth: 260 }}>
            <Text variant="titleSmall" numberOfLines={1}>{user?.display_name}</Text>
            <Text variant="bodySmall" style={{ color: colors.muted }}>
              {roleLabel} · {user?.city}, {user?.state}
            </Text>
          </View>
          <Divider />
          {onEditProfile ? (
            <Menu.Item
              leadingIcon="account-edit-outline"
              onPress={() => {
                setOpen(false);
                onEditProfile();
              }}
              title="Edit profile"
            />
          ) : null}
          <Menu.Item
            leadingIcon="logout"
            onPress={() => {
              setOpen(false);
              logout();
            }}
            title="Log out"
          />
        </Menu>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border, zIndex: 10 },
  inner: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 12,
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  userBtn: { borderRadius: 999, paddingLeft: 4 },
  userRow: { flexDirection: "row", alignItems: "center", gap: 8 },
});

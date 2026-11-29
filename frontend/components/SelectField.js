import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { HelperText, Menu, TextInput, TouchableRipple } from "react-native-paper";
import { colors } from "../lib/theme";

/** A read-only text input that opens a menu of options. */
export default function SelectField({ label, value, options, onChange, error, icon, placeholder }) {
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState(280);
  const [filter, setFilter] = useState("");
  const searchable = options.length > 10;
  const shown = filter
    ? options.filter((o) => String(o.label ?? o).toLowerCase().includes(filter.trim().toLowerCase()))
    : options;
  const selected = options.find((o) => (o.value ?? o) === value);
  const display = selected ? selected.label ?? selected : "";
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Menu
        visible={open}
        onDismiss={() => {
          setOpen(false);
          setFilter("");
        }}
        anchorPosition="bottom"
        contentStyle={{ width, maxHeight: 320, backgroundColor: colors.surface }}
        anchor={
          <TouchableRipple onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={label}>
            <View pointerEvents="none">
              <TextInput
                mode="outlined"
                label={label}
                value={display}
                placeholder={placeholder}
                editable={false}
                error={!!error}
                left={icon ? <TextInput.Icon icon={icon} /> : undefined}
                right={<TextInput.Icon icon={open ? "chevron-up" : "chevron-down"} />}
                outlineStyle={{ borderRadius: 12 }}
              />
            </View>
          </TouchableRipple>
        }
      >
        {searchable ? (
          <View style={{ paddingHorizontal: 8, paddingBottom: 4 }}>
            <TextInput
              dense
              mode="outlined"
              placeholder="Type to search"
              value={filter}
              onChangeText={setFilter}
              autoFocus
              left={<TextInput.Icon icon="magnify" />}
              outlineStyle={{ borderRadius: 10 }}
            />
          </View>
        ) : null}
        <ScrollView style={{ maxHeight: 260 }} keyboardShouldPersistTaps="handled">
          {shown.map((o) => {
            const v = o.value ?? o;
            return (
              <Menu.Item
                key={v}
                title={o.label ?? o}
                onPress={() => {
                  onChange(v);
                  setOpen(false);
                  setFilter("");
                }}
                trailingIcon={v === value ? "check" : undefined}
                style={{ maxWidth: width }}
                contentStyle={{ maxWidth: width - 48 }}
              />
            );
          })}
        </ScrollView>
      </Menu>
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </View>
  );
}

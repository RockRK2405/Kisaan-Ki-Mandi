import React, { createContext, useCallback, useContext, useState } from "react";
import { Snackbar } from "react-native-paper";
import { colors } from "./theme";

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((message, type = "success") => setToast({ message, type, key: Date.now() }), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <Snackbar
        key={toast?.key}
        visible={!!toast}
        onDismiss={() => setToast(null)}
        duration={3500}
        action={{ label: "OK", textColor: "#fff", onPress: () => setToast(null) }}
        style={{
          backgroundColor: toast?.type === "error" ? colors.danger : colors.primaryDark,
          maxWidth: 560,
          alignSelf: "center",
          width: "92%",
        }}
        wrapperStyle={{ alignItems: "center" }}
      >
        {toast?.message}
      </Snackbar>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

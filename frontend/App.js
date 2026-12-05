import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SWRConfig } from "swr";
import { AuthProvider, useAuth } from "./lib/auth";
import { theme } from "./lib/theme";
import { ToastProvider } from "./lib/toast";
import { DealerDashboard, FarmerDashboard, Login, Register, Splash, Welcome } from "./pages";

const Stack = createNativeStackNavigator();

const linking = {
  prefixes: [],
  config: {
    screens: {
      welcome: "",
      login: "login",
      register: "register",
      farmer: "farmer",
      dealer: "dealer",
    },
  },
};

const navTheme = {
  dark: false,
  colors: {
    primary: theme.colors.primary,
    background: theme.colors.background,
    card: theme.colors.surface,
    text: theme.colors.onSurface,
    border: theme.colors.outlineVariant,
    notification: theme.colors.secondary,
  },
};

function Routes() {
  const { status, user } = useAuth();
  if (status === "loading") return <Splash />;
  return (
    // A fresh SWR cache per signed-in user so data never leaks between accounts.
    <SWRConfig key={user?.id || "anon"} value={{ provider: () => new Map(), shouldRetryOnError: false }}>
      <NavigationContainer
        linking={linking}
        theme={navTheme}
        documentTitle={{ formatter: (options) => (options?.title ? `${options.title} · Kisaan ki Mandi` : "Kisaan ki Mandi") }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false, animation: "fade" }}>
          {status === "signedIn" ? (
            user?.role === "dealer" ? (
              <Stack.Screen name="dealer" component={DealerDashboard} options={{ title: "Dealer dashboard" }} />
            ) : (
              <Stack.Screen name="farmer" component={FarmerDashboard} options={{ title: "Farmer dashboard" }} />
            )
          ) : (
            <>
              <Stack.Screen name="welcome" component={Welcome} options={{ title: "Fair prices for every harvest" }} />
              <Stack.Screen name="login" component={Login} options={{ title: "Log in" }} />
              <Stack.Screen name="register" component={Register} options={{ title: "Create account" }} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SWRConfig>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <ToastProvider>
          <AuthProvider>
            <StatusBar style="dark" />
            <Routes />
          </AuthProvider>
        </ToastProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

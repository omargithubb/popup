import { Tabs } from "expo-router";
import { useColorScheme } from "react-native";
import {
  Home,
  BarChart3,
  User,
  Compass,
  MapPin,
  Settings,
} from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";
import { useAuth } from "@/utils/auth/useAuth";

const ADMIN_EMAIL = "ogonza46@calpoly.edu";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  const { isReady, auth } = useAuth();
  const signedInEmailRaw =
    typeof auth?.user?.email === "string" ? auth.user.email : "";
  const signedInEmail = signedInEmailRaw.trim().toLowerCase();

  // Fast-path: if the signed-in email matches the admin email, show the Admin tab immediately.
  const isAdminEmail = isReady && !!auth && signedInEmail === ADMIN_EMAIL;

  // Canonical check: ask the backend for the user's role (admin/user).
  // We keep this query light, and we default to hiding the Admin tab unless we know you're an admin.
  const { data: meData } = useQuery({
    queryKey: ["auth-me"],
    enabled: isReady && !!auth,
    queryFn: async () => {
      const res = await fetchWithSession("/api/auth/me");
      if (!res.ok) {
        // Treat as not-admin; don't throw to avoid noisy red screens in layout.
        return null;
      }
      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });

  const isAdminByRole = !!meData?.user && meData.user.role === "admin";
  const showAdminTab = isAdminEmail || isAdminByRole;

  const colors = {
    background: colorScheme === "dark" ? "#121212" : "white",
    tabBarBackground: colorScheme === "dark" ? "#1E1E1E" : "white",
    border: colorScheme === "dark" ? "#333333" : "#E5E7EB",
    accent: "#FF415B",
    tabBarActiveTint: "#FF415B",
    tabBarInactiveTint:
      colorScheme === "dark" ? "rgba(255, 255, 255, 0.4)" : "#6B6B6B",
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBarBackground,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarActiveTintColor: colors.tabBarActiveTint,
        tabBarInactiveTintColor: colors.tabBarInactiveTint,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <Home color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="results"
        options={{
          title: "Results",
          tabBarIcon: ({ color, size }) => (
            <BarChart3 color={color} size={28} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: "Discover",
          tabBarIcon: ({ color, size }) => <Compass color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="local"
        options={{
          title: "Local",
          tabBarIcon: ({ color, size }) => <MapPin color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <User color={color} size={28} />,
        }}
      />
      {showAdminTab ? (
        // <Tabs.Screen
        //   name="admin"
        //   options={{
        //     title: "Admin",
        //     tabBarIcon: ({ color, size }) => (
        //       <Settings color={color} size={28} />
        //     ),
        //   }}
        // />
        <Tabs.Screen
  name="admin"
  options={{
    title: "Admin",
    href: showAdminTab ? undefined : null,
    tabBarIcon: ({ color, size }) => (
      <Settings color={color} size={28} />
    ),
  }}
/>
      ) : null}
    </Tabs>
  );
}

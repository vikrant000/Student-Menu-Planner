import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/lib/auth";
import { useMealPlan } from "@/context/MealPlanContext";
import { useColors } from "@/hooks/useColors";
import { useNotifications } from "@/hooks/useNotifications";
import {
  DIETARY_RESTRICTIONS,
  DietaryRestriction,
} from "@/types";

const SAGE = "#4a7c59";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { preferences, updatePreferences } = useMealPlan();
  const { user, logout } = useAuth();
  const { enabled: notifEnabled, toggle: toggleNotifications } = useNotifications();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const toggleRestriction = (restriction: DietaryRestriction) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const current = preferences.dietaryRestrictions;
    const next = current.includes(restriction)
      ? current.filter((r) => r !== restriction)
      : [...current, restriction];
    updatePreferences({ dietaryRestrictions: next });
  };

  const adjustServings = (delta: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = Math.max(1, Math.min(6, preferences.servings + delta));
    updatePreferences({ servings: next });
  };

  const adjustBudget = (delta: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = Math.max(20, Math.min(200, preferences.budget + delta));
    updatePreferences({ budget: next });
  };

  const adjustPrepTime = (delta: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = Math.max(5, Math.min(60, preferences.maxPrepTime + delta));
    updatePreferences({ maxPrepTime: next });
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      logout();
      return;
    }
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: logout },
    ]);
  };

  const handleNotifToggle = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleNotifications();
  };

  const displayName =
    user
      ? [user.firstName, user.lastName].filter(Boolean).join(" ") || "Foodie"
      : "Foodie";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.background,
            paddingTop: topPadding + 12,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Your account &amp; preferences
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.avatarWrap}>
            {user?.profileImageUrl ? (
              <Image source={{ uri: user.profileImageUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarFallback, { backgroundColor: SAGE }]}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            )}
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.foreground }]}>{displayName}</Text>
            {user?.email ? (
              <Text style={[styles.profileEmail, { color: colors.mutedForeground }]} numberOfLines={1}>
                {user.email}
              </Text>
            ) : null}
          </View>
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutBtn,
              { backgroundColor: colors.muted, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="log-out" size={16} color={colors.foreground} />
          </Pressable>
        </View>

        {/* Notifications */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Notifications</Text>
          <View style={styles.notifRow}>
            <View style={styles.notifTextWrap}>
              <Text style={[styles.notifLabel, { color: colors.foreground }]}>Daily meal reminder</Text>
              <Text style={[styles.notifDesc, { color: colors.mutedForeground }]}>
                {Platform.OS === "web"
                  ? "Available on mobile devices"
                  : notifEnabled
                  ? "Reminds you at 8:00 AM every day"
                  : "Get reminded to check your plan"}
              </Text>
            </View>
            <Switch
              value={notifEnabled}
              onValueChange={handleNotifToggle}
              disabled={Platform.OS === "web"}
              trackColor={{ false: colors.border, true: `${SAGE}80` }}
              thumbColor={notifEnabled ? SAGE : colors.mutedForeground}
            />
          </View>
        </View>

        {/* Dietary Restrictions */}
        <SectionCard title="Dietary Restrictions" colors={colors}>
          <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
            Meals will be filtered to match your preferences when possible
          </Text>
          <View style={styles.chipGrid}>
            {DIETARY_RESTRICTIONS.map((restriction) => {
              const isActive = preferences.dietaryRestrictions.includes(restriction);
              return (
                <Pressable
                  key={restriction}
                  onPress={() => toggleRestriction(restriction)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isActive ? colors.primary : colors.muted,
                      borderColor: isActive ? colors.primary : colors.border,
                    },
                  ]}
                >
                  {isActive && (
                    <Feather name="check" size={12} color={colors.primaryForeground} />
                  )}
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: isActive ? colors.primaryForeground : colors.foreground,
                        fontFamily: isActive ? "Inter_600SemiBold" : "Inter_400Regular",
                      },
                    ]}
                  >
                    {restriction}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SectionCard>

        {/* Servings */}
        <SectionCard title="Servings" colors={colors}>
          <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
            How many people are you cooking for?
          </Text>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => adjustServings(-1)}
              style={[styles.stepBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
              disabled={preferences.servings <= 1}
            >
              <Feather name="minus" size={18} color={preferences.servings <= 1 ? colors.border : colors.foreground} />
            </Pressable>
            <View style={styles.stepValueWrap}>
              <Text style={[styles.stepValue, { color: colors.foreground }]}>
                {preferences.servings}
              </Text>
              <Text style={[styles.stepUnit, { color: colors.mutedForeground }]}>
                {preferences.servings === 1 ? "person" : "people"}
              </Text>
            </View>
            <Pressable
              onPress={() => adjustServings(1)}
              style={[styles.stepBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
              disabled={preferences.servings >= 6}
            >
              <Feather name="plus" size={18} color={preferences.servings >= 6 ? colors.border : colors.foreground} />
            </Pressable>
          </View>
        </SectionCard>

        {/* Weekly Budget */}
        <SectionCard title="Weekly Budget" colors={colors}>
          <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
            Target grocery spending per week
          </Text>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => adjustBudget(-10)}
              style={[styles.stepBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
              disabled={preferences.budget <= 20}
            >
              <Feather name="minus" size={18} color={preferences.budget <= 20 ? colors.border : colors.foreground} />
            </Pressable>
            <View style={styles.stepValueWrap}>
              <Text style={[styles.stepValue, { color: colors.foreground }]}>
                ${preferences.budget}
              </Text>
              <Text style={[styles.stepUnit, { color: colors.mutedForeground }]}>per week</Text>
            </View>
            <Pressable
              onPress={() => adjustBudget(10)}
              style={[styles.stepBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
              disabled={preferences.budget >= 200}
            >
              <Feather name="plus" size={18} color={preferences.budget >= 200 ? colors.border : colors.foreground} />
            </Pressable>
          </View>
        </SectionCard>

        {/* Max Prep Time */}
        <SectionCard title="Max Prep Time" colors={colors}>
          <Text style={[styles.cardDesc, { color: colors.mutedForeground }]}>
            Maximum time you want to spend cooking per meal
          </Text>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => adjustPrepTime(-5)}
              style={[styles.stepBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
              disabled={preferences.maxPrepTime <= 5}
            >
              <Feather name="minus" size={18} color={preferences.maxPrepTime <= 5 ? colors.border : colors.foreground} />
            </Pressable>
            <View style={styles.stepValueWrap}>
              <Text style={[styles.stepValue, { color: colors.foreground }]}>
                {preferences.maxPrepTime}
              </Text>
              <Text style={[styles.stepUnit, { color: colors.mutedForeground }]}>minutes</Text>
            </View>
            <Pressable
              onPress={() => adjustPrepTime(5)}
              style={[styles.stepBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
              disabled={preferences.maxPrepTime >= 60}
            >
              <Feather name="plus" size={18} color={preferences.maxPrepTime >= 60 ? colors.border : colors.foreground} />
            </Pressable>
          </View>
        </SectionCard>

        <View style={[styles.aboutCard, { backgroundColor: colors.secondary }]}>
          <Feather name="info" size={14} color={colors.primary} />
          <Text style={[styles.aboutText, { color: colors.primary }]}>
            Regenerate your weekly plan after changing preferences to apply your new settings.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function SectionCard({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.foreground }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  content: {
    padding: 16,
    gap: 12,
  },
  profileCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarWrap: {
    flexShrink: 0,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  avatarFallback: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "#fff",
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  profileEmail: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  logoutBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  card: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  cardDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notifTextWrap: {
    flex: 1,
    gap: 2,
  },
  notifLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
  notifDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 17,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepValueWrap: {
    alignItems: "center",
    minWidth: 80,
  },
  stepValue: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  stepUnit: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  aboutCard: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    alignItems: "flex-start",
  },
  aboutText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
});

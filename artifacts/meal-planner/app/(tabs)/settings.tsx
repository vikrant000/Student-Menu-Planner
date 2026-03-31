import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useMealPlan } from "@/context/MealPlanContext";
import { useColors } from "@/hooks/useColors";
import {
  DIETARY_RESTRICTIONS,
  DietaryRestriction,
} from "@/types";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { preferences, updatePreferences } = useMealPlan();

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
        <Text style={[styles.title, { color: colors.foreground }]}>Preferences</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Customize your meal planning
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84 },
        ]}
        showsVerticalScrollIndicator={false}
      >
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

        {/* About */}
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

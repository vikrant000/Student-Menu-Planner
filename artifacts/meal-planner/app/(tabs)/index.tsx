import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MealCard } from "@/components/MealCard";
import { MealDetailSheet } from "@/components/MealDetailSheet";
import { useMealPlan } from "@/context/MealPlanContext";
import { useColors } from "@/hooks/useColors";
import { DAYS_OF_WEEK, DayOfWeek, Meal, MEAL_TYPES } from "@/types";

const DAY_ABBR: Record<DayOfWeek, string> = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { weeklyPlan, isLoading, generateWeeklyPlan, getTotalCost, getTotalCalories } =
    useMealPlan();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>("Monday");
  const [detailMeal, setDetailMeal] = useState<Meal | null>(null);

  const hasPlan = Object.keys(weeklyPlan).length > 0;
  const totalCost = getTotalCost();
  const totalCal = getTotalCalories();

  const handleGenerate = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    generateWeeklyPlan();
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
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
        <View>
          <Text style={[styles.appTitle, { color: colors.primary }]}>FreshWeek</Text>
          <Text style={[styles.appSubtitle, { color: colors.mutedForeground }]}>
            Your weekly meal plan
          </Text>
        </View>
        <Pressable
          onPress={handleGenerate}
          style={[styles.generateBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="refresh-cw" size={16} color={colors.primaryForeground} />
          <Text style={[styles.generateBtnText, { color: colors.primaryForeground }]}>
            {hasPlan ? "Regenerate" : "Generate Plan"}
          </Text>
        </Pressable>
      </View>

      {!hasPlan ? (
        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.secondary }]}>
            <Ionicons name="restaurant-outline" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No meals planned yet
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
            Tap "Generate Plan" to create a personalized weekly meal plan in seconds
          </Text>
          <Pressable
            onPress={handleGenerate}
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons name="sparkles" size={18} color={colors.primaryForeground} />
            <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>
              Generate Weekly Plan
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* Stats Bar */}
          <View style={[styles.statsBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <View style={styles.statItem}>
              <Feather name="dollar-sign" size={14} color={colors.accent} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                ${totalCost.toFixed(0)}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                /week
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Feather name="zap" size={14} color={colors.accent} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {Math.round(totalCal / 7)}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                cal/day
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Feather name="calendar" size={14} color={colors.accent} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                21
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                meals
              </Text>
            </View>
          </View>

          {/* Day Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={[styles.dayScroll, { backgroundColor: colors.background }]}
            contentContainerStyle={styles.dayScrollContent}
          >
            {DAYS_OF_WEEK.map((day) => {
              const isSelected = day === selectedDay;
              return (
                <Pressable
                  key={day}
                  onPress={() => setSelectedDay(day)}
                  style={[
                    styles.dayTab,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayTabText,
                      {
                        color: isSelected ? colors.primaryForeground : colors.mutedForeground,
                        fontFamily: isSelected ? "Inter_700Bold" : "Inter_400Regular",
                      },
                    ]}
                  >
                    {DAY_ABBR[day]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Meals for selected day */}
          <ScrollView
            style={styles.mealsScroll}
            contentContainerStyle={[
              styles.mealsContent,
              { paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.dayTitle, { color: colors.foreground }]}>
              {selectedDay}
            </Text>
            {MEAL_TYPES.map((mealType) => (
              <MealCard
                key={mealType}
                meal={weeklyPlan[selectedDay]?.[mealType]}
                mealType={mealType}
                day={selectedDay}
                onPress={() => {
                  const meal = weeklyPlan[selectedDay]?.[mealType];
                  if (meal) setDetailMeal(meal);
                }}
              />
            ))}
          </ScrollView>
        </>
      )}

      <MealDetailSheet
        meal={detailMeal}
        visible={detailMeal !== null}
        onClose={() => setDetailMeal(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  appTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  appSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  generateBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  statsBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  statDivider: {
    width: 1,
    height: 20,
  },
  statValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  dayScroll: {
    maxHeight: 52,
  },
  dayScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  dayTab: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  dayTabText: {
    fontSize: 13,
  },
  mealsScroll: {
    flex: 1,
  },
  mealsContent: {
    padding: 16,
    gap: 12,
  },
  dayTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  emptyBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});

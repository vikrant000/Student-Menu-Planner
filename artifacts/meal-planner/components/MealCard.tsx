import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useMealPlan } from "@/context/MealPlanContext";
import { useColors } from "@/hooks/useColors";
import { DayOfWeek, Meal, MealType } from "@/types";

interface MealCardProps {
  meal: Meal | undefined;
  mealType: MealType;
  day: DayOfWeek;
  onPress?: () => void;
}

const MEAL_ICONS: Record<MealType, string> = {
  breakfast: "sunny",
  lunch: "partly-sunny",
  dinner: "moon",
};

const MEAL_COLORS: Record<string, string[]> = {
  breakfast: ["#fef3c7", "#f59e0b"],
  lunch: ["#dcfce7", "#16a34a"],
  dinner: ["#ede9fe", "#7c3aed"],
};

export function MealCard({ meal, mealType, day, onPress }: MealCardProps) {
  const colors = useColors();
  const { regenerateMeal, toggleFavorite, favorites } = useMealPlan();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const isFavorite = meal ? favorites.includes(meal.id) : false;
  const [bgLight, accent] = MEAL_COLORS[mealType];

  const handleRegenerate = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    regenerateMeal(day, mealType);
  };

  const handleFavorite = () => {
    if (!meal) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(meal.id);
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  if (!meal) {
    return (
      <View style={[styles.emptyCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
        <Ionicons name="add-circle-outline" size={20} color={colors.mutedForeground} />
        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
          No meal
        </Text>
      </View>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.card, { backgroundColor: bgLight, borderColor: `${accent}30` }]}
      >
        <View style={styles.header}>
          <View style={[styles.mealTypeBadge, { backgroundColor: `${accent}20` }]}>
            <Ionicons name={MEAL_ICONS[mealType] as any} size={12} color={accent} />
            <Text style={[styles.mealTypeText, { color: accent }]}>
              {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
            </Text>
          </View>
          <View style={styles.actions}>
            <Pressable onPress={handleFavorite} hitSlop={8} style={styles.actionBtn}>
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={16}
                color={isFavorite ? "#e74c3c" : colors.mutedForeground}
              />
            </Pressable>
            <Pressable onPress={handleRegenerate} hitSlop={8} style={styles.actionBtn}>
              <Feather name="refresh-cw" size={14} color={colors.mutedForeground} />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.mealName, { color: colors.foreground }]} numberOfLines={2}>
          {meal.name}
        </Text>

        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {meal.prepTime}m
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="zap" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {meal.calories} cal
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              ${meal.cost.toFixed(2)}
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    gap: 6,
  },
  emptyCard: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minHeight: 72,
  },
  emptyText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mealTypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  mealTypeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  actionBtn: {
    padding: 2,
  },
  mealName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 19,
  },
  meta: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});

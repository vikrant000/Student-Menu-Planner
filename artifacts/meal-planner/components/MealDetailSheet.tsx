import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useMealPlan } from "@/context/MealPlanContext";
import { useColors } from "@/hooks/useColors";
import { GroceryCategory, GROCERY_CATEGORIES, Meal } from "@/types";

interface MealDetailSheetProps {
  meal: Meal | null;
  visible: boolean;
  onClose: () => void;
}

const CATEGORY_ICONS: Record<GroceryCategory, string> = {
  Produce: "leaf",
  Proteins: "droplet",
  "Dairy & Eggs": "circle",
  "Grains & Bread": "layers",
  Pantry: "package",
  Frozen: "thermometer",
  Beverages: "coffee",
  Snacks: "star",
};

export function MealDetailSheet({ meal, visible, onClose }: MealDetailSheetProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { toggleFavorite, favorites } = useMealPlan();

  if (!meal) return null;

  const isFavorite = favorites.includes(meal.id);

  const grouped = meal.ingredients.reduce<Record<string, typeof meal.ingredients>>(
    (acc, ing) => {
      const cat = ing.category;
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(ing);
      return acc;
    },
    {}
  );

  const handleFavorite = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(meal.id);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              paddingBottom: insets.bottom + 20,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.titleRow}>
              <Text style={[styles.mealName, { color: colors.foreground }]} numberOfLines={2}>
                {meal.name}
              </Text>
              <View style={styles.headerActions}>
                <Pressable onPress={handleFavorite} hitSlop={8}>
                  <Ionicons
                    name={isFavorite ? "heart" : "heart-outline"}
                    size={22}
                    color={isFavorite ? "#e74c3c" : colors.mutedForeground}
                  />
                </Pressable>
                <Pressable onPress={onClose} hitSlop={8}>
                  <Feather name="x" size={22} color={colors.mutedForeground} />
                </Pressable>
              </View>
            </View>

            <Text style={[styles.description, { color: colors.mutedForeground }]}>
              {meal.description}
            </Text>

            <View style={styles.stats}>
              <StatBadge icon="clock" label={`${meal.prepTime} min`} colors={colors} />
              <StatBadge icon="zap" label={`${meal.calories} cal`} colors={colors} />
              <StatBadge icon="dollar-sign" label={`$${meal.cost.toFixed(2)}`} colors={colors} />
              <StatBadge icon="users" label={`${meal.servings} serving${meal.servings > 1 ? "s" : ""}`} colors={colors} />
            </View>

            {meal.tags.length > 0 && (
              <View style={styles.tags}>
                {meal.tags.map((tag) => (
                  <View
                    key={tag}
                    style={[styles.tag, { backgroundColor: colors.secondary }]}
                  >
                    <Text style={[styles.tagText, { color: colors.primary }]}>{tag}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Ingredients
            </Text>
            {GROCERY_CATEGORIES.filter((cat) => grouped[cat]).map((cat) => (
              <View key={cat} style={styles.categoryGroup}>
                <View style={styles.categoryHeader}>
                  <Feather
                    name={CATEGORY_ICONS[cat] as any}
                    size={13}
                    color={colors.primary}
                  />
                  <Text style={[styles.categoryLabel, { color: colors.primary }]}>
                    {cat}
                  </Text>
                </View>
                {grouped[cat].map((ing, idx) => (
                  <View
                    key={idx}
                    style={[styles.ingredient, { borderBottomColor: colors.border }]}
                  >
                    <Text style={[styles.ingName, { color: colors.foreground }]}>
                      {ing.name}
                    </Text>
                    <Text style={[styles.ingAmount, { color: colors.mutedForeground }]}>
                      {ing.amount} {ing.unit}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function StatBadge({
  icon,
  label,
  colors,
}: {
  icon: string;
  label: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.statBadge, { backgroundColor: colors.muted }]}>
      <Feather name={icon as any} size={12} color={colors.primary} />
      <Text style={[styles.statLabel, { color: colors.foreground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 8,
  },
  header: {
    padding: 20,
    paddingTop: 8,
    borderBottomWidth: 1,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  mealName: {
    flex: 1,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    lineHeight: 28,
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 2,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
  },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  scroll: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
  },
  categoryGroup: {
    marginBottom: 16,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  categoryLabel: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  ingredient: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  ingName: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  ingAmount: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});

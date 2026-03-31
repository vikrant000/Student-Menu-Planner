import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MealDetailSheet } from "@/components/MealDetailSheet";
import { useMealPlan } from "@/context/MealPlanContext";
import { useColors } from "@/hooks/useColors";
import { MEAL_DATABASE } from "@/data/meals";
import { Meal, MealType, MEAL_TYPES } from "@/types";

const FILTER_LABELS: Record<MealType | "all", string> = {
  all: "All",
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
};

const MEAL_EMOJIS: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
};

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { toggleFavorite, favorites } = useMealPlan();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<MealType | "all">("all");
  const [detailMeal, setDetailMeal] = useState<Meal | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const filteredMeals = useMemo(() => {
    return MEAL_DATABASE.filter((meal) => {
      const matchType = filter === "all" || meal.type === filter;
      const matchSearch =
        search.length === 0 ||
        meal.name.toLowerCase().includes(search.toLowerCase()) ||
        meal.description.toLowerCase().includes(search.toLowerCase()) ||
        meal.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
      return matchType && matchSearch;
    });
  }, [search, filter]);

  const handleFavorite = (meal: Meal) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(meal.id);
  };

  const TYPE_COLORS: Record<MealType, { bg: string; text: string }> = {
    breakfast: { bg: "#fef3c7", text: "#92400e" },
    lunch: { bg: "#dcfce7", text: "#14532d" },
    dinner: { bg: "#ede9fe", text: "#4c1d95" },
  };

  const renderMeal = ({ item: meal }: { item: Meal }) => {
    const isFav = favorites.includes(meal.id);
    const typeColor = TYPE_COLORS[meal.type];

    return (
      <Pressable
        onPress={() => setDetailMeal(meal)}
        style={[styles.mealItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={styles.mealLeft}>
          <View style={[styles.typeBadge, { backgroundColor: typeColor.bg }]}>
            <Text style={[styles.typeText, { color: typeColor.text }]}>
              {meal.type.charAt(0).toUpperCase() + meal.type.slice(1)}
            </Text>
          </View>
          <Text style={[styles.mealName, { color: colors.foreground }]} numberOfLines={1}>
            {meal.name}
          </Text>
          <Text style={[styles.mealDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
            {meal.description}
          </Text>
          <View style={styles.mealMeta}>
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
        </View>
        <Pressable
          onPress={() => handleFavorite(meal)}
          hitSlop={10}
          style={styles.favBtn}
        >
          <Ionicons
            name={isFav ? "heart" : "heart-outline"}
            size={22}
            color={isFav ? "#e74c3c" : colors.border}
          />
        </Pressable>
      </Pressable>
    );
  };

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
        <Text style={[styles.title, { color: colors.foreground }]}>Discover</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {filteredMeals.length} meals
        </Text>

        {/* Search */}
        <View style={[styles.searchBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search meals, tags..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        {/* Filter pills */}
        <View style={styles.filters}>
          {(["all", ...MEAL_TYPES] as (MealType | "all")[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: filter === f ? colors.primary : colors.muted,
                  borderColor: filter === f ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: filter === f ? colors.primaryForeground : colors.mutedForeground,
                    fontFamily: filter === f ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}
              >
                {FILTER_LABELS[f]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filteredMeals}
        keyExtractor={(item) => item.id}
        renderItem={renderMeal}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84 },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={filteredMeals.length > 0}
        ListEmptyComponent={
          <View style={styles.noResults}>
            <Feather name="search" size={32} color={colors.border} />
            <Text style={[styles.noResultsText, { color: colors.mutedForeground }]}>
              No meals found
            </Text>
          </View>
        }
      />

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
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: -4,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  filters: {
    flexDirection: "row",
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
  },
  listContent: {
    padding: 16,
    gap: 10,
  },
  mealItem: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 12,
  },
  mealLeft: {
    flex: 1,
    gap: 6,
  },
  typeBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  mealName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  mealDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  mealMeta: {
    flexDirection: "row",
    gap: 12,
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
  favBtn: {
    paddingTop: 2,
  },
  noResults: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  noResultsText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
});

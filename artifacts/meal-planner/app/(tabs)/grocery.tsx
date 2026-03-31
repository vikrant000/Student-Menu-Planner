import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useMealPlan } from "@/context/MealPlanContext";
import { useColors } from "@/hooks/useColors";
import { GroceryCategory, GroceryItem, GROCERY_CATEGORIES } from "@/types";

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

const CATEGORY_COLORS: Record<GroceryCategory, string> = {
  Produce: "#16a34a",
  Proteins: "#dc2626",
  "Dairy & Eggs": "#d97706",
  "Grains & Bread": "#b45309",
  Pantry: "#6d28d9",
  Frozen: "#0891b2",
  Beverages: "#0284c7",
  Snacks: "#be185d",
};

interface GrocerySection {
  title: GroceryCategory;
  data: GroceryItem[];
}

export default function GroceryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { groceryList, toggleGroceryItem, clearCheckedItems } = useMealPlan();
  const [showChecked, setShowChecked] = useState(true);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const sections: GrocerySection[] = useMemo(() => {
    const grouped: Record<string, GroceryItem[]> = {};

    groceryList.forEach((item) => {
      if (!showChecked && item.checked) return;
      const cat = item.category;
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(item);
    });

    return GROCERY_CATEGORIES.filter((cat) => grouped[cat]?.length > 0).map(
      (cat) => ({
        title: cat as GroceryCategory,
        data: grouped[cat],
      })
    );
  }, [groceryList, showChecked]);

  const checkedCount = groceryList.filter((i) => i.checked).length;
  const totalCount = groceryList.length;

  const handleToggle = (itemId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleGroceryItem(itemId);
  };

  const handleClear = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    clearCheckedItems();
  };

  if (groceryList.length === 0) {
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
          <Text style={[styles.title, { color: colors.foreground }]}>Grocery List</Text>
        </View>
        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.secondary }]}>
            <Ionicons name="cart-outline" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No grocery list yet
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
            Generate a weekly meal plan first and your grocery list will appear here automatically
          </Text>
        </View>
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
          <Text style={[styles.title, { color: colors.foreground }]}>Grocery List</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {checkedCount}/{totalCount} items checked
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setShowChecked((v) => !v)}
            style={[styles.filterBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
            hitSlop={6}
          >
            <Feather
              name={showChecked ? "eye" : "eye-off"}
              size={16}
              color={colors.mutedForeground}
            />
          </Pressable>
          {checkedCount > 0 && (
            <Pressable
              onPress={handleClear}
              style={[styles.clearBtn, { backgroundColor: colors.muted }]}
              hitSlop={6}
            >
              <Feather name="refresh-ccw" size={14} color={colors.mutedForeground} />
              <Text style={[styles.clearText, { color: colors.mutedForeground }]}>
                Reset
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Progress */}
      {totalCount > 0 && (
        <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${(checkedCount / totalCount) * 100}%`,
              },
            ]}
          />
        </View>
      )}

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84 },
        ]}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.categoryDot,
                { backgroundColor: CATEGORY_COLORS[section.title] },
              ]}
            />
            <Feather
              name={CATEGORY_ICONS[section.title] as any}
              size={14}
              color={CATEGORY_COLORS[section.title]}
            />
            <Text
              style={[
                styles.sectionTitle,
                { color: CATEGORY_COLORS[section.title] },
              ]}
            >
              {section.title}
            </Text>
            <Text style={[styles.sectionCount, { color: colors.mutedForeground }]}>
              {section.data.length}
            </Text>
          </View>
        )}
        renderItem={({ item, index, section }) => {
          const isLast = index === section.data.length - 1;
          return (
            <Pressable
              onPress={() => handleToggle(item.id)}
              style={[
                styles.groceryItem,
                {
                  backgroundColor: colors.card,
                  borderBottomColor: colors.border,
                  borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
                },
              ]}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    borderColor: item.checked ? colors.primary : colors.border,
                    backgroundColor: item.checked ? colors.primary : "transparent",
                  },
                ]}
              >
                {item.checked && (
                  <Feather name="check" size={12} color={colors.primaryForeground} />
                )}
              </View>
              <Text
                style={[
                  styles.itemName,
                  {
                    color: item.checked ? colors.mutedForeground : colors.foreground,
                    textDecorationLine: item.checked ? "line-through" : "none",
                    fontFamily: item.checked ? "Inter_400Regular" : "Inter_500Medium",
                  },
                ]}
              >
                {item.name}
              </Text>
              <Text style={[styles.itemAmount, { color: colors.mutedForeground }]}>
                {item.amount} {item.unit}
              </Text>
            </Pressable>
          );
        }}
        renderSectionFooter={() => <View style={styles.sectionSpacer} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterBtn: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  clearText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  progressBar: {
    height: 3,
    width: "100%",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    flex: 1,
  },
  sectionCount: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  groceryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  itemName: {
    flex: 1,
    fontSize: 15,
  },
  itemAmount: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  sectionSpacer: {
    height: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 14,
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
});

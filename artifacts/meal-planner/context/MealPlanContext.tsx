import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { MEAL_DATABASE } from "@/data/meals";
import {
  DAYS_OF_WEEK,
  DayOfWeek,
  GroceryCategory,
  GroceryItem,
  GROCERY_CATEGORIES,
  Meal,
  MealType,
  MEAL_TYPES,
  UserPreferences,
  WeeklyPlan,
} from "@/types";

interface MealPlanContextType {
  weeklyPlan: WeeklyPlan;
  groceryList: GroceryItem[];
  favorites: string[];
  preferences: UserPreferences;
  isLoading: boolean;
  generateWeeklyPlan: () => void;
  regenerateMeal: (day: DayOfWeek, mealType: MealType) => void;
  toggleFavorite: (mealId: string) => void;
  toggleGroceryItem: (itemId: string) => void;
  clearCheckedItems: () => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  getMealById: (id: string) => Meal | undefined;
  getTotalCost: () => number;
  getTotalCalories: () => number;
}

const MealPlanContext = createContext<MealPlanContextType | null>(null);

const STORAGE_KEYS = {
  WEEKLY_PLAN: "@mealplanner/weekly_plan",
  GROCERY_LIST: "@mealplanner/grocery_list",
  FAVORITES: "@mealplanner/favorites",
  PREFERENCES: "@mealplanner/preferences",
};

const DEFAULT_PREFERENCES: UserPreferences = {
  servings: 1,
  budget: 60,
  dietaryRestrictions: [],
  maxPrepTime: 30,
};

function generateGroceryList(plan: WeeklyPlan): GroceryItem[] {
  const ingredientMap = new Map<string, GroceryItem>();

  DAYS_OF_WEEK.forEach((day) => {
    const dayMeals = plan[day];
    if (!dayMeals) return;

    MEAL_TYPES.forEach((mealType) => {
      const meal = dayMeals[mealType];
      if (!meal) return;

      meal.ingredients.forEach((ingredient) => {
        const key = `${ingredient.name}-${ingredient.unit}`;
        if (ingredientMap.has(key)) {
          const existing = ingredientMap.get(key)!;
          if (!existing.mealIds.includes(meal.id)) {
            existing.mealIds.push(meal.id);
          }
        } else {
          ingredientMap.set(key, {
            id: `${ingredient.name}-${ingredient.unit}-${Date.now()}`,
            name: ingredient.name,
            amount: ingredient.amount,
            unit: ingredient.unit,
            category: ingredient.category,
            checked: false,
            mealIds: [meal.id],
          });
        }
      });
    });
  });

  return Array.from(ingredientMap.values()).sort((a, b) => {
    const catA = GROCERY_CATEGORIES.indexOf(a.category as GroceryCategory);
    const catB = GROCERY_CATEGORIES.indexOf(b.category as GroceryCategory);
    return catA - catB;
  });
}

function pickRandomMeal(
  mealType: MealType,
  excludeIds: string[],
  restrictions: string[]
): Meal | undefined {
  let pool = MEAL_DATABASE.filter(
    (m) => m.type === mealType && !excludeIds.includes(m.id)
  );

  if (restrictions.length > 0) {
    const filtered = pool.filter((m) =>
      restrictions.every((r) => m.tags.includes(r))
    );
    if (filtered.length > 0) pool = filtered;
  }

  if (pool.length === 0) {
    pool = MEAL_DATABASE.filter((m) => m.type === mealType);
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

export function MealPlanProvider({ children }: { children: React.ReactNode }) {
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan>({});
  const [groceryList, setGroceryList] = useState<GroceryItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [planData, groceryData, favsData, prefsData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.WEEKLY_PLAN),
        AsyncStorage.getItem(STORAGE_KEYS.GROCERY_LIST),
        AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
        AsyncStorage.getItem(STORAGE_KEYS.PREFERENCES),
      ]);

      if (planData) setWeeklyPlan(JSON.parse(planData));
      if (groceryData) setGroceryList(JSON.parse(groceryData));
      if (favsData) setFavorites(JSON.parse(favsData));
      if (prefsData) setPreferences(JSON.parse(prefsData));
    } catch (e) {
      console.error("Failed to load data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const savePlan = useCallback(async (plan: WeeklyPlan, grocery: GroceryItem[]) => {
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.WEEKLY_PLAN, JSON.stringify(plan)),
      AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(grocery)),
    ]);
  }, []);

  const generateWeeklyPlan = useCallback(() => {
    const newPlan: WeeklyPlan = {};
    const usedIds: string[] = [];

    DAYS_OF_WEEK.forEach((day) => {
      newPlan[day] = {};
      MEAL_TYPES.forEach((mealType) => {
        const meal = pickRandomMeal(mealType, usedIds, preferences.dietaryRestrictions);
        if (meal) {
          newPlan[day][mealType] = meal;
          usedIds.push(meal.id);
        }
      });
    });

    const grocery = generateGroceryList(newPlan);
    setWeeklyPlan(newPlan);
    setGroceryList(grocery);
    savePlan(newPlan, grocery);
  }, [preferences.dietaryRestrictions, savePlan]);

  const regenerateMeal = useCallback(
    (day: DayOfWeek, mealType: MealType) => {
      const currentId = weeklyPlan[day]?.[mealType]?.id;
      const meal = pickRandomMeal(
        mealType,
        currentId ? [currentId] : [],
        preferences.dietaryRestrictions
      );
      if (!meal) return;

      const newPlan = {
        ...weeklyPlan,
        [day]: {
          ...weeklyPlan[day],
          [mealType]: meal,
        },
      };

      const grocery = generateGroceryList(newPlan);
      setWeeklyPlan(newPlan);
      setGroceryList(grocery);
      savePlan(newPlan, grocery);
    },
    [weeklyPlan, preferences.dietaryRestrictions, savePlan]
  );

  const toggleFavorite = useCallback(async (mealId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(mealId)
        ? prev.filter((id) => id !== mealId)
        : [...prev, mealId];
      AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleGroceryItem = useCallback(async (itemId: string) => {
    setGroceryList((prev) => {
      const next = prev.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      );
      AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearCheckedItems = useCallback(async () => {
    setGroceryList((prev) => {
      const next = prev.map((item) => ({ ...item, checked: false }));
      AsyncStorage.setItem(STORAGE_KEYS.GROCERY_LIST, JSON.stringify(next));
      return next;
    });
  }, []);

  const updatePreferences = useCallback(async (prefs: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...prefs };
      AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(next));
      return next;
    });
  }, []);

  const getMealById = useCallback(
    (id: string) => MEAL_DATABASE.find((m) => m.id === id),
    []
  );

  const getTotalCost = useCallback(() => {
    let total = 0;
    DAYS_OF_WEEK.forEach((day) => {
      const dayMeals = weeklyPlan[day];
      if (!dayMeals) return;
      MEAL_TYPES.forEach((mealType) => {
        const meal = dayMeals[mealType];
        if (meal) total += meal.cost;
      });
    });
    return total;
  }, [weeklyPlan]);

  const getTotalCalories = useCallback(() => {
    let total = 0;
    DAYS_OF_WEEK.forEach((day) => {
      const dayMeals = weeklyPlan[day];
      if (!dayMeals) return;
      MEAL_TYPES.forEach((mealType) => {
        const meal = dayMeals[mealType];
        if (meal) total += meal.calories;
      });
    });
    return total;
  }, [weeklyPlan]);

  return (
    <MealPlanContext.Provider
      value={{
        weeklyPlan,
        groceryList,
        favorites,
        preferences,
        isLoading,
        generateWeeklyPlan,
        regenerateMeal,
        toggleFavorite,
        toggleGroceryItem,
        clearCheckedItems,
        updatePreferences,
        getMealById,
        getTotalCost,
        getTotalCalories,
      }}
    >
      {children}
    </MealPlanContext.Provider>
  );
}

export function useMealPlan() {
  const ctx = useContext(MealPlanContext);
  if (!ctx) throw new Error("useMealPlan must be used within MealPlanProvider");
  return ctx;
}

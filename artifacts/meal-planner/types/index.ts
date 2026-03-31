export type MealType = "breakfast" | "lunch" | "dinner";

export type DayOfWeek =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export const DAYS_OF_WEEK: DayOfWeek[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner"];

export interface Ingredient {
  name: string;
  amount: string;
  unit: string;
  category: GroceryCategory;
}

export type GroceryCategory =
  | "Produce"
  | "Proteins"
  | "Dairy & Eggs"
  | "Grains & Bread"
  | "Pantry"
  | "Frozen"
  | "Beverages"
  | "Snacks";

export const GROCERY_CATEGORIES: GroceryCategory[] = [
  "Produce",
  "Proteins",
  "Dairy & Eggs",
  "Grains & Bread",
  "Pantry",
  "Frozen",
  "Beverages",
  "Snacks",
];

export interface Meal {
  id: string;
  name: string;
  type: MealType;
  prepTime: number;
  calories: number;
  cost: number;
  servings: number;
  description: string;
  ingredients: Ingredient[];
  tags: string[];
  isFavorite?: boolean;
}

export interface WeeklyPlan {
  [day: string]: {
    breakfast?: Meal;
    lunch?: Meal;
    dinner?: Meal;
  };
}

export interface GroceryItem {
  id: string;
  name: string;
  amount: string;
  unit: string;
  category: GroceryCategory;
  checked: boolean;
  mealIds: string[];
}

export interface UserPreferences {
  servings: number;
  budget: number;
  dietaryRestrictions: string[];
  maxPrepTime: number;
}

export type DietaryRestriction =
  | "Vegetarian"
  | "Vegan"
  | "Gluten-Free"
  | "Dairy-Free"
  | "Nut-Free"
  | "Low-Carb";

export const DIETARY_RESTRICTIONS: DietaryRestriction[] = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Dairy-Free",
  "Nut-Free",
  "Low-Carb",
];

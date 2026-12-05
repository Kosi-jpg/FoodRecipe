import { pageSpacing, pageFrame } from "../styles/layout";
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";
import { expandedRecipes } from "../data/expandedRecipes";
import {
  MEAL_PLAN_KEY,
  loadStoredData,
  saveStoredData,
  addRecipesToShoppingList,
  getRecipeTitle,
  getRecipeId,
} from "../utils/foodieTools";

const MEALS = ["Breakfast", "Lunch", "Dinner"];

const getRecipeImage = (recipe) => {
  const candidate =
    recipe?.recipeImage ||
    recipe?.image ||
    recipe?.imageUrl ||
    recipe?.strMealThumb ||
    recipe?.thumbnail ||
    recipe?.photo;

  if (typeof candidate === "string") {
    const value = candidate.trim();

    const markdownMatch = value.match(/\]\((https?:\/\/[^)\s]+)\)/i);
    const plainMatch = value.match(/https?:\/\/[^\s)]+/i);
    const url = markdownMatch?.[1] || plainMatch?.[0];

    return url ? { uri: url } : null;
  }

  if (candidate && typeof candidate === "object") {
    const url = candidate.uri || candidate.url;
    if (typeof url === "string") return { uri: url };
  }

  return null;
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const dateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (date) =>
  date.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function MealPlannerScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [plan, setPlan] = useState({});
  const [monthDate, setMonthDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(dateKey(today));
  const [loaded, setLoaded] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [activeMeal, setActiveMeal] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    loadStoredData(MEAL_PLAN_KEY, {})
      .then((saved) => {
        if (active) {
          setPlan(saved && typeof saved === "object" ? saved : {});
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const recipes = useMemo(() => {
    const source = Array.isArray(expandedRecipes) ? expandedRecipes : [];
    const unique = new Map();

    source.forEach((recipe, index) => {
      const title = getRecipeTitle(recipe);
      if (title !== "Untitled recipe") {
        unique.set(getRecipeId(recipe) || `${title}-${index}`, recipe);
      }
    });

    return Array.from(unique.values());
  }, []);

  const visibleRecipes = recipes.filter((recipe) =>
    getRecipeTitle(recipe).toLowerCase().includes(search.toLowerCase())
  );

  const updatePlan = async (next) => {
    setPlan(next);
    try {
      await saveStoredData(MEAL_PLAN_KEY, next);
    } catch {
      Alert.alert("Couldn't save", "Your meal plan could not be saved. Please try again.");
    }
  };

  const calendarDays = useMemo(() => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstOffset = (new Date(year, month, 1).getDay() + 6) % 7;
    const totalDays = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(firstOffset).fill(null),
      ...Array.from({ length: totalDays }, (_, index) =>
        new Date(year, month, index + 1)
      ),
    ];
  }, [monthDate]);

  const monthName = monthDate.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const selectedPlan = plan[selectedDate] || {};

  const openPicker = (meal) => {
    setActiveMeal(meal);
    setSearch("");
    setPickerVisible(true);
  };

  const chooseRecipe = async (recipe) => {
    if (!activeMeal) return;

    const next = {
      ...plan,
      [selectedDate]: {
        ...(plan[selectedDate] || {}),
        [activeMeal]: recipe,
      },
    };

    await updatePlan(next);
    setPickerVisible(false);
    setActiveMeal(null);
  };

  const removeRecipe = (meal) => {
    const next = { ...plan, [selectedDate]: { ...selectedPlan } };
    delete next[selectedDate][meal];

    if (Object.keys(next[selectedDate]).length === 0) {
      delete next[selectedDate];
    }

    updatePlan(next);
  };

  const changeMonth = (amount) => {
    const next = new Date(
      monthDate.getFullYear(),
      monthDate.getMonth() + amount,
      1
    );
    setMonthDate(next);
    setSelectedDate(dateKey(next));
  };

  const addMonthToShoppingList = async () => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    const planned = [];

    Object.entries(plan).forEach(([date, dayPlan]) => {
      if (date.startsWith(prefix)) {
        MEALS.forEach((meal) => {
          if (dayPlan?.[meal]) planned.push(dayPlan[meal]);
        });
      }
    });

    if (!planned.length) {
      Alert.alert("No meals planned", "Add some recipes to this month first.");
      return;
    }

    try {
      await addRecipesToShoppingList(planned);
      Alert.alert(
        "Shopping list updated",
        `Ingredients from ${planned.length} planned meal(s) have been added.`
      );
    } catch {
      Alert.alert("Could not update list", "Please try again.");
    }
  };

  const cardStyle = {
    backgroundColor: colors.card || colors.surface,
    borderColor: colors.border,
  };

  if (!loaded) {
    return (
      <View style={[styles.container, styles.loading, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Loading your meal plan...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.page}>
          <TouchableOpacity
            onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate("Home")}
            style={[styles.backButton, { borderColor: colors.border, backgroundColor: colors.card || colors.surface }]}
            activeOpacity={0.8}
          >
            <Text style={{ color: colors.text, fontWeight: "700" }}>‹  Back to Home</Text>
          </TouchableOpacity>

          <Text style={[styles.heading, { color: colors.text }]}>Meal Planner</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Plan your meals one day at a time. Choose a date and add what you'd like to cook.
          </Text>

          <View style={[styles.calendarCard, cardStyle]}>
            <View style={styles.monthHeader}>
              <TouchableOpacity
                onPress={() => changeMonth(-1)}
                style={[styles.monthArrow, { borderColor: colors.border }]}
              >
                <Text style={[styles.arrowText, { color: colors.text }]}>‹</Text>
              </TouchableOpacity>

              <Text style={[styles.monthTitle, { color: colors.text }]}>
                {monthName}
              </Text>

              <TouchableOpacity
                onPress={() => changeMonth(1)}
                style={[styles.monthArrow, { borderColor: colors.border }]}
              >
                <Text style={[styles.arrowText, { color: colors.text }]}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.calendarGrid}>
              {WEEKDAYS.map((day) => (
                <View key={day} style={styles.calendarCell}>
                  <Text style={[styles.weekday, { color: colors.muted }]}>
                    {day}
                  </Text>
                </View>
              ))}

              {calendarDays.map((date, index) => {
                if (!date) {
                  return <View key={`empty-${index}`} style={styles.calendarCell} />;
                }

                const key = dateKey(date);
                const isSelected = key === selectedDate;
                const isToday = key === dateKey(today);
                const mealCount = MEALS.filter((meal) => plan[key]?.[meal]).length;

                return (
                  <View key={key} style={styles.calendarCell}>
                    <TouchableOpacity
                      onPress={() => setSelectedDate(key)}
                      activeOpacity={0.75}
                      style={[
                        styles.dateButton,
                        isSelected && { backgroundColor: colors.primary },
                        !isSelected && isToday && { borderColor: colors.primary, borderWidth: 1.5 },
                      ]}
                    >
                      <Text
                        style={{
                          color: isSelected ? "#FFFFFF" : colors.text,
                          fontWeight: isSelected || isToday ? "800" : "500",
                        }}
                      >
                        {date.getDate()}
                      </Text>
                      <View style={styles.dots}>
                        {[0, 1, 2].map((dot) => (
                          <View
                            key={dot}
                            style={{
                              width: 4,
                              height: 4,
                              borderRadius: 2,
                              marginHorizontal: 1,
                              backgroundColor:
                                dot < mealCount
                                  ? isSelected ? "#FFFFFF" : colors.primary
                                  : "transparent",
                            }}
                          />
                        ))}
                      </View>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>

            <View style={styles.calendarLegend}>
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                Planned meals
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                Select a date to plan it
              </Text>
            </View>
          </View>

          <View style={styles.selectedHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionHeading, { color: colors.text }]}>
                Your meals
              </Text>
              <Text style={[styles.selectedDate, { color: colors.muted }]}>
                {formatDate(new Date(`${selectedDate}T12:00:00`))}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setSelectedDate(dateKey(today))}
              style={[styles.todayButton, { borderColor: colors.border }]}
            >
              <Text style={{ color: colors.primary, fontWeight: "700" }}>Today</Text>
            </TouchableOpacity>
          </View>

          {MEALS.map((meal) => {
            const recipe = selectedPlan[meal];
            const recipeImage = recipe ? getRecipeImage(recipe) : null;

            return (
              <View key={meal} style={[styles.mealCard, cardStyle]}>
                <View style={styles.mealIcon}>
                  <Text style={{ fontSize: 22 }}>
                    {meal === "Breakfast" ? "☀️" : meal === "Lunch" ? "🥗" : "🍽️"}
                  </Text>
                </View>

                <View style={styles.mealDetails}>
                  <Text style={[styles.mealName, { color: colors.text }]}>
                    {meal}
                  </Text>

                  {recipe ? (
                    <>
                      <View style={styles.recipePreviewRow}>
                        {recipeImage ? (
                          <Image
                            source={recipeImage}
                            style={styles.recipeThumbnail}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={styles.recipeThumbnailFallback}>
                            <Text style={{ fontSize: 23 }}>🍽️</Text>
                          </View>
                        )}
                        <Text
                          style={[styles.recipeName, { color: colors.text }]}
                          numberOfLines={2}
                        >
                          {getRecipeTitle(recipe)}
                        </Text>
                      </View>
                      <View style={styles.recipeActions}>
                        <TouchableOpacity
                          onPress={() => navigation.navigate("RecipeDetail", recipe)}
                        >
                          <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 13 }}>
                            View recipe
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => openPicker(meal)}>
                          <Text style={{ color: colors.muted, fontWeight: "700", fontSize: 13 }}>
                            Change
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => removeRecipe(meal)}>
                          <Text style={{ color: "#DC6262", fontWeight: "700", fontSize: 13 }}>
                            Remove
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    <Text style={[styles.emptyMeal, { color: colors.muted }]}>
                      Nothing planned yet
                    </Text>
                  )}
                </View>

                {!recipe && (
                  <TouchableOpacity
                    onPress={() => openPicker(meal)}
                    style={[styles.addButton, { borderColor: colors.primary }]}
                  >
                    <Text style={{ color: colors.primary, fontSize: 20, fontWeight: "600" }}>＋</Text>
                    <Text style={{ color: colors.primary, fontSize: 12, fontWeight: "700" }}>
                      Add
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}

          <TouchableOpacity
            onPress={addMonthToShoppingList}
            style={[styles.shoppingButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.shoppingButtonText}>
              🛒  Build shopping list from this month
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={pickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  Choose a recipe
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}>
                  {activeMeal} · {selectedDate}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <Text style={{ color: colors.muted, fontSize: 27 }}>×</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search recipes..."
              placeholderTextColor={colors.muted}
              style={[
                styles.searchInput,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: colors.card || colors.surface,
                },
              ]}
            />

            <ScrollView keyboardShouldPersistTaps="handled">
              {visibleRecipes.map((recipe, index) => (
                <TouchableOpacity
                  key={getRecipeId(recipe) || `${getRecipeTitle(recipe)}-${index}`}
                  onPress={() => chooseRecipe(recipe)}
                  style={[styles.recipeOption, { borderBottomColor: colors.border }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.recipeOptionTitle, { color: colors.text }]}>
                      {getRecipeTitle(recipe)}
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>
                      {recipe.recipeCategory || recipe.category || "Recipe"}
                    </Text>
                  </View>
                  <Text style={{ color: colors.primary, fontWeight: "800", fontSize: 20 }}>＋</Text>
                </TouchableOpacity>
              ))}
              {visibleRecipes.length === 0 && (
                <Text style={{ color: colors.muted, padding: 18 }}>
                  No matching recipes found.
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { alignItems: "center", justifyContent: "center" },
  content: {
    ...pageSpacing,
  },

  page: { width: "100%", maxWidth: 900, alignSelf: "center" },
  backButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 22,
  },
  heading: { fontSize: 30, fontWeight: "800", marginBottom: 6 },
  subtitle: { fontSize: 14, lineHeight: 21, marginBottom: 22, maxWidth: 650 },
  calendarCard: { borderWidth: 1, borderRadius: 18, padding: 14, marginBottom: 25 },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  monthTitle: { fontSize: 19, fontWeight: "800" },
  monthArrow: {
    width: 38,
    height: 38,
    borderWidth: 1,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: { fontSize: 25, lineHeight: 29 },
  calendarGrid: { flexDirection: "row", flexWrap: "wrap" },
  calendarCell: { width: "14.2857%", alignItems: "center", paddingVertical: 3 },
  weekday: { fontSize: 12, fontWeight: "700", paddingVertical: 8 },
  dateButton: {
    width: "88%",
    maxWidth: 66,
    minWidth: 30,
    minHeight: 54,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 5,
  },
  dots: { flexDirection: "row", height: 7, marginTop: 4 },
  calendarLegend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 13,
    flexWrap: "wrap",
  },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  selectedHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
    gap: 10,
  },
  sectionHeading: { fontSize: 21, fontWeight: "800" },
  selectedDate: { fontSize: 13, marginTop: 4 },
  todayButton: { borderWidth: 1, borderRadius: 9, paddingHorizontal: 13, paddingVertical: 9 },
  mealCard: {
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  mealIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: "#88888812",
    alignItems: "center",
    justifyContent: "center",
  },
  mealDetails: { flex: 1, minWidth: 0 },
  mealName: { fontSize: 15, fontWeight: "800", marginBottom: 5 },
  emptyMeal: { fontSize: 13 },
  recipePreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginTop: 3,
  },
  recipeThumbnail: {
    width: 58,
    height: 58,
    borderRadius: 11,
    backgroundColor: "#88888820",
  },
  recipeThumbnailFallback: {
    width: 58,
    height: 58,
    borderRadius: 11,
    backgroundColor: "#88888818",
    alignItems: "center",
    justifyContent: "center",
  },
  recipeName: { flex: 1, minWidth: 0, fontSize: 14, fontWeight: "600", lineHeight: 20 },
  recipeActions: { flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 9 },
  addButton: {
    borderWidth: 1,
    borderRadius: 11,
    borderStyle: "dashed",
    minWidth: 62,
    minHeight: 55,
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
  },
  shoppingButton: {
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 12,
  },
  shoppingButtonText: { color: "#FFFFFF", fontWeight: "800" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "#00000088",
    justifyContent: "center",
    alignItems: "center",
    padding: 14,
  },
  modalCard: {
    width: "100%",
    maxWidth: 620,
    height: "82%",
    borderRadius: 20,
    padding: 18,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  modalTitle: { fontSize: 21, fontWeight: "800" },
  searchInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    marginBottom: 12,
    fontSize: 14,
  },
  recipeOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  recipeOptionTitle: { fontWeight: "700", fontSize: 14, marginBottom: 4 },
});

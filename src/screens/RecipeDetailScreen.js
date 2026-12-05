import { pageSpacing, pageFrame } from "../styles/layout";
import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";
import { toggleFavorite } from "../redux/favoritesSlice";

const recipeKey = (item) =>
  String(item?.idFood ?? item?.id ?? item?.recipeId ?? item?.title ?? "");

const formatTime = (value) => {
  if (value === null || value === undefined || value === "") return "—";

  const text = String(value).trim();

  return /\b(min|mins|minute|minutes|hour|hours)\b/i.test(text)
    ? text
    : `${text} min`;
};

function getSteps(instructions) {
  if (Array.isArray(instructions)) {
    return instructions
      .map((step) => String(step).trim())
      .filter(Boolean);
  }

  if (!instructions) return [];

  let text = String(instructions)
    .replace(/\\n/g, "\n")
    .replace(/\r\n?/g, "\n")
    .trim();

  if (!text) return [];

  // Separate numbered steps even when they are stored on one line.
  text = text.replace(/(\s)(\d{1,2}[.)]\s+)/g, "\n$2");

  const numberedSteps = text
    .split(/(?:^|\n)\s*\d{1,2}[.)]\s*/)
    .map((step) => step.trim())
    .filter(Boolean);

  if (numberedSteps.length > 1) {
    return numberedSteps;
  }

  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length > 1) {
    return lines.map((line) =>
      line.replace(/^\d{1,2}[.)]\s*/, "").trim()
    ).filter(Boolean);
  }

  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g);

  return (sentences || [text])
    .map((step) => step.trim())
    .filter(Boolean);
}

function InfoCard({ value, label, colors }) {
  return (
    <View
      style={[
        styles.infoCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.infoValue, { color: colors.primary }]}>
        {value}
      </Text>
      <Text style={[styles.infoLabel, { color: colors.muted }]}>
        {label}
      </Text>
    </View>
  );
}

function AnimatedIngredientCheckbox({ checked, colors }) {
  const scale = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.spring(scale, {
      toValue: checked ? 1.12 : 1,
      friction: 5,
      tension: 160,
      useNativeDriver: true,
    }).start();
  }, [checked, scale]);

  return (
    <Animated.View
      style={{
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: checked ? colors.primary : colors.muted,
        backgroundColor: checked ? colors.primary : "transparent",
        alignItems: "center",
        justifyContent: "center",
        transform: [{ scale }],
      }}
    >
      {checked && (
        <Text style={{ color: "#FFFFFF", fontWeight: "800" }}>✓</Text>
      )}
    </Animated.View>
  );
}

export default function RecipeDetailScreen({ route }) {
  const { colors } = useTheme();
  const recipe = route.params || {};
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const favorites = useSelector(
    (state) => state.favorites.favoriterecipes || []
  );

  const isFavourite = favorites.some(
    (item) => recipeKey(item) === recipeKey(recipe)
  );

  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : [];

  const instructions =
    recipe.recipeInstructions ||
    recipe.description ||
    recipe.cookingDescription ||
    "";

  const steps = getSteps(instructions);
  const [checkedIngredients, setCheckedIngredients] = React.useState({});

  const checkedCount = Object.values(checkedIngredients).filter(Boolean).length;

  const toggleIngredient = (index) => {
    setCheckedIngredients((current) => ({
      ...current,
      [index]: !current[index],
    }));
  };

  const title =
    recipe.recipeName || recipe.title || "Untitled recipe";

  const category =
    recipe.recipeCategory || recipe.category || "Recipe";

  const cookTime = recipe.cookTime ?? recipe.cookingTime;

  // PERSONAL_RECIPE_NOTES
  const noteKey = `foodie_recipe_note_${recipeKey(recipe) || title}`;
  const [personalNote, setPersonalNote] = React.useState("");
  const [noteStatus, setNoteStatus] = React.useState("loading");
  const pageEntrance = React.useRef(new Animated.Value(0)).current;
  const favoriteScale = React.useRef(new Animated.Value(1)).current;

  const handleFavoritePress = () => {
    Animated.sequence([
      Animated.spring(favoriteScale, {
        toValue: 1.35,
        friction: 3,
        tension: 180,
        useNativeDriver: true,
      }),
      Animated.spring(favoriteScale, {
        toValue: 1,
        friction: 4,
        tension: 140,
        useNativeDriver: true,
      }),
    ]).start();

    dispatch(toggleFavorite(recipe));
  };


  React.useEffect(() => {
    const animation = Animated.timing(pageEntrance, {
      toValue: 1,
      duration: 480,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();
    return () => animation.stop();
  }, [pageEntrance]);


  React.useEffect(() => {
    let active = true;

    const loadNote = async () => {
      try {
        const savedNote = await AsyncStorage.getItem(noteKey);
        if (active) {
          setPersonalNote(savedNote || "");
          setNoteStatus("ready");
        }
      } catch (error) {
        if (active) setNoteStatus("error");
      }
    };

    loadNote();

    return () => {
      active = false;
    };
  }, [noteKey]);

  const savePersonalNote = async () => {
    try {
      await AsyncStorage.setItem(noteKey, personalNote);
      setNoteStatus("saved");
    } catch (error) {
      setNoteStatus("error");
    }
  };

  return (
    <Animated.ScrollView
      style={[
        styles.container,
        { backgroundColor: colors.background },
        {
          opacity: pageEntrance,
          transform: [{
            translateY: pageEntrance.interpolate({
              inputRange: [0, 1],
              outputRange: [14, 0],
            }),
          }],
        },
      ]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageContent}>
        <View style={styles.imageContainer}>
          {recipe.recipeImage ? (
            <Image
              source={{ uri: recipe.recipeImage }}
              style={styles.recipeImage}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.imagePlaceholder,
                { backgroundColor: colors.surface },
              ]}
            >
              <Text style={{ color: colors.muted }}>
                No recipe image available
              </Text>
            </View>
          )}

          <View style={styles.topButtonsContainer}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backCircleButton}
              activeOpacity={0.8}
            >
              <Text style={styles.backCircleText}>‹</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleFavoritePress}
              style={styles.actionButton}
              activeOpacity={0.8}
            >
              <Animated.Text
                style={[
                  styles.favoriteText,
                  { transform: [{ scale: favoriteScale }] },
                ]}
              >
                {isFavourite ? "♥" : "♡"}
              </Animated.Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.headingContainer}>
            <Text
              style={[styles.recipeTitle, { color: colors.text }]}
            >
              {title}
            </Text>

            <Text
              style={[styles.recipeCategory, { color: colors.muted }]}
            >
              {category}
              {recipe.recipeOrigin
                ? ` · ${recipe.recipeOrigin}`
                : ""}
            </Text>
          </View>

          <View style={styles.infoGrid}>
            <InfoCard
              value={formatTime(recipe.prepTime)}
              label="Prep time"
              colors={colors}
            />

            <InfoCard
              value={formatTime(cookTime)}
              label="Cook time"
              colors={colors}
            />

            <InfoCard
              value={recipe.servings || "—"}
              label="Servings"
              colors={colors}
            />

            <InfoCard
              value={recipe.difficulty || "—"}
              label="Difficulty"
              colors={colors}
            />
          </View>

          <View
            style={[
              styles.sectionContainer,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.sectionHeading}>
              <Text
                style={[styles.sectionTitle, { color: colors.text }]}
              >
                Ingredients
              </Text>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Text style={{ color: colors.muted, fontSize: 13 }}>
                  {checkedCount}/{ingredients.length} prepared
                </Text>
                <TouchableOpacity onPress={() => setCheckedIngredients({})}>
                  <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 13 }}>Reset</Text>
                </TouchableOpacity>
              </View>
            </View>

            {ingredients.length > 0 ? (
              ingredients.map((item, index) => (
                <TouchableOpacity
                  key={`${item.ingredientName || item.name || "ingredient"}-${index}`}
                  onPress={() => toggleIngredient(index)}
                  activeOpacity={0.7}
                  style={[
                    styles.ingredientItem,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <AnimatedIngredientCheckbox
                    checked={!!checkedIngredients[index]}
                    colors={colors}
                  />
                  <Text
                    style={[
                      styles.ingredientText,
                      {
                        color: colors.text,
                        textDecorationLine: checkedIngredients[index] ? "line-through" : "none",
                        opacity: checkedIngredients[index] ? 0.55 : 1,
                      },
                    ]}
                  >
                    {item.ingredientName || item.name || "Ingredient"}
                  </Text>
                  <Text style={[styles.ingredientMeasure, { color: colors.muted }]}>
                    {item.measure || item.quantity || ""}
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={{ color: colors.muted }}>
                No ingredients listed.
              </Text>
            )}
          </View>

          <View
            style={[
              styles.sectionContainer,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <TouchableOpacity
            onPress={() => navigation.navigate("CookingMode", { recipe })}
            activeOpacity={0.85}
            style={{
              backgroundColor: colors.primary,
              padding: 17,
              borderRadius: 14,
              alignItems: "center",
              marginTop: 24,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "800" }}>
              Start Cooking Mode
            </Text>
            <Text style={{ color: "#FFFFFF", fontSize: 12, marginTop: 5 }}>
              Follow one instruction at a time
            </Text>
          </TouchableOpacity>

          <View style={styles.sectionHeading}>
              <Text
                style={[styles.sectionTitle, { color: colors.text }]}
              >
                Step-by-step instructions
              </Text>

              <Text style={{ color: colors.muted, fontSize: 13 }}>
                {steps.length} steps
              </Text>
            </View>

            {steps.length > 0 ? (
              steps.map((step, index) => (
                <View
                  key={`step-${index}`}
                  style={[
                    styles.stepRow,
                    index !== steps.length - 1 && {
                      borderBottomColor: colors.border,
                      borderBottomWidth: 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.stepNumber,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text style={styles.stepNumberText}>
                      {index + 1}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.stepText,
                      { color: colors.text },
                    ]}
                  >
                    {step}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={{ color: colors.muted }}>
                No instructions available yet.
              </Text>
            )}
          </View>

          {/* PERSONAL_RECIPE_NOTES */}
          <View
            style={[
              styles.sectionContainer,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              My Recipe Notes
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: 13,
                lineHeight: 20,
                marginTop: 7,
                marginBottom: 14,
              }}
            >
              Keep your own tips, changes and ideas for the next time you make this recipe.
            </Text>

            <TextInput
              value={personalNote}
              onChangeText={(value) => {
                setPersonalNote(value);
                setNoteStatus("ready");
              }}
              editable={noteStatus !== "loading"}
              multiline
              placeholder="Write your personal notes here..."
              placeholderTextColor={colors.muted}
              textAlignVertical="top"
              style={{
                minHeight: 125,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 14,
                color: colors.text,
                backgroundColor: colors.surface,
                fontSize: 14,
                lineHeight: 21,
              }}
            />

            <TouchableOpacity
              onPress={savePersonalNote}
              disabled={noteStatus === "loading"}
              activeOpacity={0.8}
              style={{
                backgroundColor: colors.primary,
                padding: 14,
                borderRadius: 12,
                alignItems: "center",
                marginTop: 13,
                opacity: noteStatus === "loading" ? 0.6 : 1,
              }}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 15 }}>
                Save My Notes
              </Text>
            </TouchableOpacity>

            <Text
              style={{
                color: noteStatus === "error" ? "#DC2626" : colors.muted,
                fontSize: 12,
                marginTop: 9,
                textAlign: "center",
              }}
            >
              {noteStatus === "loading"
                ? "Loading your notes..."
                : noteStatus === "saved"
                ? "Your notes have been saved on this device."
                : noteStatus === "error"
                ? "Could not save or load your notes. Please try again."
                : "Notes are saved separately for each recipe."}
            </Text>
          </View>

          <View
            style={[
              styles.safetyNote,
              { backgroundColor: colors.surface },
            ]}
          >
            <Text
              style={[
                styles.safetyTitle,
                { color: colors.primary },
              ]}
            >
              Kitchen safety
            </Text>

            <Text
              style={[
                styles.safetyText,
                { color: colors.muted },
              ]}
            >
              Ask an adult to help with knives, hot pans, boiling
              water and ovens.
            </Text>
          </View>
        </View>
      </View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: 16,
    paddingBottom: 50,
  },

  pageContent: {
    width: "100%",
    maxWidth: 1150,
    alignSelf: "center",
  },

  imageContainer: {
    width: "100%",
    height: 330,
    position: "relative",
    paddingHorizontal: 24,
    paddingTop: 16,
  },

  recipeImage: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
  },

  imagePlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  topButtonsContainer: {
    position: "absolute",
    top: 30,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  actionButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 17,
    borderRadius: 24,
    elevation: 3,
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  actionText: {
    color: "#292524",
    fontSize: 14,
    fontWeight: "700",
  },

  backCircleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    elevation: 3,
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  backCircleText: {
    color: "#292524",
    fontSize: 32,
    lineHeight: 36,
    fontWeight: "500",
    textAlign: "center",
    includeFontPadding: false,
    marginTop: -3,
  },

  favoriteText: {
    color: "#E11D48",
    fontSize: 22,
  },

  contentContainer: {
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 25,
  },

  headingContainer: {
    marginBottom: 22,
  },

  recipeTitle: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  recipeCategory: {
    fontSize: 14,
    marginTop: 7,
  },

  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 12,
  },

  infoCard: {
    flexGrow: 1,
    flexBasis: "22%",
    minWidth: 140,
    minHeight: 92,
    padding: 17,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  infoValue: {
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },

  infoLabel: {
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },

  sectionContainer: {
    marginTop: 22,
    padding: 22,
    borderRadius: 16,
    borderWidth: 1,
  },

  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
  },

  ingredientItem: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },

  ingredientBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  ingredientText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },

  ingredientMeasure: {
    fontSize: 14,
    textAlign: "right",
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 17,
    gap: 15,
  },

  stepNumber: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  stepNumberText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 24,
    paddingTop: 4,
  },

  safetyNote: {
    marginTop: 22,
    padding: 18,
    borderRadius: 14,
  },

  safetyTitle: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 5,
  },

  safetyText: {
    fontSize: 13,
    lineHeight: 21,
  },
});

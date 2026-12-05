import { pageSpacing, pageFrame } from "../styles/layout";
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
} from "react-native";
import { useTheme } from "../context/ThemeContext";

function getSteps(instructions) {
  if (Array.isArray(instructions)) {
    return instructions.map((step) => String(step).trim()).filter(Boolean);
  }

  if (!instructions) return [];

  const text = String(instructions)
    .replace(/\\n/g, "\n")
    .replace(/\r\n?/g, "\n")
    .trim();

  const numbered = text
    .split(/(?:^|\n)\s*\d{1,2}[.)]\s*/)
    .map((step) => step.trim())
    .filter(Boolean);

  if (numbered.length > 1) return numbered;

  const lines = text.split(/\n+/).map((step) => step.trim()).filter(Boolean);
  if (lines.length > 1) return lines;

  return (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text])
    .map((step) => step.trim())
    .filter(Boolean);
}

function getGuidance(step, recipe) {
  const text = step.toLowerCase();

  if (/wash|rinse|clean/.test(text)) {
    return {
      how: "Prepare the ingredient by rinsing it under clean running water. Gently rub its surface where appropriate, then place it on a clean plate or board. Keep raw meat and seafood separate from foods that are ready to eat.",
      look: "The ingredient should be visibly clean. Remove any damaged or unwanted parts if the recipe requires it.",
      tip: "Wash your hands before and after handling ingredients, especially raw meat, fish and eggs.",
    };
  }

  if (/chop|dice|mince|slice|cut|peel|grate/.test(text)) {
    return {
      how: "Prepare a clean chopping board and organise the ingredient before starting. Work carefully and aim for pieces that are reasonably similar in size. This helps ingredients cook more evenly.",
      look: "The pieces should be close to the size described in the recipe. Check that there are no unwanted skins or damaged parts.",
      tip: "Ask an adult to help with knives, graters and other sharp kitchen tools. Never rush this step.",
    };
  }

  if (/mix|stir|whisk|combine|beat/.test(text)) {
    return {
      how: "Add the ingredients to the bowl in the order given. Use a spoon, fork or whisk to move through the mixture, including around the sides and bottom of the bowl. Continue until the ingredients are evenly combined.",
      look: "The mixture should look reasonably even, without large pockets of unmixed dry ingredients. Follow the original recipe if it asks you to keep some lumps or avoid overmixing.",
      tip: "Scrape the sides of the bowl occasionally so ingredients don't get left behind.",
    };
  }

  if (/mash|crush/.test(text)) {
    return {
      how: "Place the ingredient in a suitable bowl. Use a fork or appropriate kitchen tool to press it down repeatedly until it reaches the texture described in the recipe.",
      look: "Check the texture against the recipe. For example, mashed banana should be soft and mostly smooth, while some recipes may need small pieces to remain.",
      tip: "Use a stable bowl and work gradually to avoid making a mess.",
    };
  }

  if (/boil|water|pasta|spaghetti|drain/.test(text)) {
    return {
      how: "Follow the recipe and the food packet instructions. Cooking with boiling water and draining hot food should be handled by an adult. Keep your face and hands away from rising steam.",
      look: "For pasta, check the texture using the packet's recommended cooking guidance. It should be cooked to the texture the recipe requests.",
      tip: "Never pour boiling water or lift a heavy hot pot by yourself. Ask an adult to handle it.",
    };
  }

  if (/preheat|oven|bake|roast/.test(text)) {
    return {
      how: "Check the recipe's stated oven temperature and prepare the correct baking dish or tray. An adult should handle preheating, placing food in the oven and removing hot trays.",
      look: "Use the appearance and doneness checks in the original recipe. Colour alone does not always prove that food is safely cooked.",
      tip: "Use oven gloves and keep the oven door open only as long as necessary. Ask an adult to check that the food is fully cooked.",
    };
  }

  if (/simmer/.test(text)) {
    return {
      how: "Once the mixture reaches the stage described in the recipe, reduce the heat with adult supervision. A simmer is gentler than a full rolling boil.",
      look: "You should see small, gentle bubbles rather than vigorous splashing. Stir as often as the recipe recommends.",
      tip: "Use a suitable saucepan and keep the handle turned away from the edge of the counter.",
    };
  }

  if (/heat|fry|pan|sauté|saute|melt|oil|butter/.test(text)) {
    return {
      how: "Ask an adult to handle the hob and hot pan. Follow the heat level specified in the recipe. Add ingredients carefully and stir with a suitable utensil when instructed.",
      look: "Watch for the changes described in the recipe, such as softening, melting or a change in colour. Avoid letting ingredients burn.",
      tip: "Never leave a hot pan unattended. Keep water away from hot oil and ask an adult to handle any splattering or spills.",
    };
  }

  if (/chicken|beef|lamb|pork|meat|fish|seafood/.test(text)) {
    return {
      how: "Follow the recipe's preparation instructions and ask an adult to supervise cooking. Keep raw meat or seafood separate from cooked food and ready-to-eat ingredients.",
      look: "Do not rely on colour alone to judge whether meat or seafood is safely cooked. Use an appropriate food thermometer and follow the safe temperature guidance for that food.",
      tip: "Wash hands and clean surfaces after handling raw animal products. Never reuse a plate or utensil that touched raw meat without washing it first.",
    };
  }

  if (/add|pour|place|put|transfer/.test(text)) {
    return {
      how: "Read the full instruction first so you know which ingredient is needed and where it belongs. Measure it if the recipe gives an amount, then add it gradually and carefully.",
      look: "Check that the correct ingredient has been added and that it is distributed as the recipe describes.",
      tip: "Keep the remaining ingredients organised so you can easily find the next one.",
    };
  }

  if (/taste|season|salt|pepper/.test(text)) {
    return {
      how: "Follow the quantity in the recipe. If the recipe asks you to adjust seasoning, let the food reach a safe tasting temperature first and use a clean spoon.",
      look: "The flavour should be balanced according to the recipe. Avoid adding large amounts of seasoning at once.",
      tip: "You can usually add a little more seasoning later, so make small adjustments.",
    };
  }

  if (/cool|rest|serve|garnish/.test(text)) {
    return {
      how: "Follow the recipe's finishing instructions. Give the food the resting or cooling time it requires before serving. Ask an adult to handle hot dishes and trays.",
      look: "Check that the food is ready to serve and has cooled enough to handle or eat safely.",
      tip: "Arrange the food neatly and clean the serving area before bringing it to the table.",
    };
  }

  return {
    how: "Read the instruction carefully before starting. Gather the ingredients and equipment you need, then complete the action in small, careful movements. Follow the order given in the recipe.",
    look: "Check the result against the description in the original instruction. Make sure the ingredient or mixture is ready before moving on.",
    tip: "Take your time. It is easier to correct small mistakes when you notice them early.",
  };
}

function DetailSection({ title, text, colors, icon }) {
  return (
    <View style={[styles.detailSection, { borderTopColor: colors.border }]}>
      <Text style={[styles.sectionHeading, { color: colors.primary }]}>
        {icon}  {title}
      </Text>
      <Text style={[styles.detailText, { color: colors.text }]}>
        {text}
      </Text>
    </View>
  );
}

export default function CookingModeScreen({ route, navigation }) {
  const { colors } = useTheme();
  const recipe = route.params?.recipe || {};

  const instructions =
    recipe.recipeInstructions ||
    recipe.description ||
    recipe.cookingDescription ||
    "";

  const steps = getSteps(instructions);
  const [currentStep, setCurrentStep] = useState(0);
  const [finished, setFinished] = useState(false);

  const title = recipe.recipeName || recipe.title || "Your recipe";
  const progress = steps.length
    ? ((currentStep + 1) / steps.length) * 100
    : 0;

  const progressAnimation = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);
  const previousStepRef = useRef(currentStep);
  const stepTransition = useRef(new Animated.Value(1)).current;


  useEffect(() => {
    Animated.timing(progressAnimation, {
      toValue: progress,
      duration: 350,
      useNativeDriver: false,
    }).start();
  }, [progress, progressAnimation]);

  useEffect(() => {
    if (previousStepRef.current === currentStep) return;

    previousStepRef.current = currentStep;
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });

    stepTransition.setValue(0);
    Animated.timing(stepTransition, {
      toValue: 1,
      duration: 230,
      useNativeDriver: true,
    }).start();
  }, [currentStep, stepTransition]);


  const guidance = steps.length
    ? getGuidance(steps[currentStep], recipe)
    : null;

  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : [];

  return (
    <ScrollView
      ref={scrollViewRef}
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={{ color: colors.primary, fontWeight: "700" }}>
          ‹ Back to recipe
        </Text>
      </TouchableOpacity>

      <Text style={[styles.label, { color: colors.muted }]}>
        YOUR COOKING GUIDE
      </Text>

      <Text style={[styles.title, { color: colors.text }]}>
        {title}
      </Text>

      {steps.length === 0 ? (
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={{ color: colors.text }}>
            No cooking instructions are available for this recipe yet.
          </Text>
        </View>
      ) : finished ? (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.done, { color: colors.primary }]}>✓</Text>
          <Text style={[styles.heading, { color: colors.text }]}>
            Cooking guide completed!
          </Text>
          <Text style={[styles.detailText, { color: colors.muted, textAlign: "center" }]}>
            You've reached the end of {title}. Check that everything is safely cooked and ready before serving.
          </Text>

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            onPress={() => {
              setCurrentStep(0);
              setFinished(false);
            }}
          >
            <Text style={styles.buttonText}>Start again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={{ color: colors.primary, fontWeight: "700" }}>
              Back to recipe
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>

          <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.progressRow}>
              <Text style={{ color: colors.muted, fontWeight: "600" }}>
                Step {currentStep + 1} of {steps.length}
              </Text>
              <Text style={{ color: colors.primary, fontWeight: "800" }}>
                {Math.round(progress)}%
              </Text>
            </View>

            <View style={[styles.track, { backgroundColor: colors.border }]}>
              <Animated.View
                style={[
                  styles.fill,
                  {
                    width: progressAnimation.interpolate({
                    inputRange: [0, 100],
                    outputRange: ["0%", "100%"],
                  }),
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>

            <Text style={[styles.stepTitle, { color: colors.text }]}>
              Step {currentStep + 1}
            </Text>
          </View>

          <Animated.View
            style={{
              opacity: stepTransition,
              transform: [{
                translateY: stepTransition.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10, 0],
                }),
              }],
            }}
          >
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionHeading, { color: colors.primary }]}>
              ORIGINAL RECIPE INSTRUCTION
            </Text>

            <Text style={[styles.originalInstruction, { color: colors.text }]}>
              {steps[currentStep]}
            </Text>

            <DetailSection
              title="How to do it"
              icon="①"
              text={guidance.how}
              colors={colors}
            />

            <DetailSection
              title="What to look for"
              icon="②"
              text={guidance.look}
              colors={colors}
            />

            <DetailSection
              title="Helpful tip"
              icon="💡"
              text={guidance.tip}
              colors={colors}
            />
          </View>
          </Animated.View>

          <View style={[styles.ingredientsCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionHeading, { color: colors.primary }]}>
              INGREDIENTS REFERENCE
            </Text>

            {ingredients.length ? (
              ingredients.map((item, index) => (
                <View key={index} style={styles.ingredientRow}>
                  <Text style={[styles.ingredientName, { color: colors.text }]}>
                    {item.ingredientName || item.name || "Ingredient"}
                  </Text>
                  <Text style={{ color: colors.muted }}>
                    {item.measure || item.quantity || ""}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={{ color: colors.muted }}>
                No ingredient list available.
              </Text>
            )}
          </View>

          <View style={[styles.safetyCard, { backgroundColor: colors.surface }]}>
            <Text style={{ color: colors.primary, fontWeight: "800", marginBottom: 6 }}>
              Kitchen safety
            </Text>
            <Text style={{ color: colors.muted, lineHeight: 22 }}>
              Ask an adult to help with knives, graters, hot pans, boiling water and ovens. Follow safe food-handling instructions, especially for raw meat, seafood and eggs.
            </Text>
          </View>


          <View style={styles.controls}>
            <TouchableOpacity
              disabled={currentStep === 0}
              onPress={() => setCurrentStep(currentStep - 1)}
              style={[
                styles.secondaryButton,
                {
                  borderColor: colors.border,
                  opacity: currentStep === 0 ? 0.4 : 1,
                },
              ]}
            >
              <Text style={{ color: colors.text, fontWeight: "700" }}>
                Previous
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                if (currentStep === steps.length - 1) {
                  setFinished(true);
                } else {
                  setCurrentStep(currentStep + 1);
                }
              }}
              style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.buttonText}>
                {currentStep === steps.length - 1 ? "Finish cooking" : "Next step →"}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    ...pageFrame,
    ...pageSpacing,
    maxWidth: 850,
    paddingTop: 58,
  },

  label: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginTop: 25,
  },
  title: {
    fontSize: 29,
    fontWeight: "800",
    marginTop: 8,
    marginBottom: 22,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 22,
    marginTop: 15,
  },
  progressCard: {
    borderWidth: 1,
    borderRadius: 15,
    padding: 18,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  track: {
    height: 9,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 12,
  },
  fill: {
    height: "100%",
    borderRadius: 10,
  },
  stepTitle: {
    fontSize: 19,
    fontWeight: "800",
    marginTop: 15,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 12,
  },
  originalInstruction: {
    fontSize: 19,
    lineHeight: 30,
    fontWeight: "700",
    marginBottom: 12,
  },
  detailSection: {
    borderTopWidth: 1,
    paddingTop: 18,
    marginTop: 15,
  },
  detailText: {
    fontSize: 15,
    lineHeight: 25,
  },
  ingredientsCard: {
    padding: 20,
    borderRadius: 16,
    marginTop: 16,
  },
  ingredientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#B8AAA055",
  },
  ingredientName: {
    flex: 1,
    fontSize: 14,
  },
  safetyCard: {
    marginTop: 16,
    padding: 18,
    borderRadius: 14,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 22,
  },
  primaryButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButton: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    textAlign: "center",
  },
  done: {
    fontSize: 48,
    textAlign: "center",
    marginBottom: 12,
  },
  heading: {
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },
  backButton: {
    alignItems: "center",
    padding: 15,
    marginTop: 10,
  },
});

import { pageSpacing, pageFrame } from "../styles/layout";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";

import { useTheme } from "../context/ThemeContext";
import {
  SHOPPING_KEY,
  loadStoredData,
  saveStoredData,
} from "../utils/foodieTools";

export default function ShoppingListScreen({ navigation }) {
  const { colors } = useTheme();
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState("");
  const [newQuantity, setNewQuantity] = useState("1");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadStoredData(SHOPPING_KEY, [])
      .then((saved) => {
        const safeItems = Array.isArray(saved) ? saved : [];
        setItems(
          safeItems.map((item) => ({
            ...item,
            quantity: Math.max(1, Number(item.quantity) || 1),
          }))
        );
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const updateItems = async (next) => {
    setItems(next);
    try {
      await saveStoredData(SHOPPING_KEY, next);
    } catch {
      Alert.alert("Couldn't save", "Your shopping list could not be saved.");
    }
  };

  const addManualItem = async () => {
    const name = newItem.trim();
    const quantity = Math.floor(Number(newQuantity));

    if (!name) {
      Alert.alert("Enter an item", "Please type the item you want to add.");
      return;
    }

    if (!Number.isFinite(quantity) || quantity < 1) {
      Alert.alert("Invalid quantity", "Please enter a quantity of at least 1.");
      return;
    }

    const normalized = name.toLowerCase().replace(/\s+/g, " ");
    const existing = items.find(
      (item) => item.normalizedName === normalized
    );

    if (existing) {
      const next = items.map((item) =>
        item.id === existing.id
          ? { ...item, quantity: (Number(item.quantity) || 1) + quantity }
          : item
      );
      await updateItems(next);
    } else {
      await updateItems([
        ...items,
        {
          id: `manual_${Date.now()}`,
          name,
          normalizedName: normalized,
          quantity,
          measures: [],
          sources: ["Added manually"],
          checked: false,
        },
      ]);
    }

    setNewItem("");
    setNewQuantity("1");
  };

  const changeQuantity = (id, amount) => {
    const next = items.map((item) => {
      if (item.id !== id) return item;
      const current = Math.max(1, Number(item.quantity) || 1);
      return { ...item, quantity: Math.max(1, current + amount) };
    });
    updateItems(next);
  };

  const toggleItem = (id) => {
    updateItems(
      items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const removeItem = (id) => {
    updateItems(items.filter((item) => item.id !== id));
  };

  const clearChecked = () => {
    updateItems(items.filter((item) => !item.checked));
  };

  const clearAll = () => {
    Alert.alert("Clear shopping list?", "This will remove every item.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear list", style: "destructive", onPress: () => updateItems([]) },
    ]);
  };

  const checkedCount = items.filter((item) => item.checked).length;
  const pendingCount = items.length - checkedCount;

  const cardStyle = {
    backgroundColor: colors.card || colors.surface,
    borderColor: colors.border,
  };

  if (!loaded) {
    return (
      <View style={[styles.container, styles.loading, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Loading your shopping list...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: colors.card || colors.surface }]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={[styles.backButtonText, { color: colors.primary }]}>
            ← Back
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.heading, { color: colors.text }]}>Shopping List</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Keep track of everything you need for your recipes.
        </Text>

        <View style={[styles.summary, cardStyle]}>
          <View>
            <Text style={[styles.summaryNumber, { color: colors.primary }]}>{pendingCount}</Text>
            <Text style={{ color: colors.muted }}>Still needed</Text>
          </View>
          <View>
            <Text style={[styles.summaryNumber, { color: colors.primary }]}>{checkedCount}</Text>
            <Text style={{ color: colors.muted }}>Collected</Text>
          </View>
          <View>
            <Text style={[styles.summaryNumber, { color: colors.primary }]}>{items.length}</Text>
            <Text style={{ color: colors.muted }}>Total items</Text>
          </View>
        </View>

        <View style={[styles.addCard, cardStyle]}>
          <Text style={[styles.addHeading, { color: colors.text }]}>Add an item</Text>
          <TextInput
            value={newItem}
            onChangeText={setNewItem}
            placeholder="What do you need?"
            placeholderTextColor={colors.muted}
            onSubmitEditing={addManualItem}
            returnKeyType="done"
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          />

          <View style={styles.addBottomRow}>
            <View style={styles.quantityPicker}>
              <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700" }}>
                Quantity
              </Text>
              <TouchableOpacity
                onPress={() => setNewQuantity(String(Math.max(1, (Number(newQuantity) || 1) - 1)))}
                style={[styles.quantityButton, { borderColor: colors.border }]}
              >
                <Text style={{ color: colors.text, fontSize: 19 }}>−</Text>
              </TouchableOpacity>
              <TextInput
                value={newQuantity}
                onChangeText={(value) => setNewQuantity(value.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                selectTextOnFocus
                style={[styles.quantityInput, { color: colors.text, borderColor: colors.border }]}
              />
              <TouchableOpacity
                onPress={() => setNewQuantity(String((Number(newQuantity) || 0) + 1))}
                style={[styles.quantityButton, { borderColor: colors.border }]}
              >
                <Text style={{ color: colors.text, fontSize: 19 }}>＋</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={addManualItem}
              style={[styles.addButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.addButtonText}>＋ Add item</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Your items</Text>
          <TouchableOpacity onPress={clearChecked}>
            <Text style={{ color: colors.primary, fontWeight: "700" }}>
              Remove collected
            </Text>
          </TouchableOpacity>
        </View>

        {items.length === 0 ? (
          <View style={[styles.empty, cardStyle]}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Your list is empty</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Add items here or build a list from your meal plan.
            </Text>
          </View>
        ) : (
          items.map((item) => (
            <View key={item.id} style={[styles.item, cardStyle]}>
              <TouchableOpacity
                onPress={() => toggleItem(item.id)}
                style={[
                  styles.check,
                  {
                    borderColor: item.checked ? colors.primary : colors.border,
                    backgroundColor: item.checked ? colors.primary : "transparent",
                  },
                ]}
              >
                {item.checked ? <Text style={styles.checkMark}>✓</Text> : null}
              </TouchableOpacity>

              <View style={styles.itemInfo}>
                <Text
                  style={[
                    styles.itemName,
                    { color: item.checked ? colors.muted : colors.text },
                    item.checked && styles.completed,
                  ]}
                >
                  {item.name}
                </Text>
                {!!item.measures?.length && (
                  <Text style={[styles.itemDetail, { color: colors.muted }]}>
                    {item.measures.join(" + ")}
                  </Text>
                )}
                {!!item.sources?.length && (
                  <Text style={[styles.itemSource, { color: colors.muted }]}>
                    For: {item.sources.join(", ")}
                  </Text>
                )}
              </View>

              <View style={styles.itemQuantity}>
                <TouchableOpacity
                  onPress={() => changeQuantity(item.id, -1)}
                  style={[styles.smallQuantityButton, { borderColor: colors.border }]}
                >
                  <Text style={{ color: colors.text, fontSize: 17 }}>−</Text>
                </TouchableOpacity>
                <Text style={[styles.quantityNumber, { color: colors.text }]}>
                  {Math.max(1, Number(item.quantity) || 1)}
                </Text>
                <TouchableOpacity
                  onPress={() => changeQuantity(item.id, 1)}
                  style={[styles.smallQuantityButton, { borderColor: colors.border }]}
                >
                  <Text style={{ color: colors.text, fontSize: 17 }}>＋</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={() => removeItem(item.id)} hitSlop={10}>
                <Text style={{ color: colors.muted, fontSize: 21 }}>×</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        {items.length > 0 && (
          <TouchableOpacity
            onPress={clearAll}
            style={[styles.clearButton, { borderColor: colors.border }]}
          >
            <Text style={{ color: colors.muted, fontWeight: "700" }}>Clear entire list</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { alignItems: "center", justifyContent: "center" },
  topBar: {
    width: "100%",
    maxWidth: 950,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  backButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 10,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },
  content: {
    ...pageFrame,
    ...pageSpacing,
    maxWidth: 950,
  },

  heading: { fontSize: 29, fontWeight: "800", marginBottom: 6 },
  subtitle: { fontSize: 14, lineHeight: 21, marginBottom: 22 },
  summary: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 20,
  },
  summaryNumber: { fontSize: 25, fontWeight: "800", textAlign: "center" },
  addCard: { borderWidth: 1, borderRadius: 16, padding: 15, marginBottom: 25 },
  addHeading: { fontSize: 16, fontWeight: "800", marginBottom: 11 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  addBottomRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 13,
  },
  quantityPicker: { flexDirection: "row", alignItems: "center", gap: 8 },
  quantityButton: {
    width: 34,
    height: 34,
    borderWidth: 1,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityInput: {
    width: 43,
    height: 34,
    borderWidth: 1,
    borderRadius: 8,
    textAlign: "center",
    fontWeight: "800",
    padding: 0,
  },
  addButton: {
    paddingHorizontal: 19,
    minHeight: 42,
    justifyContent: "center",
    borderRadius: 11,
  },
  addButtonText: { color: "#FFFFFF", fontWeight: "800" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  sectionTitle: { fontSize: 19, fontWeight: "800" },
  empty: {
    padding: 25,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyIcon: { fontSize: 35, marginBottom: 10 },
  emptyTitle: { fontSize: 17, fontWeight: "800", marginBottom: 6 },
  emptyText: { textAlign: "center", lineHeight: 21 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 9,
    gap: 10,
  },
  check: {
    width: 25,
    height: 25,
    borderWidth: 2,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  checkMark: { color: "#FFFFFF", fontWeight: "900" },
  itemInfo: { flex: 1, minWidth: 70 },
  itemName: { fontSize: 15, fontWeight: "700" },
  itemDetail: { fontSize: 12, marginTop: 3 },
  itemSource: { fontSize: 11, marginTop: 3 },
  itemQuantity: { flexDirection: "row", alignItems: "center", gap: 7 },
  smallQuantityButton: {
    width: 29,
    height: 29,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityNumber: { minWidth: 18, textAlign: "center", fontWeight: "800" },
  completed: { textDecorationLine: "line-through" },
  clearButton: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
});

import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Dimensions,
  Switch,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Pokemon,
  findAllPokemons,
  findPokemonByName,
  findPokemonsByPokedexNumber,
  findLegendaryPokemons,
  findPokemonsByTypes,
  findPokemonsByBothTypes,
  findPokemonsByGeneration,
  findPokemonsByTypeAndGeneration,
  findPokemonsByBothTypeAndGeneration,
  findPokemonsByTypeAndLegendary,
} from "../../logic/pokedex";

const { height } = Dimensions.get("window");
const PAGE_SIZE = 20;

const typeColors: Record<string, string> = {
  fire: "#EF4444",
  water: "#3B82F6",
  grass: "#22C55E",
  electric: "#FACC15",
  poison: "#A855F7",
  flying: "#818CF8",
  normal: "#D1D5DB",
};

export default function PokedexScreen() {
  const router = useRouter();

  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [filteredPokemon, setFilteredPokemon] = useState<Pokemon[]>([]);
  const [visiblePokemon, setVisiblePokemon] = useState<Pokemon[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [searchName, setSearchName] = useState("");
  const [pokedexNumber, setPokedexNumber] = useState("");
  const [type1, setType1] = useState("");
  const [type2, setType2] = useState("");
  const [generation, setGeneration] = useState("");
  const [legendary, setLegendary] = useState(false);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    async function loadInitial() {
      const all = await findAllPokemons();
      setAllPokemon(all);
      setFilteredPokemon(all);
      setVisiblePokemon(all.slice(0, PAGE_SIZE));
      setLoading(false);
    }
    loadInitial();
  }, []);

  useEffect(() => {
    setVisiblePokemon(filteredPokemon.slice(0, page * PAGE_SIZE));
  }, [page, filteredPokemon]);

  function loadMore() {
    if (page * PAGE_SIZE < filteredPokemon.length) {
      setPage(p => p + 1);
    }
  }

  function openFilters() {
    setFiltersOpen(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }

  function closeFilters() {
    Animated.timing(slideAnim, {
      toValue: height,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setFiltersOpen(false));
  }

  async function applyFilters() {
    setLoading(true);
    let filtered: Pokemon[] = [];

    if (searchName) {
      const p = await findPokemonByName(searchName);
      filtered = p ? [p] : [];
    } else if (pokedexNumber) {
      const p = await findPokemonsByPokedexNumber(Number(pokedexNumber));
      filtered = p ? [p] : [];
    } else if (legendary && !type1 && !generation) {
      filtered = await findLegendaryPokemons();
    } else if (type1 && !type2 && !generation) {
      filtered = await findPokemonsByTypes([type1]);
    } else if (type1 && type2 && !generation) {
      filtered = await findPokemonsByBothTypes([type1, type2]);
    } else if (!type1 && !type2 && generation) {
      filtered = await findPokemonsByGeneration(Number(generation));
    } else if (type1 && !type2 && generation) {
      filtered = await findPokemonsByTypeAndGeneration([type1], Number(generation));
    } else if (type1 && type2 && generation) {
      filtered = await findPokemonsByBothTypeAndGeneration([type1, type2], Number(generation));
    } else if (legendary && type1) {
      filtered = await findPokemonsByTypeAndLegendary([type1]);
    } else {
      filtered = allPokemon;
    }

    setFilteredPokemon(filtered);
    setPage(1);
    setLoading(false);
    closeFilters();
  }

  function resetFilters() {
    setSearchName("");
    setPokedexNumber("");
    setType1("");
    setType2("");
    setGeneration("");
    setLegendary(false);
    setFilteredPokemon(allPokemon);
    setPage(1);
    closeFilters();
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.pokedexShell}>
        <View style={styles.header}>
          <View style={styles.led} />
        </View>

        <View style={styles.screen}>
          <ScrollView contentContainerStyle={styles.grid} onScrollEndDrag={loadMore}>
            {visiblePokemon.map(pokemon => (
              <TouchableOpacity
                key={pokemon.id}
                style={styles.card}
                onPress={() => router.push(`/pokemon/${pokemon.pokedexNumber}`)}
              >
                <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>
                <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
                <Text style={styles.name}>{pokemon.name}</Text>

                <View style={styles.types}>
                  {pokemon.types.map(t => (
                    <View
                      key={t}
                      style={[styles.typeChip, { backgroundColor: typeColors[t] || "#999" }]}
                    >
                      <Text style={styles.typeText}>{t}</Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      <TouchableOpacity style={styles.fab} onPress={openFilters}>
        <Ionicons name="options" size={26} color="#FFF" />
      </TouchableOpacity>

      {filtersOpen && (
        <>
          <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeFilters} />

          <Animated.View
            style={[
              styles.filters,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.handle} />
            <Text style={styles.filtersTitle}>Filtros</Text>

            <Text style={styles.label}>Nombre</Text>
            <TextInput
              placeholder="Ej: Pikachu"
              value={searchName}
              onChangeText={setSearchName}
              style={styles.input}
            />

            <Text style={styles.label}>Nº Pokédex</Text>
            <TextInput
              placeholder="Ej: 25"
              value={pokedexNumber}
              onChangeText={setPokedexNumber}
              style={styles.input}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Tipos</Text>
            <View style={styles.row}>
              <Picker style={styles.picker} selectedValue={type1} onValueChange={setType1}>
                <Picker.Item label="Tipo 1" value="" />
                {Object.keys(typeColors).map(t => (
                  <Picker.Item key={t} label={t} value={t} />
                ))}
              </Picker>

              <Picker style={styles.picker} selectedValue={type2} onValueChange={setType2}>
                <Picker.Item label="Tipo 2" value="" />
                {Object.keys(typeColors).map(t => (
                  <Picker.Item key={t} label={t} value={t} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Generación</Text>
            <Picker selectedValue={generation} onValueChange={setGeneration}>
              <Picker.Item label="Todas" value="" />
              {[1,2,3,4,5,6,7,8,9].map(g => (
                <Picker.Item key={g} label={`Gen ${g}`} value={String(g)} />
              ))}
            </Picker>

            <View style={styles.legendaryRow}>
              <View style={styles.legendaryLabel}>
                <Ionicons
                  name="star"
                  size={22}
                  color={legendary ? "#FACC15" : "#9CA3AF"}
                />
                <Text style={styles.legendaryText}>Legendario</Text>
              </View>

              <Switch
                value={legendary}
                onValueChange={setLegendary}
                trackColor={{ false: "#D1D5DB", true: "#FDE68A" }}
                thumbColor={legendary ? "#FACC15" : "#F3F4F6"}
              />
            </View>

            <View style={styles.filterButtons}>
              <TouchableOpacity style={styles.reset} onPress={resetFilters}>
                <Text>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.apply} onPress={applyFilters}>
                <Text style={styles.applyText}>Aplicar</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#991B1B", alignItems: "center", justifyContent: "center" },

  pokedexShell: {
    width: "95%",
    height: "95%",
    backgroundColor: "#DC2626",
    borderRadius: 28,
    borderWidth: 4,
    borderColor: "#000",
    padding: 12,
  },

  header: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  led: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#60A5FA", borderWidth: 2, marginRight: 8 },
  headerText: { fontSize: 22, fontWeight: "bold" },

  screen: { flex: 1, backgroundColor: "#E5E7EB", borderRadius: 16, padding: 8, borderWidth: 2 },

  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  card: { width: "48%", backgroundColor: "#FFF", borderRadius: 16, padding: 8, marginBottom: 8, alignItems: "center", borderWidth: 1 },

  number: { fontSize: 12, color: "#555" },
  sprite: { width: 72, height: 72 },
  name: { fontWeight: "bold", textTransform: "capitalize" },

  types: { flexDirection: "row", gap: 4, marginTop: 4 },
  typeChip: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  typeText: { color: "#FFF", fontSize: 12 },

  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 32,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  filters: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: "#FFF",
  paddingHorizontal: 16,
  paddingTop: 16,
  paddingBottom: 45, // 👈 SUBE LOS BOTONES
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  elevation: 10,
},

  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#D1D5DB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },

  filtersTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },

  label: { fontWeight: "600", marginTop: 8 },
  input: { borderWidth: 1, borderRadius: 8, padding: 8, marginTop: 4 },

  row: { flexDirection: "row", gap: 8 },
  picker: { flex: 1 },

  legendaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },

  legendaryLabel: { flexDirection: "row", alignItems: "center", gap: 8 },
  legendaryText: { fontWeight: "600" },

  filterButtons: { flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  reset: { padding: 12, borderRadius: 12, backgroundColor: "#E5E7EB", width: "48%", alignItems: "center" },
  apply: { backgroundColor: "#2563EB", padding: 12, borderRadius: 12, alignItems: "center", width: "48%" },
  applyText: { color: "#FFF", fontWeight: "bold" },

  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
});

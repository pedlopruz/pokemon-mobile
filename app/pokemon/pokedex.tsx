import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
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

import PokedexLayout from "@/components/PokedexLayout";
import PokemonCard from "@/components/PokemonCard";

import {
  Pokemon,
  findAllPokemons,
  findPokemonByName,
  findPokemonsByPokedexNumbers,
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

/* =======================
   COLORES DE TIPOS
======================= */
const typeColors: Record<string, string> = {
  fire: "#e10f0fff",
  water: "#3B82F6",
  grass: "#22C55E",
  electric: "#FACC15",
  ice: "#67E8F9",
  fighting: "#EA580C",
  poison: "#A855F7",
  ground: "#B45309",
  flying: "#818CF8",
  psychic: "#EC4899",
  bug: "#84CC16",
  rock: "#a06909ff",
  ghost: "#4338CA",
  dragon: "#7C3AED",
  dark: "#374151",
  steel: "#9CA3AF",
  fairy: "#F9A8D4",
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

  /* =======================
     CARGA INICIAL
  ======================= */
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
      setPage((p) => p + 1);
    }
  }

  /* =======================
     FILTROS
  ======================= */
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
      filtered = await findPokemonByName(searchName);
    } else if (pokedexNumber) {
      filtered = await findPokemonsByPokedexNumbers(Number(pokedexNumber));
    } else if (legendary && !type1 && !generation) {
      filtered = await findLegendaryPokemons();
    } else if (type1 && !type2 && !generation) {
      filtered = await findPokemonsByTypes([type1]);
    } else if (type1 && type2 && !generation) {
      filtered = await findPokemonsByBothTypes([type1, type2]);
    } else if (!type1 && !type2 && generation) {
      filtered = await findPokemonsByGeneration(Number(generation));
    } else if (type1 && !type2 && generation) {
      filtered = await findPokemonsByTypeAndGeneration(
        [type1],
        Number(generation)
      );
    } else if (type1 && type2 && generation) {
      filtered = await findPokemonsByBothTypeAndGeneration(
        [type1, type2],
        Number(generation)
      );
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

  /* =======================
     LOADING
  ======================= */
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  /* =======================
     RENDER
  ======================= */
  return (
    <PokedexLayout>
      <ScrollView
        contentContainerStyle={styles.grid}
        onScrollEndDrag={loadMore}
        showsVerticalScrollIndicator={false}
      >
        {visiblePokemon.map((pokemon, index) => (
          <View key={pokemon.id} style={styles.cardWrapper}>
            <PokemonCard
              pokemon={pokemon}
              index={index}
              typeColors={typeColors}
              onPress={() =>
                router.push(`/pokemon/${pokemon.name}`)
              }
            />
          </View>
        ))}
      </ScrollView>

      {/* FAB */}
      {!filtersOpen && (
        <TouchableOpacity style={styles.fab} onPress={openFilters}>
          <Ionicons name="options" size={26} color="#FFF" />
        </TouchableOpacity>
      )}

      {/* FILTROS */}
      {filtersOpen && (
        <>
          <TouchableOpacity
            style={styles.overlay}
            activeOpacity={1}
            onPress={closeFilters}
          />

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
              value={searchName}
              onChangeText={setSearchName}
              style={styles.input}
              placeholder="Ej: Lucario"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.label}>Nº Pokédex</Text>
            <TextInput
              value={pokedexNumber}
              onChangeText={setPokedexNumber}
              style={styles.input}
              placeholder="Ej: 448"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.label}>Tipos</Text>
            <View style={styles.row}>
              <Picker
                style={styles.picker}
                selectedValue={type1}
                onValueChange={setType1}
                dropdownIconColor="#000"
              >
                <Picker.Item label="Tipo 1" value="" />
                {Object.keys(typeColors).map((t) => (
                  <Picker.Item key={t} label={t} value={t} />
                ))}
              </Picker>

              <Picker
                style={styles.picker}
                selectedValue={type2}
                onValueChange={setType2}
              >
                <Picker.Item label="Tipo 2" value="" />
                {Object.keys(typeColors).map((t) => (
                  <Picker.Item key={t} label={t} value={t} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Generación</Text>
            <Picker
              selectedValue={generation}
              onValueChange={setGeneration}
              style={styles.picker}
              dropdownIconColor="#000"
              itemStyle={{ color: "#000" }} // 👈 clave en Android
            >
              <Picker.Item label="Todas" value="" />
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                <Picker.Item
                  key={g}
                  label={`Gen ${g}`}
                  value={String(g)}
                  color="#000"
                />
              ))}
            </Picker>


            <View style={styles.legendaryRow}>
              <Text>⭐ Legendario</Text>
              <Switch value={legendary} onValueChange={setLegendary} />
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
    </PokedexLayout>
  );
}

/* =======================
   STYLES
======================= */
const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingBottom: 80,
  },

  cardWrapper: {
    width: "48%",
  },

  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 32,
    zIndex: 20,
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
    padding: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
  input: { borderWidth: 1, borderRadius: 8, padding: 8 },

  row: { flexDirection: "row", gap: 8 },
  picker: {
  flex: 1,
  color: "#000", // 👈 fuerza texto negro
  backgroundColor: "#FFF",
  },
  legendaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },

  filterButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },

  reset: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#E5E7EB",
    width: "48%",
    alignItems: "center",
  },

  apply: {
    backgroundColor: "#2563EB",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    width: "48%",
  },

  applyText: { color: "#FFF", fontWeight: "bold" },
});

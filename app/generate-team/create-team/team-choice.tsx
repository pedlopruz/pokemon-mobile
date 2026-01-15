import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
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
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "react-native";

import PokedexLayout from "@/components/PokedexLayout";
import PokemonCard from "@/components/PokemonCard";
import { saveTeam } from "@/logic/team-saves";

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
} from "@/logic/pokedex";

const { height } = Dimensions.get("window");
const PAGE_SIZE = 20;
const POKEBALL_ICON =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png";

/* =======================
   TIPOS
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

export default function PokedexView() {
  const router = useRouter();
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [filteredPokemon, setFilteredPokemon] = useState<Pokemon[]>([]);
  const [visiblePokemon, setVisiblePokemon] = useState<Pokemon[]>([]);
  const [team, setTeam] = useState<Pokemon[]>([]);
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
     CARGA
  ======================= */
  useEffect(() => {
    async function load() {
      const all = await findAllPokemons();
      setAllPokemon(all);
      setFilteredPokemon(all);
      setVisiblePokemon(all.slice(0, PAGE_SIZE));
      setLoading(false);
    }
    load();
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
     SELECCIÓN DE POKÉMON
  ======================= */
  function handlePokemonPress(pokemon: Pokemon) {
    setTeam((current) => {
      const exists = current.some((p) => p.id === pokemon.id);

      if (exists) {
        return current.filter((p) => p.id !== pokemon.id);
      }

      if (current.length >= 6) {
        Alert.alert("Equipo completo", "Máximo 6 Pokémon");
        return current;
      }

      return [...current, pokemon];
    });
  }

  async function confirmTeam() {
    if (team.length < 2) {
      Alert.alert(
        "Equipo incompleto",
        "Debes seleccionar al menos 2 Pokémon"
      );
      return;
    }

    try {
      const ahora = new Date();
      const opciones = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      } as const;
      let name = `Equipo ${ahora.toLocaleString('es-ES', opciones)}`;
      
      await saveTeam(team, name);
      Alert.alert("Equipo guardado", "Tu equipo se ha guardado correctamente.");
      router.push("/generate-team/show-teams-created");
    } catch (err) {
      console.error("Error guardando equipo:", err);
      Alert.alert("Error", "No se pudo guardar el equipo.");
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
      const p = await findPokemonsByPokedexNumber(Number(pokedexNumber));
      filtered = p ? [p] : [];
    } else if (legendary && !type1 && !generation) {
      filtered = await findLegendaryPokemons();
    } else if (type1 && !type2 && !generation) {
      filtered = await findPokemonsByTypes([type1]);
    } else if (type1 && type2 && !generation) {
      filtered = await findPokemonsByBothTypes([type1, type2]);
    } else if (!type1 && generation) {
      filtered = await findPokemonsByGeneration(Number(generation));
    } else if (type1 && generation) {
      filtered = await findPokemonsByTypeAndGeneration(
        [type1],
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
      {/* CONTADOR */}
      <View style={styles.counterBar}>
        <Text style={styles.counterText}>{team.length} / 6 seleccionados</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.grid}
        onScrollEndDrag={loadMore}
        showsVerticalScrollIndicator={false}
      >
        {visiblePokemon.map((pokemon, index) => {
          const selected = team.some((p) => p.id === pokemon.id);

          return (
            <View key={pokemon.id} style={styles.cardWrapper}>
                <PokemonCard
                    pokemon={pokemon}
                    index={index}
                    typeColors={typeColors}
                    onPress={() => handlePokemonPress(pokemon)}
                />

                {selected && (
                    <Image
                    source={{ uri: POKEBALL_ICON }}
                    style={styles.pokeball}
                    />
                )}
            </View>
          );
        })}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={openFilters}>
        <Ionicons name="options" size={26} color="#FFF" />
      </TouchableOpacity>

      {team.length >=2 && (
        <TouchableOpacity style={styles.confirmButton} onPress={confirmTeam}>
          <Text style={styles.confirmText}>Confirmar equipo</Text>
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
            />

            <Text style={styles.label}>Nº Pokédex</Text>
            <TextInput
              value={pokedexNumber}
              onChangeText={setPokedexNumber}
              style={styles.input}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Tipos</Text>
            <View style={styles.row}>
              <Picker
                style={styles.picker}
                selectedValue={type1}
                onValueChange={setType1}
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
            >
              <Picker.Item label="Todas" value="" />
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                <Picker.Item
                  key={g}
                  label={`Gen ${g}`}
                  value={String(g)}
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

  counterBar: {
    padding: 12,
    alignItems: "center",
  },

  counterText: {
    fontWeight: "bold",
    color: "#22C55E",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingBottom: 140,
  },

  cardWrapper: { width: "48%" },

  selectedCard: {
    borderWidth: 2,
    borderColor: "#2563EB",
    borderRadius: 12,
  },

  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 32,
  },

  confirmButton: {
    position: "absolute",
    bottom: 24,
    alignSelf: "center",
    backgroundColor: "#16A34A",
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 24,
    alignItems: "center",
  },
  confirmText: { color: "#FFF", fontWeight: "bold" },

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

  filtersTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
  input: { borderWidth: 1, borderRadius: 8, padding: 8 },

  legendaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 12,
  },

  filterButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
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
    width: "48%",
    alignItems: "center",
  },

  applyText: { color: "#FFF", fontWeight: "bold" },

  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#D1D5DB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },

  picker: {
  flex: 1,
  color: "#000", // 👈 fuerza texto negro
  backgroundColor: "#FFF",
  },
  row: { flexDirection: "row", gap: 8 },
  label: { fontWeight: "600", marginTop: 8 },
  pokeball: {
  position: "absolute",
  top: 8,
  right: 8,
  width: 28,
  height: 28,
  zIndex: 10,
  opacity: 0.95,
},


});


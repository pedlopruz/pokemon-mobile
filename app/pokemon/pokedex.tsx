import { useEffect, useState } from "react";
import { View, Text, TextInput, ScrollView, Button, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Picker } from "@react-native-picker/picker";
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

const typeColors: Record<string, string> = {
  fire: "#F87171",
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
  rock: "#6B7280",
  ghost: "#4338CA",
  dragon: "#7C3AED",
  dark: "#374151",
  steel: "#9CA3AF",
  fairy: "#F9A8D4",
  normal: "#D1D5DB",
};

export default function PokedexScreen() {
  const router = useRouter();
  const [pokemonList, setPokemonList] = useState<Pokemon[]>([]);
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchName, setSearchName] = useState("");
  const [pokedexNumber, setPokedexNumber] = useState("");
  const [type1, setType1] = useState("");
  const [type2, setType2] = useState("");
  const [generation, setGeneration] = useState("");
  const [legendary, setLegendary] = useState(false);

  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 60;

  // Cargar todos los Pokémon al iniciar
  useEffect(() => {
    async function loadPokemon() {
      try {
        const all = await findAllPokemons();
        setPokemonList(all);
        setAllPokemon(all);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Error al cargar la Pokédex");
        setLoading(false);
      }
    }
    loadPokemon();
  }, []);

  // Aplicar filtros usando funciones offline
  async function applyFilters() {
    setLoading(true);
    setError(null);
    try {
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
        filtered = await findAllPokemons();
      }

      setPokemonList(filtered);
      setPage(1);
      if (filtered.length === 0) setError("No se encontraron Pokémon con esos filtros");
    } catch (err) {
      console.error(err);
      setPokemonList([]);
      setError("Error al aplicar filtros");
    }
    setLoading(false);
  }

  function resetFilters() {
    setSearchName("");
    setPokedexNumber("");
    setType1("");
    setType2("");
    setGeneration("");
    setLegendary(false);
    setPokemonList(allPokemon);
    setPage(1);
    setError(null);
  }

  const start = (page - 1) * ITEMS_PER_PAGE;
  const currentPageData = pokemonList.slice(start, start + ITEMS_PER_PAGE);
  const totalPages = Math.ceil(pokemonList.length / ITEMS_PER_PAGE);

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Cargando Pokédex...</Text>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Panel filtros */}
      <View style={styles.filtersContainer}>
        <TextInput
          placeholder="Buscar nombre..."
          value={searchName}
          onChangeText={setSearchName}
          style={styles.input}
        />
        <TextInput
          placeholder="Nº Pokédex"
          keyboardType="numeric"
          value={pokedexNumber}
          onChangeText={setPokedexNumber}
          style={[styles.input, { width: 100 }]}
        />
        <Picker selectedValue={type1} onValueChange={setType1} style={styles.picker}>
          <Picker.Item label="Tipo 1" value="" />
          {Object.keys(typeColors).map((t) => (
            <Picker.Item key={t} label={t} value={t} />
          ))}
        </Picker>
        <Picker selectedValue={type2} onValueChange={setType2} style={styles.picker}>
          <Picker.Item label="Tipo 2" value="" />
          {Object.keys(typeColors).map((t) => (
            <Picker.Item key={t} label={t} value={t} />
          ))}
        </Picker>
        <Picker selectedValue={generation} onValueChange={setGeneration} style={styles.picker}>
          <Picker.Item label="Generación" value="" />
          {Array.from({ length: 9 }).map((_, i) => (
            <Picker.Item key={i + 1} label={`Gen ${i + 1}`} value={`${i + 1}`} />
          ))}
        </Picker>
        <View style={styles.legendaryContainer}>
          <Text>Legendarios</Text>
          <Button title={legendary ? "Sí" : "No"} onPress={() => setLegendary(!legendary)} />
        </View>
        <Button title="Aplicar" onPress={applyFilters} />
        <Button title="Reset" onPress={resetFilters} color="#888" />
      </View>

      {/* Pokedex */}
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <View style={styles.grid}>
          {currentPageData.map((pokemon) => (
            <TouchableOpacity
              key={pokemon.id}
              style={styles.card}
              onPress={() => router.push(`/pokemon/${pokemon.pokedexNumber}`)}
            >
              <Text style={styles.cardNumber}>#{pokemon.pokedexNumber}</Text>
              <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
              <Text style={styles.cardName}>{pokemon.name}</Text>
              <View style={styles.typesContainer}>
                {pokemon.types?.map((type) => (
                  <View key={type} style={[styles.typeBadge, { backgroundColor: typeColors[type] || "#999" }]}>
                    <Text style={styles.typeText}>{type}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Paginación */}
      {!error && (
        <View style={styles.pagination}>
          <Button title="Anterior" disabled={page === 1} onPress={() => setPage(page - 1)} />
          <Text style={styles.pageText}>
            Página {page} / {totalPages}
          </Text>
          <Button title="Siguiente" disabled={page === totalPages} onPress={() => setPage(page + 1)} />
        </View>
      )}

      {/* Botón volver */}
      <Button title="Volver" onPress={() => router.push("/")} color="#22C55E" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#B91C1C", padding: 12 },
  filtersContainer: { backgroundColor: "#F3F4F6", padding: 8, borderRadius: 12, marginBottom: 12 },
  input: { backgroundColor: "#FFF", padding: 8, borderWidth: 1, borderColor: "#000", marginBottom: 4, borderRadius: 6 },
  picker: { height: 50, backgroundColor: "#FFF", marginBottom: 4 },
  legendaryContainer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  card: { backgroundColor: "#FFF", width: "48%", borderRadius: 12, padding: 8, marginBottom: 8, alignItems: "center", borderWidth: 1, borderColor: "#000" },
  cardNumber: { fontSize: 12, color: "#555" },
  sprite: { width: 80, height: 80, marginVertical: 4 },
  cardName: { fontSize: 16, fontWeight: "bold", textTransform: "capitalize" },
  typesContainer: { flexDirection: "row", gap: 4, marginTop: 4 },
  typeBadge: { borderRadius: 6, paddingHorizontal: 4, paddingVertical: 2 },
  typeText: { fontSize: 12, color: "#FFF", fontWeight: "bold", textTransform: "capitalize" },
  error: { color: "#FFF", textAlign: "center", fontSize: 16, marginVertical: 12 },
  pagination: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 12 },
  pageText: { fontWeight: "bold", fontSize: 16 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { fontSize: 18, color: "#FFF", marginBottom: 12 },
});

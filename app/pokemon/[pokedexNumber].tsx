import { useEffect, useState } from "react";
import { View, Text, ScrollView, Image, Button, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  Pokemon,
  findPokemonsByPokedexNumber,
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

export default function PokemonDetailScreen() {
  const router = useRouter();
  const { pokedexNumber } = useLocalSearchParams();
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [buildPage, setBuildPage] = useState(1);
  const BUILDS_PER_PAGE = 1;

  useEffect(() => {
    async function loadPokemon() {
      try {
        if (!pokedexNumber) throw new Error("Número de Pokédex no proporcionado");

        const data = await findPokemonsByPokedexNumber(Number(pokedexNumber));
        if (!data) {
          setError("Pokémon no encontrado");
        } else {
          // Validar que builds sea array
          if (!data.builds) data.builds = [];
          setPokemon(data);
        }
      } catch (err) {
        console.error(err);
        setError("Error al cargar Pokémon");
      } finally {
        setLoading(false);
      }
    }

    loadPokemon();
  }, [pokedexNumber]);

  if (loading)
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );

  if (error || !pokemon)
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error || "Pokémon no encontrado"}</Text>
      </View>
    );

  const start = (buildPage - 1) * BUILDS_PER_PAGE;
  const currentBuilds = pokemon.builds?.slice(start, start + BUILDS_PER_PAGE) || [];
  const totalBuildPages = Math.ceil((pokemon.builds?.length || 0) / BUILDS_PER_PAGE);

  return (
    <ScrollView style={styles.container}>
      {/* Header Pokémon */}
      <View style={styles.header}>
        <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
        <View>
          <Text style={styles.name}>{pokemon.name}</Text>
          <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>
          <View style={styles.typesContainer}>
            {pokemon.types.length > 0 ? (
              pokemon.types.map((type) => (
                <View key={type} style={[styles.typeBadge, { backgroundColor: typeColors[type] || "#999" }]}>
                  <Text style={styles.typeText}>{type}</Text>
                </View>
              ))
            ) : (
              <Text style={{ color: "#FFF" }}>Sin tipos</Text>
            )}
          </View>
        </View>
      </View>

      {/* Info adicional */}
      <View style={styles.infoContainer}>
        <Text>Generación: {pokemon.generation ?? "Desconocida"}</Text>
        <Text>Legendario: {pokemon.isLegendary ? "Sí" : "No"}</Text>
      </View>

      {/* Builds */}
      {pokemon.builds && pokemon.builds.length > 0 ? (
        <View style={{ marginVertical: 12 }}>
          <Text style={styles.buildTitle}>Builds</Text>
          {currentBuilds.map((build) => (
            <View key={build.id} style={styles.buildCard}>
              <Text>{build.buildText}</Text>
            </View>
          ))}

          {/* Paginación Builds */}
          <View style={styles.pagination}>
            <Button title="Anterior" disabled={buildPage === 1} onPress={() => setBuildPage(buildPage - 1)} />
            <Text>Página {buildPage} / {totalBuildPages}</Text>
            <Button title="Siguiente" disabled={buildPage === totalBuildPages} onPress={() => setBuildPage(buildPage + 1)} />
          </View>
        </View>
      ) : (
        <Text style={{ color: "#FFF", marginVertical: 12 }}>No hay builds disponibles</Text>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: "#B91C1C" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { color: "#FFF", marginTop: 8 },
  error: { color: "#FFF", fontSize: 16 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  sprite: { width: 100, height: 100 },
  name: { fontSize: 24, fontWeight: "bold", textTransform: "capitalize", color: "#FFF" },
  number: { color: "#FFF", fontWeight: "bold" },
  typesContainer: { flexDirection: "row", gap: 6, marginTop: 4 },
  typeBadge: { borderRadius: 6, paddingHorizontal: 4, paddingVertical: 2 },
  typeText: { fontSize: 12, fontWeight: "bold", color: "#FFF", textTransform: "capitalize" },
  infoContainer: { backgroundColor: "#F3F4F6", padding: 8, borderRadius: 12, marginBottom: 12 },
  buildTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 6, color: "#FFF" },
  buildCard: { backgroundColor: "#FFF", padding: 8, borderRadius: 12, marginBottom: 8 },
  pagination: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 8 },
});

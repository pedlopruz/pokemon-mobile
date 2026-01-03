import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  Button,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Pokemon, findPokemonsByPokedexNumber } from "../../logic/pokedex";

/* =======================
   COLORES
======================= */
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

const statColors: Record<string, string> = {
  PS: "#EF4444",
  Ataque: "#F97316",
  Defensa: "#EAB308",
  "Ataque Esp.": "#3B82F6",
  "Defensa Esp.": "#6366F1",
  Velocidad: "#22C55E",
  BST: "#10B981",
};

const statIcons: Record<string, string> = {
  PS: "❤️",
  Ataque: "⚔️",
  Defensa: "🛡️",
  "Ataque Esp.": "✨",
  "Defensa Esp.": "🔮",
  Velocidad: "💨",
  BST: "📊",
};

/* =======================
   BARRA ANIMADA
======================= */
function AnimatedStatBar({
  value,
  max,
  color,
}: {
  value: number;
  max: number;
  color: string;
}) {
  const animated = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(animated, {
      toValue: value,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const width = animated.interpolate({
    inputRange: [0, max],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.statBarBackground}>
      <Animated.View
        style={[styles.statBarFill, { width, backgroundColor: color }]}
      />
    </View>
  );
}

/* =======================
   SCREEN
======================= */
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
        if (!pokedexNumber) throw new Error("Número no proporcionado");
        const data = await findPokemonsByPokedexNumber(Number(pokedexNumber));
        if (!data) setError("Pokémon no encontrado");
        else {
          if (!data.builds) data.builds = [];
          setPokemon(data);
        }
      } catch {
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
        <Text style={{ color: "#FFF", marginTop: 8 }}>Cargando...</Text>
      </View>
    );

  if (!pokemon || error)
    return (
      <View style={styles.centered}>
        <Text style={{ color: "#FFF" }}>{error}</Text>
      </View>
    );

  const bst =
    pokemon.hp +
    pokemon.attack +
    pokemon.defense +
    pokemon.specialAttack +
    pokemon.specialDefense +
    pokemon.speed;

  const builds = pokemon.builds ?? [];
  const start = (buildPage - 1) * BUILDS_PER_PAGE;
  const currentBuilds = builds.slice(start, start + BUILDS_PER_PAGE);
  const totalBuildPages = Math.ceil(builds.length / BUILDS_PER_PAGE);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* =======================
           INFO PRINCIPAL
        ======================= */}
        <View style={styles.whiteCard}>
          <View style={styles.header}>
            <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.name}>{pokemon.name}</Text>
              <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>

              <View style={styles.typesContainer}>
                {pokemon.types.map((type) => (
                  <View
                    key={type}
                    style={[
                      styles.typeBadge,
                      { backgroundColor: typeColors[type] || "#999" },
                    ]}
                  >
                    <Text style={styles.typeText}>{type}</Text>
                  </View>
                ))}
              </View>

              <Text>Generación: {pokemon.generation ?? "Desconocida"}</Text>
              <Text>Legendario: {pokemon.isLegendary ? "Sí" : "No"}</Text>
            </View>
          </View>
        </View>

        {/* =======================
           DAÑO RECIBIDO
        ======================= */}
        <View style={styles.whiteCard}>
          <Text style={styles.sectionTitle}>Daño recibido</Text>

          {[
            { title: "Débil contra", filter: (v: number) => v > 1 },
            { title: "Resistente contra", filter: (v: number) => v > 0 && v < 1 },
            { title: "Daño neutro", filter: (v: number) => v === 1 },
            { title: "Inmune a", filter: (v: number) => v === 0 },
          ].map((section) => (
            <View key={section.title}>
              <Text style={styles.effectivenessTitle}>{section.title}:</Text>
              <View style={styles.effectivenessTypes}>
                {Object.entries(pokemon.typeEffectiveness)
                  .filter(([_, v]) => section.filter(v))
                  .map(([type, v]) => (
                    <View
                      key={type}
                      style={[
                        styles.effectivenessBadge,
                        { backgroundColor: typeColors[type] || "#999" },
                      ]}
                    >
                      <Text style={styles.effectivenessText}>
                        {type.toUpperCase()} ×{v}
                      </Text>
                    </View>
                  ))}
              </View>
            </View>
          ))}
        </View>

        {/* =======================
           ESTADÍSTICAS + BST
        ======================= */}
        <View style={styles.whiteCard}>
          <Text style={styles.sectionTitle}>Estadísticas Base</Text>

          {[
            { label: "PS", value: pokemon.hp, max: 200 },
            { label: "Ataque", value: pokemon.attack, max: 200 },
            { label: "Defensa", value: pokemon.defense, max: 200 },
            { label: "Ataque Esp.", value: pokemon.specialAttack, max: 200 },
            { label: "Defensa Esp.", value: pokemon.specialDefense, max: 200 },
            { label: "Velocidad", value: pokemon.speed, max: 200 },
            { label: "BST", value: bst, max: 720 },
          ].map((stat) => (
            <View key={stat.label} style={styles.statRow}>
              <Text style={styles.statLabel}>
                {statIcons[stat.label]} {stat.label}
              </Text>

              <AnimatedStatBar
                value={stat.value}
                max={stat.max}
                color={statColors[stat.label]}
              />

              <Text style={styles.statValue}>{stat.value}</Text>
            </View>
          ))}
        </View>

        {/* =======================
           BUILDS (SIN TOCAR)
        ======================= */}
        {builds.length > 0 ? (
          <View style={{ marginVertical: 12 }}>
            <Text style={styles.buildTitle}>Builds</Text>

            {currentBuilds.map((build) => (
              <View key={build.id} style={styles.buildCard}>
                <Text>{build.buildText}</Text>
              </View>
            ))}

            <View style={styles.pagination}>
              <Button
                title="Anterior"
                disabled={buildPage === 1}
                onPress={() => setBuildPage(buildPage - 1)}
              />
              <Text>
                Página {buildPage} / {totalBuildPages}
              </Text>
              <Button
                title="Siguiente"
                disabled={buildPage === totalBuildPages}
                onPress={() => setBuildPage(buildPage + 1)}
              />
            </View>
          </View>
        ) : (
          <Text style={{ color: "#FFF", marginVertical: 12 }}>
            No hay builds disponibles
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* =======================
   STYLES
======================= */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: "#B91C1C" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  whiteCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  header: { flexDirection: "row", alignItems: "center" },
  sprite: { width: 100, height: 100 },
  name: { fontSize: 24, fontWeight: "bold", textTransform: "capitalize" },
  number: { fontWeight: "bold" },

  typesContainer: { flexDirection: "row", gap: 6, marginTop: 4 },
  typeBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  typeText: { color: "#FFF", fontWeight: "bold", textTransform: "capitalize" },

  sectionTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 8 },

  effectivenessTitle: { fontWeight: "bold", marginTop: 6 },
  effectivenessTypes: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  effectivenessBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  effectivenessText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },

  statRow: { flexDirection: "row", alignItems: "center", marginVertical: 4 },
  statLabel: { width: 120, fontWeight: "bold" },
  statBarBackground: {
    flex: 1,
    height: 12,
    backgroundColor: "#E5E7EB",
    borderRadius: 8,
    marginHorizontal: 6,
    overflow: "hidden",
  },
  statBarFill: { height: 12, borderRadius: 8 },
  statValue: { width: 40, textAlign: "right", fontWeight: "bold" },

  buildTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 6, color: "#FFF" },
  buildCard: {
    backgroundColor: "#FFF",
    padding: 8,
    borderRadius: 12,
    marginBottom: 8,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8,
  },
});

import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import * as FileSystem from "expo-file-system/legacy";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Sharing from "expo-sharing";

import { Pokemon } from "../../../logic/pokedex";
import { getTeamById } from "../../../logic/team-saves";

import { TeamAnalysis } from "../../../components/TeamAnalysis";
import { TeamStatsProfile } from "../../../components/TeamStatsProfile";
import {
  analyzeTeamTypes,
  analyzeTeamStats,
  generateTeamTxt,
} from "../../../logic/team-generator";

const BUILDS_PER_PAGE = 1;

const typeColors: Record<string, string> = {
  fire: "#EF4444",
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

export default function SavedTeamDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [team, setTeam] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBuilds, setSelectedBuilds] = useState<Record<number, number>>(
    {}
  );
  const [buildPages, setBuildPages] = useState<Record<number, number>>({});

  /* =======================
     CARGA DEL EQUIPO
  ======================= */
  useEffect(() => {
    async function loadTeam() {
      try {
        if (!id) return;

        const data = await getTeamById(Number(id));

        if (!data) {
          setTeam([]);
          return;
        }

        const safeData = data.pokemons;

        const pages: Record<number, number> = {};
        const selections: Record<number, number> = {};

        safeData.forEach((p) => {
          pages[p.id] = 1;
          selections[p.id] = p.builds?.length ? p.builds[0].id : 0;
        });

        setTeam(safeData);
        setBuildPages(pages);
        setSelectedBuilds(selections);
      } catch (err) {
        console.error("Error cargando equipo:", err);
        Alert.alert("Error", "No se pudo cargar el equipo");
      } finally {
        setLoading(false);
      }
    }

    loadTeam();
  }, [id]);

  /* =======================
     BUILDS
  ======================= */
  const changeBuildPage = (
    pokemonId: number,
    delta: number,
    totalPages: number
  ) => {
    setBuildPages((prev) => ({
      ...prev,
      [pokemonId]: Math.min(
        Math.max(1, (prev[pokemonId] || 1) + delta),
        totalPages
      ),
    }));
  };

  const selectBuild = (pokemonId: number, buildId: number) => {
    setSelectedBuilds((prev) => ({
      ...prev,
      [pokemonId]: buildId,
    }));
  };

  /* =======================
     TXT
  ======================= */
  const downloadTxt = async () => {
    try {
      const txt = generateTeamTxt(team);
      const fileUri = `${FileSystem.documentDirectory}team-${id}.txt`;

      await FileSystem.writeAsStringAsync(fileUri, txt, {
        encoding: "utf8",
      });

      await Sharing.shareAsync(fileUri);
    } catch (err) {
      console.error("Error generando TXT:", err);
      Alert.alert("Error", "No se pudo generar el archivo TXT");
    }
  };

  /* =======================
     RENDER
  ======================= */
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={styles.loading}>Cargando equipo...</Text>
      </View>
    );
  }

  if (team.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loading}>Equipo vacío</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ANÁLISIS */}
        <TeamAnalysis data={analyzeTeamTypes(team)} teamSize={team.length} />
        <TeamStatsProfile data={analyzeTeamStats(team)} />

        {/* TXT */}
        <TouchableOpacity style={styles.downloadBtn} onPress={downloadTxt}>
          <Text style={styles.downloadText}>Descargar TXT del equipo</Text>
        </TouchableOpacity>

        {/* POKÉMON */}
        {team.map((pokemon) => {
          const totalPages = Math.ceil(
            (pokemon.builds?.length || 0) / BUILDS_PER_PAGE
          );
          const page = buildPages[pokemon.id] || 1;
          const start = (page - 1) * BUILDS_PER_PAGE;
          const currentBuilds =
            pokemon.builds?.slice(start, start + BUILDS_PER_PAGE) || [];

          return (
            <View key={pokemon.id} style={styles.card}>
              <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
              <Text style={styles.name}>{pokemon.name}</Text>
              <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>

              <View style={styles.types}>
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

              {/* BUILDS */}
              {currentBuilds.map((build) => (
                <TouchableOpacity
                  key={build.id}
                  style={[
                    styles.buildCard,
                    selectedBuilds[pokemon.id] === build.id &&
                      styles.buildSelected,
                  ]}
                  onPress={() => selectBuild(pokemon.id, build.id)}
                >
                  <Text>{build.buildText}</Text>

                  {selectedBuilds[pokemon.id] === build.id && (
                    <Image
                      source={{
                        uri: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png",
                      }}
                      style={styles.pokeballIcon}
                    />
                  )}
                </TouchableOpacity>
              ))}

              {pokemon.builds && pokemon.builds.length > 1 && (
                <View style={styles.pagination}>
                  <TouchableOpacity
                    disabled={page === 1}
                    onPress={() =>
                      changeBuildPage(pokemon.id, -1, totalPages)
                    }
                  >
                    <Text style={styles.pageBtn}>Anterior</Text>
                  </TouchableOpacity>

                  <Text>
                    {page}/{totalPages}
                  </Text>

                  <TouchableOpacity
                    disabled={page === totalPages}
                    onPress={() =>
                      changeBuildPage(pokemon.id, 1, totalPages)
                    }
                  >
                    <Text style={styles.pageBtn}>Siguiente</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

/* =======================
       STYLES
======================= */

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#7F1D1D",
  },

  container: {
    flex: 1,
    backgroundColor: "#7F1D1D",
    padding: 12,
  },

  scrollContent: {
    paddingBottom: 40,
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loading: {
    color: "#FFF",
    marginTop: 12,
    fontSize: 16,
  },

  card: {
    backgroundColor: "#EF4444",
    borderRadius: 20,
    padding: 12,
    marginBottom: 16,
    alignItems: "center",
  },

  sprite: {
    width: 100,
    height: 100,
  },

  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFF",
    textTransform: "capitalize",
  },

  number: {
    color: "#FFF",
  },

  types: {
    flexDirection: "row",
    gap: 6,
    marginVertical: 6,
  },

  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },

  typeText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 12,
  },

  buildCard: {
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    padding: 8,
    marginTop: 8,
    width: "100%",
  },

  buildSelected: {
    borderWidth: 2,
    borderColor: "#000",
    backgroundColor: "#E5E7EB",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 8,
  },

  pageBtn: {
    fontWeight: "bold",
  },

  downloadBtn: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 12,
    marginVertical: 16,
  },

  downloadText: {
    color: "#FFF",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },

  pokeballIcon: {
    width: 28,
    height: 28,
    position: "absolute",
    top: 5,
    right: 5,
  },
});

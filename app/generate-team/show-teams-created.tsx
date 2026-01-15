import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Image,
  Alert,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

import { deleteSavedTeam } from "@/logic/team-saves";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import PokedexLayout from "@/components/PokedexLayout";
import { loadSavedTeams, clearAllSavedTeams } from "@/logic/team-saves";
import { TeamSave } from "@/logic/team-saves";

export default function SavedTeamsScreen() {
  const [teams, setTeams] = useState<TeamSave[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Animaciones para cada card
  const slideAnims = useRef<Animated.Value[]>([]).current;
  const opacityAnims = useRef<Animated.Value[]>([]).current;

  /* =======================
       CARGA DE EQUIPOS
  ======================= */

  useFocusEffect(
    useCallback(() => {
      loadTeams();
    }, [])
  );
  useEffect(() => {
    async function load() {
      const saved = await loadSavedTeams();
      console.log("📦 Equipos que se van a setear en estado:", saved); // ✅ Depuración
      setTeams(saved);

      // inicializamos animaciones
      saved.forEach((_, i) => {
        slideAnims[i] = new Animated.Value(50);
        opacityAnims[i] = new Animated.Value(0);
      });

      // animaciones secuenciales
      const animations = saved.map((_, i) =>
        Animated.parallel([
          Animated.timing(slideAnims[i], {
            toValue: 0,
            duration: 400,
            delay: i * 150,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnims[i], {
            toValue: 1,
            duration: 400,
            delay: i * 150,
            useNativeDriver: true,
          }),
        ])
      );
      Animated.stagger(100, animations).start();

      setLoading(false); // ✅ Fin de carga
    }
    load();
  }, []);

  const handleClearAll = () => {
    Alert.alert(
      "Borrar todos los equipos",
      "¿Estás seguro de que quieres borrar todos los equipos guardados? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar",
          style: "destructive",
          onPress: async () => {
            await clearAllSavedTeams();
            setTeams([]);
          },
        },
      ]
    );
  };

  const loadTeams = async () => {
    setLoading(true);
    const saved = await loadSavedTeams();
    setTeams(saved);
    setLoading(false);
  };

  const handleDeleteTeam = (teamId: number) => {
    Alert.alert(
      "Borrar equipo",
      "¿Quieres borrar este equipo?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar",
          style: "destructive",
          onPress: async () => {
            await deleteSavedTeam(teamId);
            setTeams((prev) => prev.filter((t) => t.id !== teamId));
          },
        },
      ]
    );
  };

  /* ---------------- Función para editar ---------------- */
  const handleEditTeam = (teamId: number) => {
    router.push({
      pathname: "/generate-team/update-team/[id]",
      params: { id: teamId },
    });
  };


  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  return (
    <PokedexLayout>
      <ScrollView contentContainerStyle={styles.container}>
        {teams.length === 0 && (
          <Text style={styles.emptyText}>
            No tienes equipos guardados todavía
          </Text>
        )}

        {teams.map((team, index) => (
          <Animated.View
            key={team.id}
            style={{
              transform: [{ translateY: slideAnims[index] }],
              opacity: opacityAnims[index],
            }}
          >
            <TouchableOpacity
              style={styles.teamCard}
              onPress={() => router.push({
                pathname: "/generate-team/create-team/[id]",
                params: { id: team.id }
              })}
              activeOpacity={0.8}
            >
              {/* HEADER */}
              <View style={styles.teamHeader}>
              <View>
                <Text style={styles.teamTitle}>{team.name}</Text>
                <Text style={styles.teamCount}>
                  {team.pokemons.length} Pokémon
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                {/* Botón de edición */}
                <TouchableOpacity
                  onPress={() => handleEditTeam(team.id)}
                  hitSlop={10}
                >
                  <Ionicons name="pencil-outline" size={20} color="#fffefe" />
                </TouchableOpacity>

                {/* Botón de borrar */}
                <TouchableOpacity
                  onPress={() => handleDeleteTeam(team.id)}
                  hitSlop={10}
                >
                  <Ionicons name="trash-outline" size={20} color="#fffefe" />
                </TouchableOpacity>
              </View>
            </View>

              {/* POKÉMON */}
              <View style={styles.pokemonRow}>
                {team.pokemons.map((pokemon) => (
                  <View
                    key={pokemon.id}
                    style={{ alignItems: "center", marginRight: 8 }}
                  >
                    <Image
                      source={{ uri: pokemon.spriteUrl }}
                      style={styles.sprite}
                    />
                    <Text style={{ color: "#FFF", fontSize: 10 }}>
                      {pokemon.name}
                    </Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </ScrollView>

      {teams.length > 0 && (
        <TouchableOpacity style={styles.clearButton} onPress={handleClearAll}>
          <Text style={styles.clearButtonText}>Borrar todos</Text>
        </TouchableOpacity>
      )}
    </PokedexLayout>
  );
}

/* =======================
       STYLES
======================= */
const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  container: { padding: 16, paddingBottom: 32 },

  emptyText: { color: "#f8f9fa", textAlign: "center", marginTop: 32 },

  teamCard: {
  backgroundColor: "#e81212",
  borderRadius: 16,
  paddingVertical: 20,
  paddingHorizontal: 30,
  marginBottom: 16,
  marginHorizontal: -10, // ⬅️ margen a izquierda y derecha
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.3,
  shadowRadius: 6,
  elevation: 6,
},


  teamHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },

  teamTitle: { fontSize: 18, fontWeight: "bold", color: "#FFF" },

  teamCount: { color: "#fafbfe" },

  pokemonRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },

  sprite: { width: 40, height: 40 },

  clearButton: {
    backgroundColor: "#DC2626",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 16,
  },

  clearButtonText: { color: "#FFF", fontWeight: "bold" },
});

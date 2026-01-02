import { View, Text, StyleSheet, Pressable, Image, Animated, Dimensions } from 'react-native';
import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -15,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>

      {/* ESQUINAS */}
      <Animated.Image
        source={require('../assets/images/charizard.png')}
        style={[
          styles.cornerImage,
          styles.topLeft,
          styles.fireGlow,
          { transform: [{ translateY: floatAnim }] },
        ]}
      />

      <Animated.Image
        source={require('../assets/images/blastoise.png')}
        style={[
          styles.cornerImage,
          styles.topRight,
          styles.waterGlow,
          { transform: [{ translateY: floatAnim }] },
        ]}
      />

      <Animated.Image
        source={require('../assets/images/pikachu.png')}
        style={[
          styles.cornerImage,
          styles.bottomLeft,
          styles.electricGlow,
          { transform: [{ translateY: floatAnim }] },
        ]}
      />

      <Animated.Image
        source={require('../assets/images/venasaur.png')}
        style={[
          styles.cornerImage,
          styles.bottomRight,
          styles.plantGlow,
          { transform: [{ translateY: floatAnim }] },
        ]}
      />

      {/* BOTÓN POKEDEX */}
      <Pressable
        style={[styles.card, styles.leftCard]}
        onPress={() => router.push('/pokemon/pokedex')}
      >
        <Image
          source={require('../assets/images/pokemon-icon.png')}
          style={styles.cardImage}
        />
        <View style={styles.cardOverlay}>
          <Text style={styles.cardText}>Pokedex</Text>
        </View>
      </Pressable>

      {/* BOTÓN GENERAR EQUIPO */}
      <Pressable
        style={[styles.card, styles.rightCard]}
        onPress={() => router.push('/generate-team/generate-team')}
      >
        <Image
          source={require('../assets/images/team-icon.png')}
          style={styles.cardImage}
        />
        <View style={styles.cardOverlay}>
          <Text style={styles.cardText}>Generar Equipo</Text>
        </View>
      </Pressable>

    </View>
  );
}

const CARD_SIZE = width * 0.48;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ESQUINAS */
  cornerImage: {
    position: 'absolute',
    width: 180,
    height: 180,
    resizeMode: 'contain',
  },
  topLeft: { top: 0, left: 0 },
  topRight: { top: 0, right: 0 },
  bottomLeft: { bottom: 0, left: 0 },
  bottomRight: { bottom: 0, right: 0 },

  /* GLOWS */
  fireGlow: {
    shadowColor: '#ff4500',
    shadowOpacity: 0.9,
    shadowRadius: 20,
  },
  waterGlow: {
    shadowColor: '#00aaff',
    shadowOpacity: 0.9,
    shadowRadius: 20,
  },
  electricGlow: {
    shadowColor: '#ffee00',
    shadowOpacity: 0.9,
    shadowRadius: 20,
  },
  plantGlow: {
    shadowColor: '#22ff88',
    shadowOpacity: 0.9,
    shadowRadius: 20,
  },

  /* TARJETAS */
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'absolute',
    elevation: 10,
    
  
  },

  leftCard: {
    left: width * 0.05,
    top: '35%',
    transform: [
    { rotate: '-5deg' },
    { translateY: -30 }, // la sube 30px
  ],
  },

  rightCard: {
    right: width * 0.05,
    bottom: '25%',
    transform: [{ rotate: '5deg' }],
  },

  cardImage: {
    width: '100%',
    height: '100%',
  },

  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingVertical: 12,
    alignItems: 'center',
  },

  cardText: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
});



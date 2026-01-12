import { useEffect, useRef } from "react";
import { Animated, Image, StyleProp, ImageStyle } from "react-native";
import { Pokemon } from "@/logic/pokedex";

type Props = {
  pokemon: Pokemon;
  index: number;
  style?: StyleProp<ImageStyle>;
};

export default function AnimatedSprite({ pokemon, index, style }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        delay: index * 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.Image
      source={{
        uri: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`,
      }}
      style={[
        style,
        {
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
}

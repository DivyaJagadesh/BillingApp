import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen({ navigation }) {
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Typewriter effect
  const [tagline, setTagline] = useState('');
  const [cursorVisible, setCursorVisible] = useState(true);
  const fullTagline = '⚙️ Powering Excellence Since 1995';

  useEffect(() => {
    // Fade + Scale
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Floating Logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -12,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 12,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Pulsing Button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.07,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Typewriter effect
    let i = 0;
    const interval = setInterval(() => {
      setTagline(fullTagline.slice(0, i + 1));
      i++;
      if (i === fullTagline.length) clearInterval(interval);
    }, 70);

    // Cursor blink
    const cursorBlink = setInterval(() => {
      setCursorVisible(prev => !prev);
    }, 500);

    return () => {
      clearInterval(interval);
      clearInterval(cursorBlink);
    };
  }, []);

  return (
    <LinearGradient colors={['#EBF5FB', '#FFFFFF']} style={styles.container}>
      {/* Glowing Floating Logo */}
      <Animated.View
        style={[
          styles.logoGlow,
          { transform: [{ scale: scaleAnim }, { translateY: floatAnim }] },
        ]}
      >
        <View style={styles.logoWrapper}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
      </Animated.View>

      {/* Company Info */}
      <Animated.Text style={[styles.title, { opacity: fadeAnim }]}>
        Vivek Industries
      </Animated.Text>
      <Animated.Text style={[styles.subtitle, { opacity: fadeAnim }]}>
        Grinder Stone & Spares
      </Animated.Text>

      {/* Typewriter tagline */}
      <LinearGradient
        colors={['#1F618D', '#2980B9']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ borderRadius: 5, paddingHorizontal: 3, marginBottom: 20 }}
      >
        <Text style={styles.tagline}>
          {tagline}
          {cursorVisible && <Text style={{ color: '#fff' }}>|</Text>}
        </Text>
      </LinearGradient>

      {/* CTA Button with Pulse */}
      <Animated.View
        style={{ transform: [{ scale: pulseAnim }], width: '75%', marginTop: 50 }}
      >
        <TouchableOpacity onPress={() => navigation.navigate('Invoices')}>
          <LinearGradient
            colors={['#1F618D', '#3498DB']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>📄 Generate Invoice</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Footer */}
      <Animated.Text style={[styles.footer, { opacity: fadeAnim }]}>
        © 2025 Vivek Industries. All rights reserved.
      </Animated.Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logoGlow: {
    padding: 6,
    borderRadius: 150,
    backgroundColor: '#fff',
    elevation: 15,
    shadowColor: '#3498DB',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 14,
    marginBottom: 20,
  },
  logoWrapper: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 190,
    height: 190,
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#1A5276',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1.3,
  },
  subtitle: {
    fontSize: 18,
    color: '#5D6D7E',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  tagline: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 35,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    elevation: 8,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.7,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    fontSize: 12,
    color: '#7B8D93',
    textAlign: 'center',
  },
});

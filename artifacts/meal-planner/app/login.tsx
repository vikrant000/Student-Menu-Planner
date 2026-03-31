import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/lib/auth";

const SAGE = "#4a7c59";
const AMBER = "#d4843a";
const BEIGE = "#f8f6f1";
const DARK = "#2d2d2d";
const MUTED = "#8a8a8a";

export default function LoginScreen() {
  const { login, isLoading } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.heroSection}>
          <View style={styles.logoMark}>
            <Text style={styles.logoEmoji}>🥗</Text>
          </View>
          <Text style={styles.appName}>FreshWeek</Text>
          <Text style={styles.tagline}>
            Smart meal planning for{"\n"}busy college students
          </Text>
        </View>

        <View style={styles.featuresSection}>
          <FeatureRow icon="📅" text="Weekly menus in seconds" />
          <FeatureRow icon="🛒" text="Auto-generated grocery lists" />
          <FeatureRow icon="🎯" text="Filtered to your diet" />
        </View>

        <View style={styles.ctaSection}>
          <Pressable
            style={({ pressed }) => [
              styles.loginButton,
              pressed && styles.loginButtonPressed,
            ]}
            onPress={login}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginButtonText}>Get started</Text>
            )}
          </Pressable>

          <Text style={styles.disclaimer}>
            Free to use · No credit card required
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

function FeatureRow({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.featureIcon}>
        <Text style={styles.featureEmoji}>{icon}</Text>
      </View>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BEIGE,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: "space-between",
    paddingTop: 60,
    paddingBottom: 40,
  },
  heroSection: {
    alignItems: "center",
    gap: 12,
  },
  logoMark: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: SAGE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    shadowColor: SAGE,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  logoEmoji: {
    fontSize: 38,
  },
  appName: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: DARK,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: "Inter_400Regular",
    fontSize: 17,
    color: MUTED,
    textAlign: "center",
    lineHeight: 26,
    marginTop: 4,
  },
  featuresSection: {
    gap: 16,
    paddingVertical: 8,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${SAGE}18`,
    alignItems: "center",
    justifyContent: "center",
  },
  featureEmoji: {
    fontSize: 20,
  },
  featureText: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: DARK,
  },
  ctaSection: {
    gap: 14,
    alignItems: "center",
  },
  loginButton: {
    backgroundColor: SAGE,
    borderRadius: 16,
    paddingVertical: 17,
    width: "100%",
    alignItems: "center",
    shadowColor: SAGE,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  loginButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  loginButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: "#fff",
    letterSpacing: 0.2,
  },
  disclaimer: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: MUTED,
  },
});

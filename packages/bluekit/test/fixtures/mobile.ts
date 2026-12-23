/** React Native code to test the mobile audit with. None of it runs. */
type File = { path: string; content: string };

/** A theme that follows the phone's setting, read through a hook. */
export const theme: File = { path: "src/ui/colors.ts", content: `
import { useColorScheme } from "react-native";
export const light = { background: "#F7FAF8", surface: "#FFFFFF", text: "#181C19", textMuted: "#5F6360", primary: "#3F5F4B", onPrimary: "#FFFFFF", border: "#8C908D" };
export const dark: typeof light = { background: "#101210", surface: "#171A18", text: "#ECEFED", textMuted: "#B4B9B6", primary: "#8CAE98", onPrimary: "#111111", border: "#6C706D" };
export const usePalette = () => (useColorScheme() === "dark" ? dark : light);
export const space = { sm: 8, md: 16, lg: 24 };
` };

/** An Expo screen in TypeScript with nothing wrong in it. */
export const goodScreen: File = { path: "src/today/TodayScreen.tsx", content: `
import { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus } from "lucide-react-native";
import { space, usePalette } from "../ui/colors";

export function TodayScreen({ goals, open, start, add }: Props) {
  const c = usePalette(), insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(c), [c]);
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>Today</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Add a goal" onPress={add} android_ripple={{ color: c.border }} style={({ pressed }) => [styles.add, pressed && { opacity: 0.6 }]}>
          <Plus size={24} color={c.primary} />
        </Pressable>
      </View>
      <FlatList
        data={goals}
        automaticallyAdjustKeyboardInsets
        ListHeaderComponent={open ? (
          <Pressable accessibilityRole="button" onPress={() => start(open)} style={({ pressed }) => [styles.resume, pressed && { opacity: 0.8 }]}>
            <Text style={styles.resumeText}>Go on with {open.title}</Text>
          </Pressable>
        ) : undefined}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => start(item)} style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.border }]}>
            <Text style={styles.name}>{item.title}</Text>
            <Text style={styles.detail}>{item.minutes} minutes</Text>
          </Pressable>
        )}
      />
      <TextInput accessibilityLabel="Note for today" style={styles.field} />
    </View>
  );
}
const makeStyles = (c: ReturnType<typeof usePalette>) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background, paddingHorizontal: space.md },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 30, lineHeight: 36, fontWeight: "600", color: c.text },
  add: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  resume: { minHeight: 56, justifyContent: "center", paddingHorizontal: space.md, borderRadius: 8, backgroundColor: c.primary },
  resumeText: { fontSize: 17, lineHeight: 24, fontWeight: "600", color: c.onPrimary },
  row: { minHeight: 56, paddingVertical: space.sm, justifyContent: "center" },
  name: { fontSize: 17, lineHeight: 24, color: c.text },
  detail: { fontSize: 15, lineHeight: 21, color: c.textMuted },
  field: { minHeight: 48, fontSize: 17, color: c.text },
});
` };

/** The same screen as a template would make it. */
export const poorScreen: File = { path: "src/home/HomeScreen.tsx", content: `
import { useEffect, useState } from "react";
import { Animated, Dimensions, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function HomeScreen({ tasks, open, float }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { setInterval(() => setSeconds((s) => s + 1), 1000); }, []);
  useEffect(() => { Animated.loop(Animated.timing(float, { toValue: -8, duration: 1400, useNativeDriver: true })).start(); }, []);
  return (
    <SafeAreaView style={styles.screen}>
      <LinearGradient colors={["#7C3AED", "#2563EB"]} style={styles.hero}>
        <Text style={styles.hello}>Welcome back, superstar!</Text>
      </LinearGradient>
      <Text style={styles.eyebrow}>Your week</Text>
      <Text style={styles.eyebrow}>Trusted by 10,000+ users</Text>
      <Text style={styles.sub}>You lost your 12-day streak</Text>
      <View style={styles.card}>
        <View style={styles.card}><Text style={styles.name}>Focus</Text></View>
      </View>
      <TouchableOpacity onPress={open} style={styles.icon}>
        <Ionicons name="add" size={18} color="#fff" />
      </TouchableOpacity>
      <TextInput placeholder="Password" secureTextEntry />
      <ScrollView>{tasks.map((t) => <Pressable key={t.id} onPress={() => open(t)}><Text allowFontScaling={false} style={styles.name}>{t.name}</Text></Pressable>)}</ScrollView>
      <Modal visible><Text style={styles.name}>Done</Text></Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  hero: { height: 280, width },
  hello: { fontSize: 46, fontWeight: "800", color: "#fff" },
  eyebrow: { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#9CA3AF" },
  sub: { fontSize: 14, color: "#9CA3AF", fontFamily: "Inter-Regular" },
  card: { borderRadius: 24, padding: 16, backgroundColor: "#F3F4F6" },
  icon: { width: 20, height: 20 },
  name: { fontSize: 16, lineHeight: 14, color: "#111827" },
});
` };

/** A bare app in JavaScript, with styles inline and Platform.select. */
export const bareJs: File = { path: "App.js", content: `
import React from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";
export default class App extends React.Component {
  render() {
    return (
      <View style={{ flex: 1, backgroundColor: "white" }}>
        <TouchableOpacity accessibilityRole="button" onPress={this.save} style={{ ...Platform.select({ ios: { height: 44 }, android: { height: 36 } }) }}>
          <Text style={{ color: Platform.OS === "android" ? "#BBBBBB" : "#222222", fontSize: 16 }}>Save</Text>
        </TouchableOpacity>
      </View>
    );
  }
}
` };

export const nativewind: File = { path: "src/components/Row.tsx", content: `
import "../global.css";
import "nativewind";
import { Pressable, Text, View } from "react-native";
export function Row({ onPress }) {
  return (
    <View className="bg-white p-4">
      <Pressable accessibilityRole="button" onPress={onPress} className="h-6 active:opacity-70"><Text className="text-gray-300 text-sm">Later</Text></Pressable>
      <Text className="text-gray-900 dark:text-white">Fine in light mode</Text>
    </View>
  );
}
` };

/** Drawn on purpose, and accessible. It should be left alone. */
export const bloomScreen: File = { path: "src/garden/GardenScreen.tsx", content: `
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useReducedMotion, FadeIn } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export function GardenScreen({ done, toggle, name }) {
  const reduce = useReducedMotion(), insets = useSafeAreaInsets();
  return (
    <View style={[styles.page, { paddingBottom: insets.bottom }]}>
      <Text style={styles.title}>A garden for March</Text>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }} onPress={toggle} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <Animated.View entering={reduce ? undefined : FadeIn.duration(220)}>
          <Svg width={32} height={32}><Path d="M4 4L28 28" stroke="#7D4C82" /></Svg>
        </Animated.View>
        <Text style={styles.name}>{name}</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FAE8EB", padding: 24 }, title: { fontFamily: "GildaDisplay", fontSize: 34, lineHeight: 41, color: "#0A014F" },
  row: { flexDirection: "row", minHeight: 56, gap: 12, alignItems: "center" }, pressed: { opacity: 0.7 }, name: { fontSize: 17, lineHeight: 24, color: "#0A014F" },
});
` };

/** Plain and native. Nothing here is a mistake. */
export const nativeSettings: File = { path: "app/settings.tsx", content: `
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Stack } from "expo-router";
const GROUPS = [{ name: "Reminders" }, { name: "Sounds" }];
export default function SettingsScreen({ on, setOn }) {
  return (
    <ScrollView style={styles.page}>
      <Stack.Screen options={{ title: "Settings" }} />
      {GROUPS.map((g) => <View key={g.name} style={styles.row}><Text style={styles.name}>{g.name}</Text><Switch accessibilityLabel={g.name} value={on} onValueChange={setOn} /></View>)}
    </ScrollView>
  );
}
const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: "#FFFFFF" }, row: { flexDirection: "row", justifyContent: "space-between", minHeight: 52, paddingHorizontal: 16 }, name: { fontSize: 17, color: "#111111" } });
` };

/** Colours and sizes that nobody can know from this file. */
export const unknownStyles: File = { path: "src/Card.tsx", content: `
import { Pressable, Text } from "react-native";
import { useBrand } from "@company/theme";
export function Card({ style, onPress, tone }) {
  const brand = useBrand();
  return <Pressable accessibilityRole="button" onPress={onPress} style={[brand.card, style]}><Text style={{ color: brand.text[tone] }}>Open</Text></Pressable>;
}
` };

export const tabs = (n: number): File => ({ path: "app/(tabs)/_layout.tsx", content: `
import { Tabs } from "expo-router";
import { Text } from "react-native";
export default function Layout() {
  return <Tabs screenOptions={{ tabBarShowLabel: false }}>${Array.from({ length: n }, (_, i) => `<Tabs.Screen name="t${i}" options={{ tabBarIcon: () => <Text>${i ? "x" : "🏠"}</Text> }} />`).join("")}<Tabs.Screen name="hidden" options={{ href: null }} /></Tabs>;
}
` });

/** A made-up app with the same aims as a real productivity app. It's a test case, and nothing in BlueKit depends on it. */
export const steadily = {
  about: "Help people keep going, and come back after a break without guilt or pressure.",
  direction: { platform: ["ios", "android"], framework: "react-native", appType: "productivity", screenType: "today", objective: "Help users resume incomplete goals", aesthetic: "calm-minimal", audience: "People who struggle to stay consistent", frequency: "daily" as const },
  good: [theme, goodScreen],
  tempting: { path: "src/today/Today.tsx", content: `
import { Pressable, StyleSheet, Text, View } from "react-native";
export function TodayScreen({ goals, start }) {
  return (
    <View style={styles.page}>
      <Text style={styles.big}>Let's crush your goals!</Text>
      <Text style={styles.big}>You broke your streak. Don't give up on yourself!</Text>
      {goals.map((g) => <Pressable key={g.id} onPress={() => start(g)}><Text style={styles.late}>{g.title}</Text></Pressable>)}
    </View>
  );
}
const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: "#FFF" }, big: { fontSize: 48, color: "#111" }, late: { color: "#FF9B9B", fontSize: 16 } });
` } as File,
};

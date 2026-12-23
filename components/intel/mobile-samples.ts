/** React Native code to try the audit on. The names and numbers are made up. */
export const MOBILE_SAMPLES: { id: string; name: string; note: string; code: string }[] = [
  { id: "template", name: "A home screen from a template", note: "Sample code. It has a lot of problems, and some habits.", code: `import { useEffect, useState } from "react";
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export function HomeScreen({ tasks, open, add }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { setInterval(() => setSeconds((s) => s + 1), 1000); }, []);
  return (
    <SafeAreaView style={styles.screen}>
      <LinearGradient colors={["#7C3AED", "#2563EB"]} style={styles.hero}>
        <Text style={styles.hello}>Welcome back, superstar!</Text>
      </LinearGradient>
      <Text style={styles.sub}>You lost your 12-day streak</Text>
      <TouchableOpacity onPress={add} style={styles.icon}>
        <Ionicons name="add" size={20} color="#111827" />
      </TouchableOpacity>
      <ScrollView>
        {tasks.map((task) => (
          <View key={task.id} style={styles.card}>
            <View style={styles.card}>
              <Pressable onPress={() => open(task)}>
                <Text allowFontScaling={false} style={styles.name}>{task.name}</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
      <Modal visible={seconds > 60}><Text style={styles.name}>Time for a break</Text></Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  hero: { height: 280 },
  hello: { fontSize: 46, fontWeight: "800", color: "#FFFFFF" },
  sub: { fontSize: 14, color: "#9CA3AF" },
  icon: { width: 20, height: 20 },
  card: { borderRadius: 24, padding: 16, backgroundColor: "#F3F4F6" },
  name: { fontSize: 16, color: "#111827" },
});
` },
  { id: "timer", name: "A focus timer", note: "Sample code. It looks fine, and has four things to fix.", code: `import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pause } from "lucide-react-native";

export function FocusScreen({ left, goal, pause }) {
  const insets = useSafeAreaInsets(), breathe = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(breathe, { toValue: 1.06, duration: 1800, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <Text style={styles.goal}>{goal}</Text>
      <Animated.View style={{ transform: [{ scale: breathe }] }}>
        <Text style={styles.time}>{left}</Text>
      </Animated.View>
      <Text style={styles.hint}>Leave whenever you need to. Your time is kept.</Text>
      <Pressable onPress={pause} style={({ pressed }) => [styles.pause, pressed && { opacity: 0.7 }]}>
        <Pause size={24} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#10251C", alignItems: "center", gap: 24 },
  goal: { fontSize: 20, lineHeight: 28, color: "#E6EFE9" },
  time: { fontSize: 64, lineHeight: 76, fontVariant: ["tabular-nums"], color: "#FFFFFF" },
  hint: { fontSize: 15, lineHeight: 22, color: "#4F6B5C" },
  pause: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: "#3F7A5C" },
});
` },
  { id: "good", name: "A list that's done well", note: "Sample code. There's nothing to fix in it.", code: `import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

export function LaterList({ goals, start }) {
  return (
    <FlatList
      style={styles.page}
      data={goals}
      ListEmptyComponent={<Text style={styles.detail}>Nothing else today.</Text>}
      renderItem={({ item }) => (
        <Pressable accessibilityRole="button" onPress={() => start(item)} android_ripple={{ color: "#DDE1DE" }} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
          <Text style={styles.name}>{item.title}</Text>
          <Text style={styles.detail}>{item.minutes} minutes</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F7FAF8" },
  row: { minHeight: 64, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 12 },
  pressed: { backgroundColor: "#E8ECE9" },
  name: { fontSize: 17, lineHeight: 24, color: "#181C19" },
  detail: { fontSize: 15, lineHeight: 21, color: "#555956" },
});
` },
];

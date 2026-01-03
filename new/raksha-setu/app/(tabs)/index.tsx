import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, SafeAreaView } from "react-native";
import { db } from "../../firebaseConfig";          // 👈 going up one level from app/
import { ref, onValue } from "firebase/database";

export default function Index() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    // Listen to /devices/device01 (must match your ESP32 path)
    const deviceRef = ref(db, "devices/device01");
    const unsubscribe = onValue(deviceRef, (snapshot) => {
      const val = snapshot.val();
      console.log("Firebase data:", val);
      setData(val);
    });

    return () => unsubscribe();
  }, []);

  const getStatus = () => {
    if (!data) return { label: "Waiting for data…", color: "#777" };
    if (data.sos === 1) return { label: "🚨 SOS TRIGGERED", color: "#ff3b30" };
    if (data.gas === 1) return { label: "⚠ Gas Alert", color: "#ff9500" };
    if (data.sound === 1 || data.vibration === 1)
      return { label: "⚠ Suspicious Activity", color: "#ffcc00" };
    return { label: "✅ Safe", color: "#4cd964" };
  };

  const status = getStatus();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Raksha Setu</Text>
      <Text style={styles.subtitle}>Live Safety Monitoring</Text>

      <View style={[styles.statusCard, { borderColor: status.color }]}>
        <Text style={[styles.statusText, { color: status.color }]}>
          {status.label}
        </Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Sensors</Text>
        <Text style={styles.row}>Sound: {data?.sound ?? "-"}</Text>
        <Text style={styles.row}>Vibration: {data?.vibration ?? "-"}</Text>
        <Text style={styles.row}>Gas: {data?.gas ?? "-"}</Text>
        <Text style={styles.row}>SOS: {data?.sos ?? "-"}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>IMU (acc)</Text>
        <Text style={styles.row}>ax_g: {data?.ax_g ?? "-"}</Text>
        <Text style={styles.row}>ay_g: {data?.ay_g ?? "-"}</Text>
        <Text style={styles.row}>az_g: {data?.az_g ?? "-"}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>GPS Raw</Text>
        <Text style={styles.row}>{data?.gps ?? "No GPS data yet"}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050509",
    paddingHorizontal: 18,
    paddingTop: 50,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#ffffff",
  },
  subtitle: {
    fontSize: 14,
    color: "#9fa4b8",
    marginBottom: 18,
  },
  statusCard: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 12,
    marginBottom: 18,
  },
  statusText: {
    fontSize: 18,
    fontWeight: "700",
  },
  block: {
    backgroundColor: "#131524",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  blockTitle: {
    color: "#cdd3ff",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  row: {
    color: "#ffffff",
    fontSize: 13,
    paddingVertical: 2,
  },
});

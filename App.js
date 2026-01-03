import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  ScrollView,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  doc,
  setDoc,
  addDoc,
  collection,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";
import * as Location from "expo-location";

// 👉 make sure firebase.js exports:  export const auth, db
import { auth, db } from "./fireabase";


const Stack = createNativeStackNavigator();

/* ------------------ INTRO SCREEN ------------------ */

function IntroScreen({ onContinue }) {
  return (
    <View style={styles.introContainer}>
      <View style={styles.introCard}>
        <Text style={styles.appName}>Raksha Setu</Text>
        <Text style={styles.introTagline}>
          Late-night safety companion for every commuter.
        </Text>

        <View style={styles.introBulletBox}>
          <Text style={styles.introBullet}>• Smart monitoring</Text>
          <Text style={styles.introBullet}>• Auto SOS on disconnect</Text>
          <Text style={styles.introBullet}>• Live sensor alerts</Text>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={onContinue}>
          <Text style={styles.primaryButtonText}>Get Started</Text>
        </TouchableOpacity>

        <Text style={styles.introHint}>
          You’ll be taken to login / sign up next.
        </Text>
      </View>
    </View>
  );
}

/* ------------------ AUTH SCREENS ------------------ */

function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        Alert.alert("Fill fields", "Please enter email and password");
        return;
      }
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.log("Login error:", err);
      Alert.alert("Login Failed", err.message || String(err));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.appTitle}>Raksha Setu</Text>
      <Text style={styles.subtitle}>Welcome back, warrior 🛡️</Text>

      <View style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#64748b"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#64748b"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
          <Text style={styles.primaryButtonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={styles.linkText}>
            New here? <Text style={styles.linkStrong}>Create an account</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    try {
      if (!name || !phone || !email || !password) {
        Alert.alert("Fill fields", "Please complete all fields");
        return;
      }
      if (password.length < 6) {
        Alert.alert("Password", "Password must be at least 6 characters");
        return;
      }

      const userCred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const uid = userCred.user.uid;
      await setDoc(doc(db, "users", uid), {
        name,
        phone,
        email,
        createdAt: new Date(),
      });
      Alert.alert("Success", "Account created! Please login.");
      navigation.navigate("Login");
    } catch (err) {
      console.log("Register error:", err);
      Alert.alert("Registration Failed", err.message || String(err));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.appTitle}>Create Account</Text>
      <Text style={styles.subtitle}>Join the Raksha Setu network</Text>

      <View style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#64748b"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Phone"
          placeholderTextColor="#64748b"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#64748b"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#64748b"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.primaryButton} onPress={handleRegister}>
          <Text style={styles.primaryButtonText}>Register</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.linkText}>
            Already have an account?{" "}
            <Text style={styles.linkStrong}>Login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

/* ------------------ DASHBOARD ------------------ */

function DashboardScreen({ navigation }) {
  const currentUser = auth.currentUser;

  return (
    <View style={[styles.container, { justifyContent: "flex-start" }]}>
      <Text style={styles.appTitle}>Dashboard</Text>
      <Text style={styles.subtitle}>
        Welcome{currentUser?.email ? `, ${currentUser.email}` : ""} 👋
      </Text>

      <View style={[styles.card, { marginTop: 24 }]}>
        <Text style={styles.sectionLabel}>Quick Actions</Text>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate("Monitoring")}
        >
          <Text style={styles.menuButtonEmoji}>📡</Text>
          <View style={styles.menuButtonTextBox}>
            <Text style={styles.menuButtonTitle}>Start Monitoring</Text>
            <Text style={styles.menuButtonCaption}>
              Connect to your safety device
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate("Alerts")}
        >
          <Text style={styles.menuButtonEmoji}>⚠️</Text>
          <View style={styles.menuButtonTextBox}>
            <Text style={styles.menuButtonTitle}>Live Alerts</Text>
            <Text style={styles.menuButtonCaption}>
              View incoming sensor alerts
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate("History")}
        >
          <Text style={styles.menuButtonEmoji}>📜</Text>
          <View style={styles.menuButtonTextBox}>
            <Text style={styles.menuButtonTitle}>SOS History</Text>
            <Text style={styles.menuButtonCaption}>
              See your auto-SOS events
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={async () => {
            try {
              await signOut(auth);
            } catch (e) {
              console.log("Signout error", e);
              Alert.alert("Error", "Failed to sign out");
            }
          }}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ------------------ MONITORING ------------------ */

function MonitoringScreen() {
  const [connected, setConnected] = useState(false);

  const connect = () => {
    setConnected(true);
    Alert.alert("✅ Device Connected", "Monitoring started.");
  };

  const disconnect = async () => {
    try {
      setConnected(false);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required for SOS");
        return;
      }

      const pos = await Location.getCurrentPositionAsync({});
      const uid = auth.currentUser?.uid || null;

      await addDoc(collection(db, "sosAlerts"), {
        userId: uid,
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        timestamp: serverTimestamp(),
        reason: "Device disconnected",
      });

      Alert.alert("🚨 Auto-SOS triggered", "Unexpected disconnection.");
    } catch (err) {
      console.log("Disconnect error:", err);
      Alert.alert("Error", "Failed to send SOS");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.appTitle}>Monitoring</Text>
      <Text style={styles.subtitle}>
        Bluetooth is simulated — no real hardware required.
      </Text>

      {/* Connection status card */}
      <View style={[styles.card, { marginTop: 24, alignItems: "center" }]}>
        <Text style={styles.monitorStatus}>
          Status:{" "}
          <Text style={{ color: connected ? "#22c55e" : "#f97316" }}>
            {connected ? "Connected" : "Disconnected"}
          </Text>
        </Text>

        {!connected ? (
          <TouchableOpacity style={styles.primaryButton} onPress={connect}>
            <Text style={styles.primaryButtonText}>Connect to Device</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.primaryButton} onPress={disconnect}>
            <Text style={styles.primaryButtonText}>Disconnect</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Dummy map card (UI only) */}
      <View style={styles.mapCard}>
        <Text style={styles.sectionLabel}>Location Preview</Text>
        <View style={styles.mapBox}>
          <Text style={styles.mapTitle}>Map UI (dummy)</Text>
          <Text style={styles.mapSubtitle}>
            This is a visual placeholder. No real map is loaded.
          </Text>

          <View style={styles.mapPillRow}>
            <View style={styles.mapPill}>
              <Text style={styles.mapPillText}>
                {connected ? "Tracking: ON" : "Tracking: OFF"}
              </Text>
            </View>
            <View style={styles.mapPill}>
              <Text style={styles.mapPillText}>Mode: SafeRoute</Text>
            </View>
          </View>

          <View style={styles.mapFooterRow}>
            <Text style={styles.mapFooterText}>Last known location:</Text>
            <Text style={styles.mapFooterValue}>lat — • lon —</Text>
          </View>
        </View>
      </View>
    </View>
  );
}


/* ------------------ ALERTS ------------------ */

function AlertsScreen() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "sensorAlerts"), orderBy("timestamp", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setAlerts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  return (
    <View style={[styles.container, { justifyContent: "flex-start" }]}>
      <Text style={styles.appTitle}>Live Sensor Alerts</Text>
      <Text style={styles.subtitle}>Real-time stream from your device</Text>

      <FlatList
        contentContainerStyle={{ paddingTop: 16 }}
        data={alerts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.alertCard}>
            <Text style={styles.alertType}>
              ⚠ {item.type || "Unknown Alert"}
            </Text>
            <Text style={styles.text}>
              📍 {item.latitude ?? "N/A"}, {item.longitude ?? "N/A"}
            </Text>
            <Text style={styles.text}>
              🕒{" "}
              {item.timestamp?.toDate
                ? item.timestamp.toDate().toLocaleString()
                : ""}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No alerts yet.</Text>
        }
      />
    </View>
  );
}

/* ------------------ HISTORY ------------------ */

function HistoryScreen() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const q = query(
      collection(db, "sosAlerts"),
      where("userId", "==", uid),
      orderBy("timestamp", "desc")
    );

    const unsub = onSnapshot(q, (snap) => {
      setHistory(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, []);

  return (
    <View style={[styles.container, { justifyContent: "flex-start" }]}>
      <Text style={styles.appTitle}>Your SOS History</Text>
      <Text style={styles.subtitle}>Auto-SOS logs for your account</Text>

      <FlatList
        contentContainerStyle={{ paddingTop: 16 }}
        data={history}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.alertCard}>
            <Text style={styles.text}>
              📍 {item.latitude ?? "N/A"}, {item.longitude ?? "N/A"}
            </Text>
            <Text style={styles.text}>
              🕒{" "}
              {item.timestamp?.toDate
                ? item.timestamp.toDate().toLocaleString()
                : ""}
            </Text>
            {item.reason && (
              <Text style={styles.text}>Reason: {item.reason}</Text>
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No SOS records found.</Text>
        }
      />
    </View>
  );
}

/* ------------------ ROOT APP ------------------ */

export default function App() {
  const [user, setUser] = useState(null);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
    });
    return unsub;
  }, []);

  // Show intro first, then show navigator
  if (!introDone) {
    return <IntroScreen onContinue={() => setIntroDone(true)} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={user ? "Dashboard" : "Login"}
      >
        {user ? (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Monitoring" component={MonitoringScreen} />
            <Stack.Screen name="Alerts" component={AlertsScreen} />
            <Stack.Screen name="History" component={HistoryScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

/* ------------------ STYLES ------------------ */

const styles = StyleSheet.create({
  // General containers
  container: {
    flex: 1,
    backgroundColor: "#020617",
    paddingHorizontal: 24,
    paddingTop: 64,
  },
  introContainer: {
    flex: 1,
    backgroundColor: "#020617",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  // Intro
  introCard: {
    backgroundColor: "#0f172a",
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 420,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
    alignItems: "center",
  },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    color: "#f97316",
    letterSpacing: 1,
    marginBottom: 8,
  },
  introTagline: {
    fontSize: 14,
    color: "#cbd5f5",
    textAlign: "center",
    marginBottom: 20,
  },
  introBulletBox: {
    alignSelf: "stretch",
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 12,
    marginBottom: 24,
  },
  introBullet: {
    color: "#e2e8f0",
    fontSize: 14,
    marginVertical: 2,
  },
  introHint: {
    marginTop: 12,
    fontSize: 12,
    color: "#94a3b8",
    textAlign: "center",
  },

  // Titles
  appTitle: {
    fontSize: 28,
    color: "#f97316",
    fontWeight: "700",
    textAlign: "left",
  },
  subtitle: {
    fontSize: 14,
    color: "#94a3b8",
    marginTop: 4,
  },

  // Auth & cards
  card: {
    backgroundColor: "#0f172a",
    padding: 18,
    borderRadius: 18,
    marginTop: 24,
  },
  input: {
    backgroundColor: "#020617",
    padding: 12,
    borderRadius: 10,
    color: "#e2e8f0",
    marginBottom: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#1e293b",
  },

  // Buttons
  primaryButton: {
    backgroundColor: "#f97316",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButtonText: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "700",
  },
  linkText: {
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 14,
    fontSize: 13,
  },
  linkStrong: {
    color: "#38bdf8",
    fontWeight: "600",
  },

  // Dashboard menu buttons
  sectionLabel: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 8,
  },
  menuButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#020617",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  menuButtonEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  menuButtonTextBox: {
    flex: 1,
  },
  menuButtonTitle: {
    color: "#e2e8f0",
    fontSize: 16,
    fontWeight: "600",
  },
  menuButtonCaption: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 2,
  },
  logoutButton: {
    marginTop: 18,
    paddingVertical: 10,
    alignItems: "center",
  },
  logoutText: {
    color: "#f97316",
    fontWeight: "600",
  },

  // Alerts / history cards
  alertCard: {
    backgroundColor: "#0f172a",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  alertType: {
    color: "#f97316",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
  },
  text: {
    color: "#e2e8f0",
    fontSize: 13,
  },
  emptyText: {
    color: "#64748b",
    textAlign: "center",
    marginTop: 24,
    fontSize: 13,
  },

  // Monitoring
  monitorStatus: {
    color: "#e2e8f0",
    fontSize: 15,
    marginBottom: 16,
  },
    // Dummy map card
  mapCard: {
    backgroundColor: "#0f172a",
    padding: 16,
    borderRadius: 18,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  mapBox: {
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#1e293b",
    backgroundColor: "#020617",
    padding: 16,
  },
  mapTitle: {
    color: "#e2e8f0",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
  },
  mapSubtitle: {
    color: "#64748b",
    fontSize: 12,
    marginBottom: 12,
  },
  mapPillRow: {
    flexDirection: "row",
    columnGap: 8,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  mapPill: {
    backgroundColor: "#0f172a",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  mapPillText: {
    color: "#cbd5f5",
    fontSize: 11,
  },
  mapFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  mapFooterText: {
    color: "#64748b",
    fontSize: 12,
  },
  mapFooterValue: {
    color: "#e2e8f0",
    fontSize: 12,
    fontWeight: "500",
  },

});



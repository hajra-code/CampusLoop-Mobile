import React, { useEffect, useState, useCallback } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

import { NavigationContainer, useNavigation } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "./src/supabase";

const Stack = createNativeStackNavigator();

const P = "#6B55A3";
const N = "#30264F";
const BG = "#F7F6FA";
const BORDER = "#E8E4EF";

const icons = {
  stem: "🔬",
  literary: "📚",
  media: "📸",
  sports: "🏆"
};

const eventIcons = {
  stem: "💡",
  literary: "📖",
  media: "📷"
};

function getSocietyIcon(item) {
  const value = [item?.icon, item?.id, item?.name, item?.category].join(" ").toLowerCase();
  if (value.includes("stem") || value.includes("science") || value.includes("technology")) return icons.stem;
  if (value.includes("literary") || value.includes("literature") || value.includes("arts")) return icons.literary;
  if (value.includes("media") || value.includes("communication")) return icons.media;
  if (value.includes("sports") || value.includes("fitness")) return icons.sports;
  return "🏛️";
}

function getEventIcon(item) {
  const value = [item?.society, item?.society_name, item?.society_id, item?.category].join(" ").toLowerCase();
  if (value.includes("stem") || value.includes("science") || value.includes("technology")) return eventIcons.stem;
  if (value.includes("literary") || value.includes("literature") || value.includes("arts")) return eventIcons.literary;
  if (value.includes("media") || value.includes("communication")) return eventIcons.media;
  if (value.includes("sports") || value.includes("fitness")) return "🏅";
  return "🎉";
}

const msg = e =>
  e?.code === "23505"
    ? "You have already submitted this."
    : e?.message || "Something went wrong.";

const dateText = v => {
  if (!v) return "Date to be announced";

  const d = new Date(String(v).slice(0, 10) + "T00:00:00");

  return isNaN(d)
    ? String(v)
    : d.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      });
};

const timeText = v => {
  if (!v) return "Time to be announced";

  const s = String(v).trim();

  if (/\b(am|pm)\b/i.test(s)) return s;

  const m = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

  if (!m) return s;

  const d = new Date();
  d.setHours(+m[1], +m[2], 0, 0);

  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit"
  });
};

// BUTTON
function Btn({ title, onPress, secondary, disabled, danger }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        S.btn,
        secondary && S.secondary,
        danger && { borderColor: "#E7C7CC" },
        disabled && { opacity: 0.5 }
      ]}
    >
      <Text
        style={[
          S.btnText,
          secondary && { color: P },
          danger && { color: "#B83C4A" }
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

// INPUT
function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secure,
  keyboardType,
  multiline,
  editable = true
}) {
  return (
    <View style={{ marginBottom: 13 }}>
      <Text style={S.label}>{label}</Text>

      <TextInput
        editable={editable}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#A19BAE"
        secureTextEntry={secure}
        keyboardType={keyboardType}
        multiline={multiline}
        autoCapitalize={
          keyboardType === "email-address" ? "none" : "sentences"
        }
        style={[
          S.input,
          multiline && {
            height: 105,
            textAlignVertical: "top"
          }
        ]}
      />
    </View>
  );
}

// BOTTOM NAVIGATION
function BottomNavigation() {
  const navigation = useNavigation();

  const items = [
    ["Dashboard", "⌂"],
    ["Societies", "◈"],
    ["Events", "▣"],
    ["Memberships", "♡"],
    ["Profile", "○"]
  ];

  return (
    <View style={S.bottomBar}>
      {items.map(([name, icon]) => (
        <Pressable
          key={name}
          onPress={() => navigation.navigate(name)}
          style={S.bottomItem}
        >
          <Text style={S.bottomIcon}>{icon}</Text>

          <Text style={S.bottomLabel}>
            {name === "Dashboard" ? "Home" : name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

// PAGE LAYOUT
function Page({ children, showNav = true }) {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: BG }}
      edges={["left", "right", "bottom"]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 10,
          paddingBottom: 24,
          flexGrow: 1
        }}
      >
        {children}
      </ScrollView>

      {showNav && <BottomNavigation />}
    </SafeAreaView>
  );
}

// PAGE HEADING
function Head({ eyebrow, title, subtitle }) {
  return (
    <View style={{ marginVertical: 14 }}>
      <Text style={S.eyebrow}>{eyebrow?.toUpperCase()}</Text>

      <Text style={S.title}>{title}</Text>

      {!!subtitle && <Text style={S.sub}>{subtitle}</Text>}
    </View>
  );
}

// CARD
function Card({ children, onPress }) {
  const c = <View style={S.card}>{children}</View>;

  return onPress ? (
    <Pressable onPress={onPress}>{c}</Pressable>
  ) : (
    c
  );
}

function Error({ children }) {
  return children ? <Text style={S.error}>{children}</Text> : null;
}

function Busy() {
  return (
    <View style={{ padding: 25, alignItems: "center" }}>
      <ActivityIndicator color={P} />
      <Text style={S.sub}>Loading...</Text>
    </View>
  );
}

// WELCOME SCREEN

function Welcome({ navigation }) {
  const features = [
    ["🔎", "Discover societies", "Find communities that match your interests."],
    ["📅", "Explore events", "Keep up with campus activities."],
    ["🤝", "Get connected", "Request memberships and participate."]
  ];

  return (
    <Page showNav={false}>
      <View style={S.welcomeContent}>
        <View style={S.hero}>
          <View style={S.heroTop}>
            <Text style={S.heroCap}>🎓</Text>
            <Text style={S.heroBrand}>CampusLoop</Text>
          </View>

          <Text style={S.heroTitle}>
            Find your people.{"\n"}Discover your passion.
          </Text>

          <Text style={S.heroDescription}>
            Explore university societies, discover events and make your campus experience unforgettable.
          </Text>

          <Btn
            title="Create an account"
            onPress={() => navigation.navigate("SignUp")}
          />

          <Btn
            title="Log in"
            secondary
            onPress={() => navigation.navigate("Login")}
          />
        </View>

        <View style={S.welcomeFeatures}>
          {features.map(feature => (
            <View key={feature[1]} style={S.welcomeFeatureCard}>
              <Text style={S.welcomeFeatureIcon}>{feature[0]}</Text>

              <View style={{ flex: 1 }}>
                <Text style={S.welcomeFeatureTitle}>{feature[1]}</Text>
                <Text style={S.welcomeFeatureText}>{feature[2]}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </Page>
  );
}


// LOGIN SCREEN
function Login({ navigation, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
  email: email.trim(),
  password
});

setLoading(false);

if (error) {
  setError(msg(error));
  return;
}

onLogin?.(data.session);
}

  return (
    <Page showNav={false}>
      <Text style={S.authIcon}>🎓</Text>

      <Head
        eyebrow="Welcome back"
        title="Log in"
        subtitle="Continue your CampusLoop journey."
      />

      <Card>
        <Input
          label="Email address"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          keyboardType="email-address"
        />

        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secure
        />

        <Error>{error}</Error>

        <Btn
          title={loading ? "Logging in..." : "Log in"}
          onPress={handleLogin}
          disabled={loading}
        />

        <Pressable
          onPress={() => navigation.navigate("ForgotPassword")}
        >
          <Text style={S.link}>Forgot password?</Text>
        </Pressable>
      </Card>

      <Text style={S.centerText}>
        Don't have an account?{" "}
        <Text
          style={S.link}
          onPress={() => navigation.navigate("SignUp")}
        >
          Sign up
        </Text>
      </Text>
    </Page>
  );
}

// SIGN UP SCREEN
function SignUp({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup() {
    if (!name.trim() || !email.trim() || !password) {
      setError("Please complete all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim()
        }
      }
    });

    setLoading(false);

    if (error) {
      setError(msg(error));
      return;
    }

    if (data.session) {
      Alert.alert(
        "Account created",
        "Your CampusLoop account has been created."
      );
    } else {
      Alert.alert(
        "Check your email",
        "Please verify your email address to continue."
      );
    }

    navigation.navigate("Login");
  }

  return (
    <Page showNav={false}>
      <Text style={S.authIcon}>✨</Text>

      <Head
        eyebrow="Join CampusLoop"
        title="Create account"
        subtitle="Start discovering your campus community."
      />

      <Card>
        <Input
          label="Full name"
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
        />

        <Input
          label="Email address"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your university email"
          keyboardType="email-address"
        />

        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Create a password"
          secure
        />

        <Error>{error}</Error>

        <Btn
          title={loading ? "Creating account..." : "Create account"}
          onPress={handleSignup}
          disabled={loading}
        />
      </Card>

      <Text style={S.centerText}>
        Already have an account?{" "}
        <Text
          style={S.link}
          onPress={() => navigation.navigate("Login")}
        >
          Log in
        </Text>
      </Text>
    </Page>
  );
}

// FORGOT PASSWORD SCREEN
function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function resetPassword() {
    if (!email.trim()) {
      Alert.alert("Email required", "Please enter your email address.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim()
    );

    setLoading(false);

    if (error) {
      Alert.alert("Error", msg(error));
      return;
    }

    Alert.alert(
      "Email sent",
      "Check your inbox for the password reset link."
    );
  }

  return (
    <Page showNav={false}>
      <Head
        eyebrow="Account recovery"
        title="Forgot password?"
        subtitle="Enter your email address to receive a password reset link."
      />

      <Card>
        <Input
          label="Email address"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          keyboardType="email-address"
        />

        <Btn
          title={loading ? "Sending..." : "Send reset link"}
          onPress={resetPassword}
          disabled={loading}
        />
      </Card>
    </Page>
  );
}

// QUICK ACTION CARD
function Quick({ icon, title, subtitle, onPress }) {
  return (
    <Pressable onPress={onPress} style={S.quick}>
      <Text style={{ fontSize: 25 }}>{icon}</Text>

      <Text style={S.quickTitle}>{title}</Text>

      <Text style={S.quickSub}>{subtitle}</Text>
    </Pressable>
  );
}

// SOCIETY CARD
function SocietyCard({ item, onPress }) {
  return (
    <Card onPress={onPress}>
      <View style={S.cardRow}>
        <View style={S.societyIcon}>
          <Text style={{ fontSize: 26 }}>
            {getSocietyIcon(item)}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={S.cardTitle}>
            {item.name || "Society"}
          </Text>

          <Text style={S.category}>
            {item.category || "University Society"}
          </Text>
        </View>

        <Text style={{ color: P, fontSize: 22 }}>›</Text>
      </View>

      {!!item.description && (
        <Text style={S.sub} numberOfLines={2}>
          {item.description}
        </Text>
      )}

      <Text style={S.link}>Explore society →</Text>
    </Card>
  );
}

// EVENT CARD
function EventCard({ item, onPress }) {
  return (
    <Card onPress={onPress}>
      <View style={S.cardRow}>
        <View style={S.eventIcon}>
          <Text style={{ fontSize: 25 }}>{getEventIcon(item)}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={S.cardTitle}>
            {item.title || item.name || "Campus Event"}
          </Text>

          <Text style={S.category}>
            {dateText(item.event_date || item.date)}
          </Text>
        </View>

        <Text style={{ color: P, fontSize: 22 }}>›</Text>
      </View>

      {!!item.description && (
        <Text style={S.sub} numberOfLines={2}>
          {item.description}
        </Text>
      )}

      <Text style={S.link}>View event →</Text>
    </Card>
  );
}
// DASHBOARD SCREEN
function Dashboard({ navigation, session }) {
  const [societies, setSocieties] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);

    const [societyResult, eventResult, allSocietiesResult] = await Promise.all([
      supabase.from("societies").select("*").limit(4),
      supabase.from("events").select("*").limit(4),
      supabase.from("societies").select("id, name, category")
    ]);

    if (!societyResult.error) setSocieties(societyResult.data || []);

    if (!eventResult.error) {
      const societyMap = Object.fromEntries(
        (allSocietiesResult.data || []).map(society => [society.id, society])
      );
      setEvents((eventResult.data || []).map(event => {
        const society = societyMap[event.society_id];
        return { ...event, society: society?.name || "", society_name: society?.name || "", category: society?.category || "" };
      }));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const userName =
    session?.user?.user_metadata?.full_name ||
    session?.user?.email?.split("@")[0] ||
    "Student";

  return (
    <Page>
      <View style={S.welcomeRow}>
        <View style={{ flex: 1 }}>
          <Text style={S.eyebrow}>CAMPUSLOOP</Text>

          <Text style={S.title}>Hello, {userName} 👋</Text>

          <Text style={S.sub}>
            Make the most of your campus life.
          </Text>
        </View>

        <Pressable
          style={S.profileCircle}
          onPress={() => navigation.navigate("Profile")}
        >
          <Text style={S.profileInitial}>
            {userName.charAt(0).toUpperCase()}
          </Text>
        </Pressable>
      </View>

      <View style={S.dashboardBanner}>
        <Text style={S.bannerSmall}>YOUR CAMPUS. YOUR COMMUNITY.</Text>

        <Text style={S.bannerTitle}>
          Discover. Connect. Participate.
        </Text>

        <Text style={S.bannerDescription}>
          Everything happening around your university, all in one place.
        </Text>

        <Btn
          title="Explore societies →"
          onPress={() => navigation.navigate("Societies")}
        />
      </View>

      <Head
        eyebrow="Explore"
        title="Quick actions"
        subtitle="Where would you like to go today?"
      />

      <View style={S.quickGrid}>
        <Quick
          icon="🔎"
          title="Societies"
          subtitle="Find your community"
          onPress={() => navigation.navigate("Societies")}
        />

        <Quick
          icon="📅"
          title="Events"
          subtitle="Discover activities"
          onPress={() => navigation.navigate("Events")}
        />

        <Quick
          icon="♡"
          title="Memberships"
          subtitle="Your societies"
          onPress={() => navigation.navigate("Memberships")}
        />

        <Quick
          icon="🔔"
          title="Notifications"
          subtitle="Latest updates"
          onPress={() => navigation.navigate("Notifications")}
        />
      </View>

      <Head
        eyebrow="Communities"
        title="Popular societies"
        subtitle="Explore student communities."
      />

      {loading ? (
        <Busy />
      ) : societies.length ? (
        societies.map(item => (
          <SocietyCard
            key={item.id}
            item={item}
            onPress={() =>
              navigation.navigate("SocietyDetails", {
                society: item
              })
            }
          />
        ))
      ) : (
        <Card>
          <Text style={S.sub}>No societies available right now.</Text>
        </Card>
      )}

      <Btn
        title="View all societies"
        secondary
        onPress={() => navigation.navigate("Societies")}
      />

      <Head
        eyebrow="What's happening"
        title="Upcoming events"
        subtitle="Don't miss out on campus activities."
      />

      {loading ? (
        <Busy />
      ) : events.length ? (
        events.map(item => (
          <EventCard
            key={item.id}
            item={item}
            onPress={() =>
              navigation.navigate("EventDetails", {
                event: item
              })
            }
          />
        ))
      ) : (
        <Card>
          <Text style={S.sub}>No upcoming events available.</Text>
        </Card>
      )}

      <Btn
        title="View all events"
        secondary
        onPress={() => navigation.navigate("Events")}
      />
    </Page>
  );
}

// EXPLORE SOCIETIES SCREEN
function Societies({ navigation }) {
  const [societies, setSocieties] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  const loadSocieties = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("societies")
      .select("*")
      .order("name");

    if (!error) {
      setSocieties(data || []);
    } else {
      Alert.alert("Unable to load societies", msg(error));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadSocieties();
  }, [loadSocieties]);

  const categories = [
    "All",
    ...new Set(
      societies.map(item => item.category).filter(Boolean)
    )
  ];

  const filtered = societies.filter(item => {
    const matchesSearch =
      (item.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <Page>
      <Head
        eyebrow="Find your community"
        title="Explore societies"
        subtitle="Discover student societies and find the community that matches your interests."
      />

      <Input
        label="Search societies"
        value={search}
        onChangeText={setSearch}
        placeholder="Search by name or keyword..."
      />

      <Text style={S.label}>Categories</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 15 }}
      >
        {categories.map(item => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[
              S.filterChip,
              category === item && S.filterActive
            ]}
          >
            <Text
              style={[
                S.filterText,
                category === item && { color: "#FFFFFF" }
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading ? (
        <Busy />
      ) : filtered.length ? (
        filtered.map(item => (
          <SocietyCard
            key={item.id}
            item={item}
            onPress={() =>
              navigation.navigate("SocietyDetails", {
                society: item
              })
            }
          />
        ))
      ) : (
        <Card>
          <Text style={S.cardTitle}>No societies found</Text>

          <Text style={S.sub}>
            Try another search or category.
          </Text>
        </Card>
      )}
    </Page>
  );
}

// SOCIETY DETAILS SCREEN
function SocietyDetails({ route, navigation }) {
  const { society } = route.params;

  return (
    <Page>
      <Head
        eyebrow="Society details"
        title={society.name}
        subtitle={society.category || "Student community"}
      />

      <Card>
        <View style={S.detailIcon}>
          <Text style={{ fontSize: 42 }}>
            {getSocietyIcon(society)}
          </Text>
        </View>

        <Text style={S.cardTitle}>About this society</Text>

        <Text style={S.sub}>
          {society.description || "Explore this student community and its activities."}
        </Text>

        {!!society.president && (
          <>
            <Text style={S.label}>Society representative</Text>
            <Text style={S.sub}>{society.president}</Text>
          </>
        )}
      </Card>

      <Btn
        title="Request membership"
        onPress={() =>
          navigation.navigate("JoinSociety", {
            society
          })
        }
      />

      <Btn
        title="Back to societies"
        secondary
        onPress={() => navigation.navigate("Societies")}
      />
    </Page>
  );
}

// JOIN SOCIETY SCREEN
function JoinSociety({ route, navigation, session }) {
  const { society } = route.params;

  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitRequest() {
    if (!session?.user?.id) {
      Alert.alert("Login required", "Please log in first.");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("membership_requests")
      .insert({
        student_id: session.user.id,
        society_id: society.id,
        status: "Pending",
        reason: reason.trim()
      });

    setLoading(false);

    if (error) {
      Alert.alert("Request not submitted", msg(error));
      return;
    }

    Alert.alert(
      "Request submitted",
      "Your membership request has been submitted successfully.",
      [
        {
          text: "OK",
          onPress: () => navigation.navigate("Memberships")
        }
      ]
    );
  }

  return (
    <Page>
      <Head
        eyebrow="Join a community"
        title="Request membership"
        subtitle={`You are applying to join ${society.name}.`}
      />

      <Card>
        <Text style={S.cardTitle}>{society.name}</Text>

        <Text style={S.sub}>
          {society.description || "Become part of this campus community."}
        </Text>

        <Input
          label="Why would you like to join? (Optional)"
          value={reason}
          onChangeText={setReason}
          placeholder="Tell us about your interests..."
          multiline
        />

        <Text style={S.sub}>
          Your request will be submitted with Pending status.
        </Text>

        <Btn
          title={loading ? "Submitting..." : "Submit request"}
          onPress={submitRequest}
          disabled={loading}
        />
      </Card>
    </Page>
  );
}

// EVENTS SCREEN
function Events({ navigation }) {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadEvents = useCallback(async () => {
    setLoading(true);

    const [eventResult, societyResult] = await Promise.all([
      supabase.from("events").select("*").order("event_date", { ascending: true }),
      supabase.from("societies").select("id, name, category")
    ]);

    if (!eventResult.error && !societyResult.error) {
      const societyMap = Object.fromEntries(
        (societyResult.data || []).map(society => [society.id, society])
      );
      setEvents((eventResult.data || []).map(event => {
        const society = societyMap[event.society_id];
        return { ...event, society: society?.name || "", society_name: society?.name || "", category: society?.category || "" };
      }));
    } else {
      Alert.alert("Unable to load events", msg(eventResult.error || societyResult.error));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filtered = events.filter(item =>
    (item.title || item.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <Page>
      <Head
        eyebrow="Campus activities"
        title="Explore events"
        subtitle="Find workshops, seminars and activities happening around campus."
      />

      <Input
        label="Search events"
        value={search}
        onChangeText={setSearch}
        placeholder="Search events..."
      />

      {loading ? (
        <Busy />
      ) : filtered.length ? (
        filtered.map(item => (
          <EventCard
            key={item.id}
            item={item}
            onPress={() =>
              navigation.navigate("EventDetails", {
                event: item
              })
            }
          />
        ))
      ) : (
        <Card>
          <Text style={S.cardTitle}>No events found</Text>

          <Text style={S.sub}>
            Try another search or check back later.
          </Text>
        </Card>
      )}
    </Page>
  );
}

// EVENT DETAILS SCREEN
function EventDetails({ route, navigation, session }) {
  const { event } = route.params;
  const [loading, setLoading] = useState(false);

  async function registerEvent() {
    if (!session?.user?.id) {
      Alert.alert("Login required", "Please log in first.");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("event_registrations")
      .insert({
        student_id: session.user.id,
        event_id: event.id
      });

    setLoading(false);

    if (error) {
      Alert.alert("Registration unsuccessful", msg(error));
      return;
    }

    Alert.alert(
      "Registration successful",
      "You have registered for this event."
    );
  }

  return (
    <Page>
      <Head
        eyebrow="Event information"
        title={event.title || event.name || "Campus Event"}
        subtitle="Everything you need to know about this event."
      />

      <Card>
        <Text style={{ fontSize: 42, textAlign: "center" }}>
          {getEventIcon(event)}
        </Text>

        <Text style={S.cardTitle}>Event details</Text>

        <Text style={S.label}>Date</Text>
        <Text style={S.sub}>
          {dateText(event.event_date || event.date)}
        </Text>

        <Text style={S.label}>Time</Text>
        <Text style={S.sub}>
          {timeText(event.event_time || event.time)}
        </Text>

        <Text style={S.label}>Location</Text>
        <Text style={S.sub}>
          {event.location || "To be announced"}
        </Text>

        <Text style={S.label}>Description</Text>
        <Text style={S.sub}>
          {event.description || "More event details will be announced soon."}
        </Text>
      </Card>

      <Btn
        title={loading ? "Registering..." : "Register for event"}
        onPress={registerEvent}
        disabled={loading}
      />

      <Btn
        title="Back to events"
        secondary
        onPress={() => navigation.navigate("Events")}
      />
    </Page>
  );
}

function Memberships({ session }) {
  const [memberships, setMemberships] = useState([]);
  const [societies, setSocieties] = useState({});
  const [loading, setLoading] = useState(true);

  const loadMemberships = useCallback(async () => {
    if (!session?.user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const [requestResult, societyResult] = await Promise.all([
      supabase
        .from("membership_requests")
        .select("*")
        .eq("student_id", session.user.id)
        .order("created_at", { ascending: false }),

      supabase
        .from("societies")
        .select("id, name")
    ]);

    if (requestResult.error || societyResult.error) {
      Alert.alert(
        "Unable to load memberships",
        msg(requestResult.error || societyResult.error)
      );
    } else {
      const names = {};

      (societyResult.data || []).forEach(item => {
        names[item.id] = item.name;
      });

      setSocieties(names);
      setMemberships(requestResult.data || []);
    }

    setLoading(false);
  }, [session]);

  useEffect(() => {
    loadMemberships();
  }, [loadMemberships]);

  return (
    <Page>
      <Head
        eyebrow="Your communities"
        title="My memberships"
        subtitle="Track your society membership requests and their status."
      />

      {loading ? (
        <Busy />
      ) : memberships.length ? (
        memberships.map(item => (
          <Card key={item.id}>
            <Text style={S.cardTitle}>
              {societies[item.society_id] || "Society"}
            </Text>

            <Text style={S.sub}>{item.reason}</Text>

            <Text style={S.status}>
              {item.status || "Pending"}
            </Text>
          </Card>
        ))
      ) : (
        <Card>
          <Text style={S.cardTitle}>No memberships yet</Text>
          <Text style={S.sub}>
            Explore societies and submit a membership request to get started.
          </Text>
        </Card>
      )}
    </Page>
  );
}

// NOTIFICATIONS SCREEN
function Notifications({ session }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    if (!session?.user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("student_id", session.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Unable to load notifications", msg(error));
    } else {
      setNotifications(data || []);
    }

    setLoading(false);
  }, [session]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function markAsRead(item) {
    if (item.is_read) return;

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", item.id)
      .eq("student_id", session.user.id);

    if (error) {
      Alert.alert("Update failed", msg(error));
    } else {
      setNotifications(old =>
        old.map(x =>
          x.id === item.id ? { ...x, is_read: true } : x
        )
      );
    }
  }

  return (
    <Page>
      <Head
        eyebrow="Stay updated"
        title="Notifications"
        subtitle="Your latest updates and announcements."
      />

      {loading ? (
        <Busy />
      ) : notifications.length ? (
        notifications.map(item => (
          <Pressable
            key={item.id}
            onPress={() => markAsRead(item)}
          >
            <Card>
              <Text style={S.cardTitle}>
                {item.is_read ? "" : "• "}
                {item.title || "CampusLoop update"}
              </Text>

              <Text style={S.sub}>
                {item.message || ""}
              </Text>

              <Text style={S.category}>
                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : ""}
              </Text>
            </Card>
          </Pressable>
        ))
      ) : (
        <Card>
          <Text style={{ fontSize: 30, textAlign: "center" }}>
            🔔
          </Text>

          <Text style={S.cardTitle}>You're all caught up!</Text>

          <Text style={S.sub}>
            New notifications will appear here.
          </Text>
        </Card>
      )}
    </Page>
  );
}

// PROFILE SCREEN
function Profile({ session, onLogout }) {
  const [name, setName] = useState(
    session?.user?.user_metadata?.full_name || ""
  );

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(session?.user?.user_metadata?.full_name || "");
  }, [session]);

  async function updateProfile() {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: name.trim()
      }
    });

    setLoading(false);

    if (error) {
      Alert.alert("Update failed", msg(error));
      return;
    }

    Alert.alert("Success", "Your profile has been updated.");
  }

  function confirmLogout() {
    Alert.alert(
      "Log out",
      "Are you sure you want to log out of CampusLoop?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log out",
          style: "destructive",
          onPress: onLogout
        }
      ]
    );
  }

  return (
    <Page>
      <Head
        eyebrow="Your account"
        title="My profile"
        subtitle="Manage your personal information."
      />

      <Card>
        <View style={S.profileLarge}>
          <Text style={S.profileLargeText}>
            {(name || "S").charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={S.profileName}>
          {name || "Student"}
        </Text>

        <Text style={S.sub}>
          {session?.user?.email || ""}
        </Text>
      </Card>

      <Card>
        <Text style={S.cardTitle}>Personal information</Text>

        <Input
          label="Full name"
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
        />

        <Input
          label="Email address"
          value={session?.user?.email || ""}
          editable={false}
        />

        <Btn
          title={loading ? "Saving..." : "Save changes"}
          onPress={updateProfile}
          disabled={loading}
        />
      </Card>

      <Card>
        <Text style={S.cardTitle}>Account settings</Text>

        <Text style={S.sub}>
          Your CampusLoop account and personal information.
        </Text>

        <Btn
          title="Log out"
          danger
          secondary
          onPress={confirmLogout}
        />
      </Card>
    </Page>
  );
}

// MAIN NAVIGATION
function Main({ session, onLogout }) {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: { backgroundColor: "#FFFFFF" },
        headerTintColor: N,
        headerTitleStyle: {
          fontWeight: "800",
          fontSize: 18
        },
        headerShadowVisible: false,
        animation: "slide_from_right"
      }}
    >
      <Stack.Screen name="Dashboard" options={{ title: "CampusLoop" }}>
        {props => (
          <Dashboard {...props} session={session} />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="Societies"
        component={Societies}
        options={{ title: "Explore Societies" }}
      />

      <Stack.Screen
        name="SocietyDetails"
        component={SocietyDetails}
        options={{ title: "Society Details" }}
      />

      <Stack.Screen name="JoinSociety" options={{ title: "Join Society" }}>
        {props => (
          <JoinSociety {...props} session={session} />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="Events"
        component={Events}
        options={{ title: "Campus Events" }}
      />

      <Stack.Screen name="EventDetails" options={{ title: "Event Details" }}>
        {props => (
          <EventDetails {...props} session={session} />
        )}
      </Stack.Screen>

      <Stack.Screen name="Memberships" options={{ title: "My Memberships" }}>
        {props => (
          <Memberships {...props} session={session} />
        )}
      </Stack.Screen>

      <Stack.Screen name="Notifications" options={{ title: "Notifications" }}>
        {props => (
          <Notifications {...props} session={session} />
        )}
      </Stack.Screen>

      <Stack.Screen name="Profile" options={{ title: "My Profile" }}>
        {props => (
          <Profile {...props} session={session} onLogout={onLogout} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

// AUTHENTICATED APP
function Auth({ session, onLogout }) {
  return (
    <NavigationContainer>
      <Main session={session} onLogout={onLogout} />
    </NavigationContainer>
  );
}

// ROOT APP
export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert("Logout failed", msg(error));
    }
  }

  if (loading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={S.loadingScreen}>
          <StatusBar barStyle="dark-content" backgroundColor={BG} />

          <Text style={S.heroBrand}>CampusLoop</Text>

          <ActivityIndicator color={P} size="large" />

          <Text style={S.sub}>Preparing your campus experience...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {session ? (
        <Auth session={session} onLogout={handleLogout} />
      ) : (
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Welcome"
            screenOptions={{
              headerShown: false,
              animation: "slide_from_right"
            }}
          >
            <Stack.Screen name="Welcome" component={Welcome} />

            <Stack.Screen name="Login">
                {props => (
                <Login
                {...props}
                onLogin={(newSession) => setSession(newSession)}
                />
                )}
            </Stack.Screen>

            <Stack.Screen name="SignUp" component={SignUp} />

            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPassword}
            />
          </Stack.Navigator>
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}

// STYLES
const S = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: "center",
    alignItems: "center",
    gap: 18
  },

  hero: {
    backgroundColor: N,
    paddingHorizontal: 22,
    paddingVertical: 20,
    borderRadius: 25,
    marginTop: 4,
    marginBottom: 14
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8
  },

  heroCap: { fontSize: 27 },

  heroBrand: {
    fontSize: 27,
    fontWeight: "900",
    color: "#A991E0"
  },

  heroTitle: {
    color: "#FFFFFF",
    fontSize: 27,
    lineHeight: 34,
    fontWeight: "900",
    marginTop: 7
  },

  heroDescription: {
    color: "#E5DFF2",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 7
  },

welcomeContent: {
  flexGrow: 1,
  justifyContent: "center",
  paddingVertical: 20
},

welcomeFeatures: {
  marginBottom: 8
},


  welcomeFeatureCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 17,
    padding: 14,
    marginBottom: 10,
    gap: 12
  },
  welcomeFeatureIcon: { fontSize: 25, width: 36, textAlign: "center" },
  welcomeFeatureTitle: { color: N, fontSize: 16, fontWeight: "900" },
  welcomeFeatureText: { color: "#777184", fontSize: 13, lineHeight: 19, marginTop: 3 },

  bannerSmall: {
    color: "#D9CFF0",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4
  },

  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    lineHeight: 32,
    fontWeight: "900",
    marginVertical: 12
  },

  bannerDescription: {
    color: "#E5DFF2",
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 15
  },

  dashboardBanner: {
    backgroundColor: N,
    borderRadius: 23,
    padding: 22,
    marginBottom: 10
  },

  eyebrow: {
    fontSize: 11,
    color: P,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: 7
  },

  title: {
    fontSize: 27,
    lineHeight: 34,
    color: N,
    fontWeight: "900",
    marginBottom: 6
  },

  sub: {
    color: "#777184",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 5
  },

  label: {
    color: N,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 7,
    marginTop: 10
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: N,
    minHeight: 49
  },

  btn: {
    backgroundColor: P,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 12
  },

  secondary: {
    backgroundColor: "#F0ECF7",
    borderWidth: 1,
    borderColor: "#E1D9EF"
  },

  btnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800"
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: BORDER
  },

  cardTitle: {
    color: N,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 5
  },

  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginBottom: 8
  },

  societyIcon: {
    width: 53,
    height: 53,
    borderRadius: 16,
    backgroundColor: "#F0ECF7",
    alignItems: "center",
    justifyContent: "center"
  },

  eventIcon: {
    width: 53,
    height: 53,
    borderRadius: 16,
    backgroundColor: "#F5F0FA",
    alignItems: "center",
    justifyContent: "center"
  },

  category: {
    color: P,
    fontSize: 12,
    fontWeight: "800",
    marginTop: 4
  },

  link: {
    color: P,
    fontSize: 14,
    fontWeight: "900",
    marginTop: 13
  },

  error: {
    color: "#C13E4A",
    fontSize: 13,
    marginTop: 8
  },

  authIcon: {
    fontSize: 43,
    marginTop: 20
  },

  centerText: {
    color: "#777184",
    textAlign: "center",
    marginTop: 20,
    fontSize: 14
  },

  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between"
  },

  quick: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 15,
    marginBottom: 12
  },

  quickTitle: {
    color: N,
    fontSize: 15,
    fontWeight: "900",
    marginTop: 10
  },

  quickSub: {
    color: "#777184",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4
  },

  filterChip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 22,
    paddingVertical: 9,
    paddingHorizontal: 15,
    marginRight: 8
  },

  filterActive: {
    backgroundColor: P,
    borderColor: P
  },

  filterText: {
    color: N,
    fontSize: 13,
    fontWeight: "800"
  },

  detailIcon: {
    backgroundColor: "#F0ECF7",
    borderRadius: 20,
    height: 105,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12
  },

  statusBadge: {
    backgroundColor: "#FFF2D9",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12
  },

  statusText: {
    color: "#966A19",
    fontSize: 12,
    fontWeight: "900"
  },

  profileCircle: {
    height: 48,
    width: 48,
    borderRadius: 24,
    backgroundColor: "#F0ECF7",
    justifyContent: "center",
    alignItems: "center"
  },

  profileInitial: {
    color: P,
    fontSize: 20,
    fontWeight: "900"
  },

  welcomeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18
  },

  profileLarge: {
    height: 85,
    width: 85,
    borderRadius: 45,
    backgroundColor: "#F0ECF7",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 12
  },

  profileLargeText: {
    fontSize: 34,
    fontWeight: "900",
    color: P
  },

  profileName: {
    color: N,
    fontSize: 21,
    fontWeight: "900",
    textAlign: "center"
  },

  bottomBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingTop: 9,
    paddingBottom: 7,
    justifyContent: "space-around"
  },

  bottomItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1
  },

  bottomIcon: {
    fontSize: 21,
    color: P
  },

  bottomLabel: {
    fontSize: 10,
    color: N,
    fontWeight: "700",
    marginTop: 3
  }
});
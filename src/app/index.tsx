import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchWeatherByCity, WeatherData } from '../services/weatherApi';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type Gradient = readonly [string, string, string];

const ACCENT = '#38BDF8';
const QUICK_CITIES = [
  'Bandung',
  'Jakarta',
  'Surabaya',
  'Medan',
  'Yogyakarta',
  'Makassar',
  'Denpasar',
];

// Warna kartu utama mengikuti cuaca dan waktu (siang/malam)
const SKY: Record<string, Gradient> = {
  clearDay: ['#1D6FD6', '#3F9BEA', '#E9A56B'],
  clearNight: ['#0B1233', '#18266B', '#3A3482'],
  partlyDay: ['#2C69B8', '#4F8FD0', '#8FB3D1'],
  cloudDay: ['#3E4E63', '#62758C', '#8A9BAC'],
  cloudNight: ['#111A33', '#22304F', '#3A4A6B'],
  fog: ['#4E5B66', '#73828D', '#9AA7B0'],
  rain: ['#17283A', '#27455F', '#44677F'],
  snow: ['#43597A', '#6D86A8', '#9CB2C9'],
  storm: ['#14122B', '#2B2752', '#52447A'],
};

// Mapping kode cuaca WMO ke label, ikon, warna ikon, dan warna kartu
const getWeatherInfo = (code: number, isDay: boolean) => {
  if (code === 0)
    return {
      label: 'Cerah',
      icon: (isDay ? 'sunny' : 'moon') as IconName,
      tint: isDay ? '#FFD84D' : '#FFE9A8',
      sky: isDay ? SKY.clearDay : SKY.clearNight,
    };
  if (code <= 2)
    return {
      label: 'Cerah berawan',
      icon: (isDay ? 'partly-sunny' : 'cloudy-night') as IconName,
      tint: isDay ? '#FFD84D' : '#DCE6FF',
      sky: isDay ? SKY.partlyDay : SKY.cloudNight,
    };
  if (code === 3)
    return {
      label: 'Berawan',
      icon: 'cloudy' as IconName,
      tint: '#F1F5F9',
      sky: isDay ? SKY.cloudDay : SKY.cloudNight,
    };
  if (code <= 48)
    return { label: 'Berkabut', icon: 'cloud' as IconName, tint: '#E2E8F0', sky: SKY.fog };
  if (code <= 57)
    return { label: 'Gerimis', icon: 'rainy' as IconName, tint: '#A5D8FF', sky: SKY.rain };
  if (code <= 67)
    return { label: 'Hujan', icon: 'rainy' as IconName, tint: '#A5D8FF', sky: SKY.rain };
  if (code <= 77)
    return { label: 'Salju', icon: 'snow' as IconName, tint: '#FFFFFF', sky: SKY.snow };
  if (code <= 82)
    return { label: 'Hujan deras', icon: 'rainy' as IconName, tint: '#A5D8FF', sky: SKY.rain };
  if (code <= 86)
    return { label: 'Hujan salju', icon: 'snow' as IconName, tint: '#FFFFFF', sky: SKY.snow };
  if (code <= 99)
    return { label: 'Badai petir', icon: 'thunderstorm' as IconName, tint: '#FFD84D', sky: SKY.storm };
  return { label: 'Tidak diketahui', icon: 'cloud' as IconName, tint: '#E2E8F0', sky: SKY.cloudDay };
};

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const parseDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatLongDate = (s: string) => {
  const d = parseDate(s);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

// Pagi / Siang / Sore / Malam dari jam lokal kota
const getPeriod = (time: string) => {
  const hour = parseInt(time.slice(11, 13), 10);
  if (hour >= 5 && hour < 11) return 'Pagi';
  if (hour >= 11 && hour < 15) return 'Siang';
  if (hour >= 15 && hour < 18) return 'Sore';
  return 'Malam';
};

export default function WeatherScreen() {
  const [city, setCity] = useState<string>('Bandung');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<'C' | 'F'>('C');

  const handleSearch = async (searchCity: string) => {
    if (!searchCity.trim()) return;
    Keyboard.dismiss();
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherByCity(searchCity);
      setWeather(data);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data cuaca.');
    } finally {
      setLoading(false);
    }
  };

  const pickCity = (name: string) => {
    setCity(name);
    handleSearch(name);
  };

  useEffect(() => {
    handleSearch(city);
  }, []);

  // Konversi suhu sesuai satuan yang dipilih
  const temp = (c: number) => Math.round(unit === 'C' ? c : (c * 9) / 5 + 32);

  const info = weather ? getWeatherInfo(weather.weathercode, weather.isDay) : null;
  const period = weather ? getPeriod(weather.time) : '';

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            {/* Judul + tombol satuan */}
            <View style={styles.titleRow}>
              <View>
                <Text style={styles.title}>Cek Cuaca</Text>
                <Text style={styles.subtitle}>
                  {weather ? formatLongDate(weather.daily[0].date) : 'Memuat data...'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.unitButton}
                onPress={() => setUnit(unit === 'C' ? 'F' : 'C')}
                activeOpacity={0.7}
              >
                <Text style={styles.unitText}>°{unit}</Text>
              </TouchableOpacity>
            </View>

            {/* Pencarian */}
            <View style={styles.searchBox}>
              <Ionicons name="location-outline" size={20} color="#64748B" />
              <TextInput
                style={styles.input}
                placeholder="Cari nama kota"
                placeholderTextColor="#64748B"
                value={city}
                onChangeText={setCity}
                onSubmitEditing={() => handleSearch(city)}
                returnKeyType="search"
                autoCorrect={false}
                selectionColor={ACCENT}
              />
              {city.length > 0 && (
                <TouchableOpacity onPress={() => setCity('')} hitSlop={10}>
                  <Ionicons name="close-circle" size={18} color="#64748B" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.searchButton}
                onPress={() => handleSearch(city)}
                activeOpacity={0.8}
              >
                <Ionicons name="search" size={20} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Pilihan kota cepat */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
              keyboardShouldPersistTaps="handled"
            >
              {QUICK_CITIES.map((name) => {
                const active = city.trim().toLowerCase() === name.toLowerCase();
                return (
                  <TouchableOpacity
                    key={name}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => pickCity(name)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={20} color="#FCA5A5" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {loading && !weather && (
              <ActivityIndicator size="large" color={ACCENT} style={styles.loader} />
            )}

            {weather && info && (
              <View style={loading ? styles.dimmed : undefined}>
                {/* Kartu utama */}
                <LinearGradient
                  colors={info.sky}
                  start={{ x: 0.2, y: 0 }}
                  end={{ x: 0.8, y: 1 }}
                  style={styles.hero}
                >
                  <View style={styles.heroTop}>
                    <View style={styles.locationRow}>
                      <Ionicons name="navigate" size={16} color="#fff" />
                      <Text style={styles.locationText} numberOfLines={1}>
                        {weather.city}
                        {weather.country ? `, ${weather.country}` : ''}
                      </Text>
                    </View>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{period}</Text>
                    </View>
                  </View>

                  <View style={styles.glowOuter}>
                    <View style={styles.glowInner}>
                      <Ionicons name={info.icon} size={76} color={info.tint} />
                    </View>
                  </View>

                  <View style={styles.tempRow}>
                    <Text style={styles.tempText}>{temp(weather.temperature)}</Text>
                    <Text style={styles.tempUnit}>°{unit}</Text>
                  </View>
                  <Text style={styles.descText}>{info.label}</Text>
                  <Text style={styles.rangeText}>
                    Tertinggi {temp(weather.daily[0].max)}°  Terendah{' '}
                    {temp(weather.daily[0].min)}°
                  </Text>
                </LinearGradient>

                {/* Detail */}
                <View style={styles.tileGrid}>
                  <Tile
                    icon="thermometer-outline"
                    label="Terasa seperti"
                    value={`${temp(weather.feelsLike)}°${unit}`}
                  />
                  <Tile
                    icon="water-outline"
                    label="Kelembapan"
                    value={`${weather.humidity}%`}
                  />
                  <Tile
                    icon="speedometer-outline"
                    label="Kecepatan angin"
                    value={`${weather.windspeed} km/j`}
                  />
                  <Tile
                    icon="time-outline"
                    label="Waktu lokal"
                    value={weather.time.slice(11, 16)}
                  />
                </View>

                {/* Prakiraan 7 hari */}
                <Text style={styles.sectionTitle}>Prakiraan 7 hari</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.forecastRow}
                >
                  {weather.daily.map((d, i) => {
                    const dayInfo = getWeatherInfo(d.weathercode, true);
                    return (
                      <View
                        key={d.date}
                        style={[styles.dayCard, i === 0 && styles.dayCardActive]}
                      >
                        <Text style={styles.dayName}>
                          {i === 0 ? 'Hari ini' : DAYS[parseDate(d.date).getDay()].slice(0, 3)}
                        </Text>
                        <Ionicons name={dayInfo.icon} size={28} color={dayInfo.tint} />
                        <Text style={styles.dayMax}>{temp(d.max)}°</Text>
                        <Text style={styles.dayMin}>{temp(d.min)}°</Text>
                        <View style={styles.rainRow}>
                          <Ionicons name="water" size={11} color={ACCENT} />
                          <Text style={styles.rainText}>{d.rain}%</Text>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Sumber data: Open-Meteo API</Text>
            <Text style={styles.footerText}>© 2026 Fahri Qeizal Sabil</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Tile({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.tile}>
      <View style={styles.tileIcon}>
        <Ionicons name={icon} size={20} color={ACCENT} />
      </View>
      <View style={styles.tileText}>
        <Text style={styles.tileLabel}>{label}</Text>
        <Text style={styles.tileValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080D1A' },
  fill: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  dimmed: { opacity: 0.5 },
  loader: { marginTop: 120 },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: { color: '#94A3B8', fontSize: 14, marginTop: 2 },
  unitButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111A2E',
    borderWidth: 1,
    borderColor: '#1F2C47',
  },
  unitText: { color: ACCENT, fontSize: 16, fontWeight: '700' },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    paddingLeft: 14,
    paddingRight: 6,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#0F1729',
    borderWidth: 1,
    borderColor: '#1F2C47',
  },
  input: { flex: 1, color: '#F8FAFC', fontSize: 16, paddingVertical: 0 },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0284C7',
  },

  chipRow: { gap: 8, paddingVertical: 14 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#0F1729',
    borderWidth: 1,
    borderColor: '#1F2C47',
  },
  chipActive: { backgroundColor: 'rgba(56,189,248,0.14)', borderColor: ACCENT },
  chipText: { color: '#94A3B8', fontSize: 14, fontWeight: '600' },
  chipTextActive: { color: ACCENT },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    marginBottom: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(248,113,113,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.3)',
  },
  errorText: { flex: 1, color: '#FCA5A5', fontSize: 14, lineHeight: 20 },

  hero: {
    marginTop: 4,
    paddingVertical: 22,
    paddingHorizontal: 22,
    borderRadius: 28,
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroTop: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  locationText: { color: '#fff', fontSize: 17, fontWeight: '700', flexShrink: 1 },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  glowOuter: {
    marginTop: 18,
    width: 188,
    height: 188,
    borderRadius: 94,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  glowInner: {
    width: 144,
    height: 144,
    borderRadius: 72,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },

  tempRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 14 },
  tempText: {
    color: '#fff',
    fontSize: 88,
    lineHeight: 96,
    fontWeight: '700',
    letterSpacing: -3,
  },
  tempUnit: { color: '#fff', fontSize: 26, fontWeight: '600', marginTop: 14 },
  descText: { color: '#fff', fontSize: 20, fontWeight: '600', marginTop: 2 },
  rangeText: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 6 },

  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginTop: 16,
  },
  tile: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#0F1729',
    borderWidth: 1,
    borderColor: '#1A2540',
  },
  tileIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56,189,248,0.12)',
  },
  tileText: { flex: 1 },
  tileLabel: { color: '#94A3B8', fontSize: 12 },
  tileValue: { color: '#F8FAFC', fontSize: 16, fontWeight: '700', marginTop: 2 },

  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 26,
    marginBottom: 12,
  },
  forecastRow: { gap: 10 },
  dayCard: {
    width: 84,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: '#0F1729',
    borderWidth: 1,
    borderColor: '#1A2540',
  },
  dayCardActive: { borderColor: ACCENT, backgroundColor: 'rgba(56,189,248,0.1)' },
  dayName: { color: '#CBD5E1', fontSize: 13, fontWeight: '600' },
  dayMax: { color: '#F8FAFC', fontSize: 18, fontWeight: '700' },
  dayMin: { color: '#64748B', fontSize: 14 },
  rainRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  rainText: { color: ACCENT, fontSize: 12, fontWeight: '600' },

  footer: { alignItems: 'center', gap: 2, marginTop: 28 },
  footerText: { color: '#475569', fontSize: 12 },
});
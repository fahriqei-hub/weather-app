// services/weatherApi.ts
export interface DailyForecast {
  date: string; // format YYYY-MM-DD
  weathercode: number;
  max: number;
  min: number;
  rain: number; // peluang hujan (%)
}

export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windspeed: number;
  weathercode: number;
  isDay: boolean;
  time: string; // waktu lokal kota, format YYYY-MM-DDTHH:mm
  daily: DailyForecast[];
}

export const fetchWeatherByCity = async (
  cityName: string
): Promise<WeatherData> => {
  // 1. Cari koordinat kota (Geocoding API)
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      cityName
    )}&count=1&language=id&format=json`
  );
  if (!geoRes.ok) throw new Error('Gagal menghubungi layanan geocoding.');
  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    throw new Error('Kota tidak ditemukan. Periksa ejaan lalu coba lagi.');
  }
  const location = geoData.results[0];

  // 2. Ambil cuaca saat ini + prakiraan 7 hari
  const query = [
    `latitude=${location.latitude}`,
    `longitude=${location.longitude}`,
    'current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
    'daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    'timezone=auto',
    'forecast_days=7',
  ].join('&');

  const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`);
  if (!weatherRes.ok) throw new Error('Gagal mengambil data cuaca.');
  const data = await weatherRes.json();

  const daily: DailyForecast[] = data.daily.time.map(
    (date: string, i: number) => ({
      date,
      weathercode: data.daily.weather_code[i],
      max: data.daily.temperature_2m_max[i],
      min: data.daily.temperature_2m_min[i],
      rain: data.daily.precipitation_probability_max?.[i] ?? 0,
    })
  );

  return {
    city: location.name,
    country: location.country || '',
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    humidity: data.current.relative_humidity_2m,
    windspeed: data.current.wind_speed_10m,
    weathercode: data.current.weather_code,
    isDay: data.current.is_day === 1,
    time: data.current.time,
    daily,
  };
};
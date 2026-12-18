import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Droplets, Sunrise, Sunset, Thermometer, Wind } from 'lucide-react';
import type { Language, WeatherForecast } from '../types';
import { getT } from '../locales/translations';

interface WeatherForecastPageProps {
  language: Language;
  weather: WeatherForecast;
  lowDataMode: boolean;
}

export const WeatherForecastPage: React.FC<WeatherForecastPageProps> = ({
  language,
  weather,
  lowDataMode,
}) => {
  const t = getT(language);
  const hi = language === 'hi';

  const hourlyRows = weather.hourly.time.slice(0, 24).map((iso, i) => ({
    time: iso.slice(11, 16),
    temp: weather.hourly.temperature_2m[i],
    feels: weather.hourly.apparent_temperature?.[i] ?? null,
    humidity: weather.hourly.relative_humidity_2m?.[i] ?? null,
    rainProb: weather.hourly.precipitation_probability?.[i] ?? null,
    rainMm: weather.hourly.precipitation?.[i] ?? 0,
    wind: weather.hourly.wind_speed_10m?.[i] ?? null,
    soilTemp: weather.hourly.soil_temperature_0cm?.[i] ?? null,
    soilMoist: weather.hourly.soil_moisture_0_to_1cm?.[i] ?? null,
  }));

  const dailyRows = (weather.daily.time || []).map((day, idx) => ({
    day,
    min: weather.daily.temperature_2m_min?.[idx] ?? null,
    max: weather.daily.temperature_2m_max?.[idx] ?? null,
    rain: weather.daily.precipitation_sum?.[idx] ?? 0,
    rainProb: weather.daily.precipitation_probability_max?.[idx] ?? null,
    windMax: weather.daily.wind_speed_10m_max?.[idx] ?? null,
    sunrise: weather.daily.sunrise?.[idx]?.slice(11, 16) || '--:--',
    sunset: weather.daily.sunset?.[idx]?.slice(11, 16) || '--:--',
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold">{t.nav.forecast}</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {weather.locationLabel} · {weather.provider} ({weather.timezone})
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          {t.status.lastUpdated}: {new Date(weather.fetchedAt).toLocaleString(hi ? 'hi-IN' : 'en-IN')}
        </span>
      </div>

      {/* Charts */}
      {!lowDataMode && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="ks-card p-6 space-y-3">
            <h3 className="font-bold text-base">
              {hi ? '7-दिन तापमान सीमा (°C)' : '7-Day Temperature Range (°C)'}
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyRows} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit="°" />
                  <Tooltip />
                  <Line type="monotone" dataKey="max" name={hi ? 'अधिकतम' : 'Max °C'} stroke="#dc2626" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="min" name={hi ? 'न्यूनतम' : 'Min °C'} stroke="#0284c7" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="ks-card p-6 space-y-3">
            <h3 className="font-bold text-base">
              {hi ? '24-घंटे वर्षा संभावना (%)' : '24-Hour Rain Probability (%)'}
            </h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyRows} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} interval={3} />
                  <YAxis tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="rainProb" name={hi ? 'बारिश %' : 'Rain %'} fill="#15805A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 7-Day Daily Cards */}
      <section className="ks-card p-6 space-y-4">
        <h3 className="text-lg font-extrabold">{hi ? '7-दिन का विस्तृत पूर्वानुमान' : '7-Day Daily Forecast'}</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {dailyRows.map((d) => (
            <div
              key={d.day}
              className="rounded-2xl p-4 bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{d.day}</span>
                <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                  {d.rainProb !== null ? `${d.rainProb}%` : '--'}
                </span>
              </div>
              <div className="text-xl font-extrabold">
                {d.min !== null ? `${Math.round(d.min)}°` : '--'} /{' '}
                {d.max !== null ? `${Math.round(d.max)}°C` : '--'}
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <Droplets size={13} /> {d.rain.toFixed(1)} mm
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wind size={13} /> {d.windMax !== null ? `${Math.round(d.windMax)} km/h` : '--'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)]">
                <span className="inline-flex items-center gap-1">
                  <Sunrise size={12} /> {d.sunrise}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sunset size={12} /> {d.sunset}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hourly Table */}
      <section className="ks-card p-6 space-y-4 overflow-x-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold flex items-center gap-2">
            <Thermometer size={18} />
            {hi ? '24-घंटे का विवरण (IST)' : '24-Hour Hourly Breakdown (IST)'}
          </h3>
        </div>
        <table className="w-full text-left text-sm border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <th className="py-2 pr-3">{hi ? 'समय' : 'Time'}</th>
              <th className="py-2 pr-3">{hi ? 'तापमान' : 'Temp'}</th>
              <th className="py-2 pr-3">{hi ? 'महसूस' : 'Feels'}</th>
              <th className="py-2 pr-3">{hi ? 'नमी' : 'RH'}</th>
              <th className="py-2 pr-3">{hi ? 'बारिश' : 'Rain'}</th>
              <th className="py-2 pr-3">{hi ? 'हवा' : 'Wind'}</th>
              <th className="py-2 pr-3">{hi ? 'मिट्टी ताप' : 'Soil T'}</th>
              <th className="py-2">{hi ? 'मिट्टी नमी' : 'Soil M'}</th>
            </tr>
          </thead>
          <tbody>
            {hourlyRows.map((r) => (
              <tr key={r.time} className="border-b border-[var(--border-subtle)]/50">
                <td className="py-2 pr-3 font-semibold">{r.time}</td>
                <td className="py-2 pr-3 font-bold">{r.temp}°C</td>
                <td className="py-2 pr-3">{r.feels !== null ? `${r.feels}°C` : '--'}</td>
                <td className="py-2 pr-3">{r.humidity !== null ? `${r.humidity}%` : '--'}</td>
                <td className="py-2 pr-3">
                  {r.rainMm.toFixed(1)} mm {r.rainProb !== null ? `(${r.rainProb}%)` : ''}
                </td>
                <td className="py-2 pr-3">{r.wind !== null ? `${Math.round(r.wind)} km/h` : '--'}</td>
                <td className="py-2 pr-3">{r.soilTemp !== null ? `${r.soilTemp.toFixed(1)}°C` : 'N/A'}</td>
                <td className="py-2">{r.soilMoist !== null ? `${Math.round(r.soilMoist * 100)}%` : 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

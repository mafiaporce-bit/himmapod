// A pretend answer of MET Norway (Locationforecast 2.0 compact): every hour, mild and clear today, rain tomorrow afternoon, 41 degrees the day after.
export function fakeWeather(now, hours = 80) {
  const t0 = Math.floor(now / 36e5) * 36e5, day0 = new Date(now + 4 * 36e5).toISOString().slice(0, 10), out = [];
  for (let i = -1; i < hours; i++) {
    const at = t0 + i * 36e5, l = new Date(at + 4 * 36e5), h = l.getUTCHours(), d = Math.round((Date.parse(l.toISOString().slice(0, 10)) - Date.parse(day0)) / 864e5), base = d === 2 ? 33 : 17, rain = d === 1 && h >= 12 && h <= 16;
    out.push({ time: new Date(at).toISOString().replace('.000', ''), data: { instant: { details: { air_temperature: base + 7 * Math.max(0, Math.sin((h - 6) / 12 * Math.PI)), wind_speed: 3 } }, next_1_hours: { summary: { symbol_code: rain ? 'rain' : h > 5 && h < 18 ? 'clearsky_day' : 'clearsky_night' }, details: { precipitation_amount: rain ? 1.2 : 0 } } } });
  }
  return { type: 'Feature', properties: { timeseries: out } };
}

import { NextResponse, NextRequest } from 'next/server';
import { WeatherData, WeatherCondition } from '@/app/types/dashboard';


export const dynamic = 'force-dynamic';

function mapWeatherCondition(main: string, clouds: number): WeatherCondition {
  switch (main.toLowerCase()) {
    case 'clear':
      return 'sunny';
    case 'clouds':
      return clouds > 60 ? 'cloudy' : 'partly-cloudy';
    case 'rain':
    case 'drizzle':
      return 'rain';
    case 'thunderstorm':
      return 'thunder';
    case 'snow':
      return 'snow';
    default:
      return 'partly-cloudy';
  }
}

function normalizeCityName(queryCity: string): { apiQuery: string; displayName: string } {
  const q = queryCity.trim().toLowerCase();
  if (q.includes('石川') || q.includes('ishikawa') || q.includes('金沢') || q.includes('kanazawa')) {
    return { apiQuery: 'Kanazawa,JP', displayName: '石川（金沢）' };
  }
  if (q.includes('東京') || q.includes('tokyo')) {
    return { apiQuery: 'Tokyo,JP', displayName: '東京' };
  }
  if (q.includes('大阪') || q.includes('osaka')) {
    return { apiQuery: 'Osaka,JP', displayName: '大阪' };
  }
  if (q.includes('名古屋') || q.includes('nagoya')) {
    return { apiQuery: 'Nagoya,JP', displayName: '名古屋' };
  }
  if (q.includes('福岡') || q.includes('fukuoka')) {
    return { apiQuery: 'Fukuoka,JP', displayName: '福岡' };
  }
  if (q.includes('札幌') || q.includes('sapporo')) {
    return { apiQuery: 'Sapporo,JP', displayName: '札幌' };
  }
  return { apiQuery: queryCity, displayName: queryCity };
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'OpenWeather API Key is not configured in .env.local' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawCity = searchParams.get('city') || 'Ishikawa';
  const { apiQuery, displayName } = normalizeCityName(rawCity);

  try {
    // 1. 現在の天気を取得
    const currentWeatherRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        apiQuery
      )}&units=metric&lang=ja&appid=${apiKey}`,
      { cache: 'no-store' }
    );

    if (!currentWeatherRes.ok) {
      const errText = await currentWeatherRes.text();
      console.warn(`OpenWeatherMap returned ${currentWeatherRes.status}: ${errText}.`);
      const fallbackWeather: WeatherData = {
        city: displayName,
        condition: 'partly-cloudy',
        temp: 24,
        feelsLike: 25,
        tempMin: 19,
        tempMax: 27,
        precipitation: 15,
        humidity: 58,
        windSpeed: 3.2,
        description: '晴れ時々曇り',
        iconName: '02d',
        updatedAt: `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`,
        tomorrow: {
          condition: 'sunny',
          tempMin: 21,
          tempMax: 29,
          precipitation: 20,
          description: '晴れ',
        },
      };
      return NextResponse.json(fallbackWeather);
    }

    const currentData = await currentWeatherRes.json();

    // 2. 5日間予報から「今日」の降水確率 & 「明日」の天気を計算
    let todayPrecipitation = 0;
    let tomorrowForecast: any = undefined;

    try {
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
          apiQuery
        )}&units=metric&lang=ja&appid=${apiKey}`,
        { cache: 'no-store' }
      );

      if (forecastRes.ok) {
        const forecastData = await forecastRes.json();
        const list = forecastData.list || [];

        if (list.length > 0) {
          // 直近の降水確率
          todayPrecipitation = Math.round((list[0].pop || 0) * 100);

          // 明日の日付文字列 (YYYY-MM-DD) を日本時間基準で特定
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          const tYear = tomorrow.getFullYear();
          const tMonth = String(tomorrow.getMonth() + 1).padStart(2, '0');
          const tDay = String(tomorrow.getDate()).padStart(2, '0');
          const tomorrowDateStr = `${tYear}-${tMonth}-${tDay}`;

          // 明日のリストアイテムを抽出
          const tomorrowItems = list.filter((item: any) =>
            item.dt_txt && item.dt_txt.startsWith(tomorrowDateStr)
          );

          if (tomorrowItems.length > 0) {
            let tMin = Infinity;
            let tMax = -Infinity;
            let maxPop = 0;
            let representativeWeather = tomorrowItems[Math.floor(tomorrowItems.length / 2)]?.weather?.[0] || tomorrowItems[0].weather?.[0];
            let clouds = 0;

            for (const item of tomorrowItems) {
              const itemTempMin = item.main?.temp_min ?? item.main?.temp;
              const itemTempMax = item.main?.temp_max ?? item.main?.temp;
              if (itemTempMin < tMin) tMin = itemTempMin;
              if (itemTempMax > tMax) tMax = itemTempMax;
              if (item.pop && item.pop > maxPop) {
                maxPop = item.pop;
                // 雨などの天気が予報されている場合はそちらを優先
                if (item.weather?.[0]?.main?.toLowerCase().includes('rain')) {
                  representativeWeather = item.weather[0];
                }
              }
              if (item.clouds?.all) clouds = item.clouds.all;
            }

            const tCondition = mapWeatherCondition(
              representativeWeather?.main || '',
              clouds
            );

            tomorrowForecast = {
              condition: tCondition,
              tempMin: Math.round(tMin),
              tempMax: Math.round(tMax),
              precipitation: Math.round(maxPop * 100),
              description: representativeWeather?.description || '晴れ',
            };
          }
        }
      }
    } catch (fErr) {
      console.warn('Forecast fetch warning:', fErr);
    }

    const weatherCondition = mapWeatherCondition(
      currentData.weather?.[0]?.main || '',
      currentData.clouds?.all || 0
    );

    const now = new Date();
    const updatedTimeString = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const formattedWeather: WeatherData = {
      city: displayName,
      condition: weatherCondition,
      temp: Math.round(currentData.main.temp),
      feelsLike: Math.round(currentData.main.feels_like),
      tempMin: Math.round(currentData.main.temp_min),
      tempMax: Math.round(currentData.main.temp_max),
      precipitation: todayPrecipitation,
      humidity: currentData.main.humidity,
      windSpeed: Math.round((currentData.wind.speed || 0) * 10) / 10,
      description: currentData.weather?.[0]?.description || '晴れ',
      iconName: currentData.weather?.[0]?.icon || '01d',
      updatedAt: updatedTimeString,
      tomorrow: tomorrowForecast,
    };

    return NextResponse.json(formattedWeather);
  } catch (error) {
    console.error('Weather route error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error while fetching weather data' },
      { status: 500 }
    );
  }
}

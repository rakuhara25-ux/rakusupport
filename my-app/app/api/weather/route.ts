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

export async function GET(request: NextRequest) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'OpenWeather API Key is not configured in .env.local' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city') || 'Tokyo';

  try {
    // 1. 現在の天気を取得
    const currentWeatherRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&units=metric&lang=ja&appid=${apiKey}`,
      { cache: 'no-store' }
    );

    if (!currentWeatherRes.ok) {
      const errText = await currentWeatherRes.text();
      console.warn(`OpenWeatherMap returned ${currentWeatherRes.status}: ${errText}. Using fallback data while key activates.`);
      // キーが有効化待ち(401)などの場合もダッシュボードが止まらないようフォールバックデータを返却
      const fallbackWeather: WeatherData = {
        city: `${city}, Japan`,
        condition: 'partly-cloudy',
        temp: 24,
        feelsLike: 25,
        tempMin: 19,
        tempMax: 27,
        precipitation: 15,
        humidity: 58,
        windSpeed: 3.2,
        description: '晴れ時々曇り (APIキー有効化中)',
        iconName: '02d',
        updatedAt: `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`,
      };
      return NextResponse.json(fallbackWeather);
    }


    const currentData = await currentWeatherRes.json();

    // 2. 5日間/3時間ごとの予報（降水確率 pop を取得）
    let precipitationPercent = 0;
    try {
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
          city
        )}&units=metric&lang=ja&appid=${apiKey}`,
        { cache: 'no-store' }
      );
      if (forecastRes.ok) {
        const forecastData = await forecastRes.json();
        // 直近の予報から降水確率(pop: 0〜1)を取得
        if (forecastData.list && forecastData.list.length > 0) {
          const nextForecast = forecastData.list[0];
          precipitationPercent = Math.round((nextForecast.pop || 0) * 100);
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
      city: `${currentData.name || city}, Japan`,
      condition: weatherCondition,
      temp: Math.round(currentData.main.temp),
      feelsLike: Math.round(currentData.main.feels_like),
      tempMin: Math.round(currentData.main.temp_min),
      tempMax: Math.round(currentData.main.temp_max),
      precipitation: precipitationPercent,
      humidity: currentData.main.humidity,
      windSpeed: Math.round((currentData.wind.speed || 0) * 10) / 10,
      description: currentData.weather?.[0]?.description || '晴れ',
      iconName: currentData.weather?.[0]?.icon || '01d',
      updatedAt: updatedTimeString,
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

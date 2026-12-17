import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { WeatherData } from "../types/weather";
import { WeatherCard } from "./WeatherCard";

const dailyForecast = [
  {
    date: "2026-12-17",
    max: 29,
    min: 20,
    code: 0,
    description: "Céu limpo",
  },
  {
    date: "2026-12-18",
    max: 28,
    min: 19,
    code: 1,
    description: "Principalmente limpo",
  },
  {
    date: "2026-12-19",
    max: 27,
    min: 18,
    code: 2,
    description: "Parcialmente nublado",
  },
  {
    date: "2026-12-20",
    max: 26,
    min: 17,
    code: 3,
    description: "Encoberto",
  },
  {
    date: "2026-12-21",
    max: 25,
    min: 16,
    code: 45,
    description: "Névoa",
  },
  {
    date: "2026-12-22",
    max: 24,
    min: 15,
    code: 51,
    description: "Chuvisco leve",
  },
  {
    date: "2026-12-23",
    max: 23,
    min: 14,
    code: 95,
    description: "Tempestade",
  },
];

const weather: WeatherData = {
  location: {
    id: 1,
    name: "São Paulo",
    latitude: -23.55,
    longitude: -46.63,
    country: "Brasil",
    country_code: "BR",
    admin1: "São Paulo",
  },
  current: {
    temperature_2m: 24,
    apparent_temperature: 25,
    weather_code: 1,
    wind_speed_10m: 10,
    relative_humidity_2m: 62,
  },
  daily: {
    time: [],
    temperature_2m_max: [],
    temperature_2m_min: [],
    weather_code: [],
  },
};

const weatherWithForecast: WeatherData = {
  ...weather,
  daily: {
    time: dailyForecast.map(({ date }) => date),
    temperature_2m_max: dailyForecast.map(({ max }) => max),
    temperature_2m_min: dailyForecast.map(({ min }) => min),
    weather_code: dailyForecast.map(({ code }) => code),
  },
};

describe("WeatherCard", () => {
  it("CA2.1-CA2.4: apresenta os dados observáveis do clima atual", () => {
    render(<WeatherCard data={weather} />);

    const card = screen.getByLabelText("Clima atual para São Paulo");
    expect(card).toHaveTextContent("24°C");
    expect(card).toHaveTextContent("Sensação: 25°C");
    expect(card).toHaveTextContent("Principalmente limpo");
    expect(card).toHaveTextContent("Vento: 10 km/h");
    expect(card).toHaveTextContent("Umidade: 62%");
  });

  it("CA5.1: apresenta exatamente sete entradas na região acessível da previsão", () => {
    render(<WeatherCard data={weatherWithForecast} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    expect(within(forecast).getAllByRole("listitem")).toHaveLength(7);
  });

  it("CA5.2: apresenta data, máxima e mínima em Celsius para cada dia", () => {
    render(<WeatherCard data={weatherWithForecast} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    const days = within(forecast).getAllByRole("listitem");

    dailyForecast.forEach(({ date, max, min }, index) => {
      const day = within(days[index]);
      const formattedDate = new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(`${date}T00:00:00`));

      expect(day.getByText(formattedDate)).toHaveAttribute("datetime", date);
      expect(day.getByText(`Máxima: ${max}°C`)).toBeInTheDocument();
      expect(day.getByText(`Mínima: ${min}°C`)).toBeInTheDocument();
    });
  });

  it("CA5.3: apresenta a descrição e representação visual da condição WMO de cada dia", () => {
    render(<WeatherCard data={weatherWithForecast} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    const days = within(forecast).getAllByRole("listitem");

    dailyForecast.forEach(({ description }, index) => {
      const day = within(days[index]);
      expect(day.getByText(description)).toBeInTheDocument();
      expect(day.getByRole("img", { name: description })).toBeInTheDocument();
    });
  });
});

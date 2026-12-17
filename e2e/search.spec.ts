import { type Page, expect, test } from "@playwright/test";

const location = {
  id: 1,
  name: "São Paulo",
  latitude: -23.55,
  longitude: -46.63,
  country: "Brasil",
  country_code: "BR",
  admin1: "São Paulo",
};

const days = [
  {
    date: "2026-12-17",
    formatted: "17/12/2026",
    max: 29,
    min: 20,
    code: 0,
    description: "Céu limpo",
    emoji: "☀️",
  },
  {
    date: "2026-12-18",
    formatted: "18/12/2026",
    max: 28,
    min: 19,
    code: 1,
    description: "Principalmente limpo",
    emoji: "🌤️",
  },
  {
    date: "2026-12-19",
    formatted: "19/12/2026",
    max: 27,
    min: 18,
    code: 2,
    description: "Parcialmente nublado",
    emoji: "⛅",
  },
  {
    date: "2026-12-20",
    formatted: "20/12/2026",
    max: 26,
    min: 17,
    code: 3,
    description: "Encoberto",
    emoji: "☁️",
  },
  {
    date: "2026-12-21",
    formatted: "21/12/2026",
    max: 25,
    min: 16,
    code: 45,
    description: "Névoa",
    emoji: "🌫️",
  },
  {
    date: "2026-12-22",
    formatted: "22/12/2026",
    max: 24,
    min: 15,
    code: 51,
    description: "Chuvisco leve",
    emoji: "🌦️",
  },
  {
    date: "2026-12-23",
    formatted: "23/12/2026",
    max: 23,
    min: 14,
    code: 95,
    description: "Tempestade",
    emoji: "⛈️",
  },
];

const forecast = {
  current: {
    temperature_2m: 24,
    apparent_temperature: 25,
    weather_code: 1,
    wind_speed_10m: 10,
    relative_humidity_2m: 62,
  },
  daily: {
    time: days.map(({ date }) => date),
    temperature_2m_max: days.map(({ max }) => max),
    temperature_2m_min: days.map(({ min }) => min),
    weather_code: days.map(({ code }) => code),
  },
};

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const hostname = new URL(route.request().url()).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1"
      ? route.continue()
      : route.abort();
  });
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ json: { results: [location] } }),
  );
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({ json: forecast }),
  );
  await page.goto("/");
});

async function searchAndSelectCity(page: Page) {
  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();
  await page
    .getByRole("button", { name: "Selecionar São Paulo, Brasil" })
    .click();
}

test("baseline: busca uma cidade e apresenta o clima atual", async ({
  page,
}) => {
  await searchAndSelectCity(page);

  const card = page.getByLabel("Clima atual para São Paulo");
  await expect(card).toBeVisible();
  await expect(card).toContainText("24°C");
  await expect(card).toContainText("Principalmente limpo");
  await expect(card).toContainText("Vento: 10 km/h");
  await expect(card).toContainText("Umidade: 62%");
});

test("CA5.1-CA5.3: apresenta a previsão diária após buscar e selecionar uma cidade", async ({
  page,
}) => {
  const forecastRegion = page.getByRole("region", {
    name: "Previsão de 7 dias para São Paulo",
  });
  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();
  const selection = page.getByRole("button", {
    name: "Selecionar São Paulo, Brasil",
  });
  await expect(selection).toBeVisible();
  await expect(forecastRegion).toHaveCount(0);
  await selection.click();

  await expect(forecastRegion).toBeVisible();
  const entries = forecastRegion.getByRole("listitem");
  await expect(entries).toHaveCount(7);
  for (const [index, day] of days.entries()) {
    const entry = entries.nth(index);
    await expect(entry.locator("time")).toHaveText(day.formatted);
    await expect(entry.locator("time")).toHaveAttribute("datetime", day.date);
    await expect(entry.getByText(`Máxima: ${day.max}°C`)).toBeVisible();
    await expect(entry.getByText(`Mínima: ${day.min}°C`)).toBeVisible();
    await expect(entry.getByText(day.description)).toBeVisible();
    const condition = entry.getByRole("img", { name: day.description });
    await expect(condition).toBeVisible();
    await expect(condition).toHaveText(day.emoji);
  }
});

test("CA1.4: apresenta erro quando a busca de cidades falha", async ({
  page,
}) => {
  await page.unroute("**/v1/search?**");
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ status: 500 }),
  );

  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Erro ao buscar localização: 500",
  );
});

test("CA2.5: apresenta loading enquanto consulta o clima", async ({ page }) => {
  await page.unroute("**/v1/forecast?**");
  let releaseForecast: () => void = () => {};
  const forecastRelease = new Promise<void>((resolve) => {
    releaseForecast = resolve;
  });
  await page.route("**/v1/forecast?**", async (route) => {
    await forecastRelease;
    await route.fulfill({ json: forecast });
  });

  const selection = searchAndSelectCity(page);
  await expect(page.getByText("Carregando clima...")).toBeVisible();
  releaseForecast();
  await selection;
  await expect(page.getByLabel("Clima atual para São Paulo")).toBeVisible();
});

test("CA2.6: apresenta erro quando a consulta do clima falha", async ({
  page,
}) => {
  await page.unroute("**/v1/forecast?**");
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({ status: 503 }),
  );

  await searchAndSelectCity(page);

  await expect(page.getByRole("alert")).toHaveText("Erro ao buscar clima: 503");
});

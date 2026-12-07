require("dotenv").config();

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const COUNTRIES_NOW_API = "https://countriesnow.space/api/v0.1/countries";
const COUNTRY = "India";
const CITY_INSERT_BATCH_SIZE = 500;
const STATE_FETCH_CONCURRENCY = 2;

const postCountriesNow = async (path, body) => {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(`${COUNTRIES_NOW_API}/${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error(`CountriesNow returned invalid JSON for ${path}`);
    }

    if (response.status === 429 && attempt < 3) {
      await new Promise((resolve) =>
        setTimeout(resolve, 1000 * 2 ** attempt)
      );
      continue;
    }

    if (!response.ok || result.error) {
      throw new Error(
        `CountriesNow request failed for ${path}: ${
          result.msg || response.statusText
        }`
      );
    }

    return result.data;
  }
};

const getIndianLocations = async () => {
  const stateData = await postCountriesNow("states", {
    country: COUNTRY,
  });

  if (!Array.isArray(stateData?.states) || stateData.states.length === 0) {
    throw new Error("CountriesNow returned no states for India");
  }

  const states = Array.from(
    new Set(
      stateData.states
        .filter((state) => typeof state.name === "string" && state.name.trim())
        .map((state) => state.name.trim())
    )
  );

  if (states.length === 0) {
    throw new Error("CountriesNow returned no valid states for India");
  }

  const locations = [];

  for (
    let index = 0;
    index < states.length;
    index += STATE_FETCH_CONCURRENCY
  ) {
    const batch = states.slice(index, index + STATE_FETCH_CONCURRENCY);
    const batchLocations = await Promise.all(
      batch.map(async (state) => {
        const cities = await postCountriesNow("state/cities", {
          country: COUNTRY,
          state,
        });

        if (!Array.isArray(cities)) {
          throw new Error(
            `CountriesNow returned invalid city data for ${state}`
          );
        }

        return {
          name: state,
          cities: Array.from(
            new Set(
              cities
                .filter((city) => typeof city === "string" && city.trim())
                .map((city) => city.trim())
            )
          ),
        };
      })
    );

    locations.push(...batchLocations);
  }

  return locations;
};

const main = async () => {
  const locations = await getIndianLocations();
  let seededCityCount = 0;

  await prisma.$transaction(
    async (transaction) => {
      await transaction.indianCity.deleteMany();
      await transaction.indianState.deleteMany();

      await transaction.indianState.createMany({
        data: locations.map(({ name }) => ({ name })),
      });

      const stateRows = await transaction.indianState.findMany({
        select: {
          id: true,
          name: true,
        },
      });
      const stateIds = new Map(
        stateRows.map(({ id, name }) => [name, id])
      );
      const cityRows = locations.flatMap(({ name, cities }) =>
        cities.map((city) => ({
          name: city,
          stateId: stateIds.get(name),
        }))
      );

      for (
        let index = 0;
        index < cityRows.length;
        index += CITY_INSERT_BATCH_SIZE
      ) {
        const result = await transaction.indianCity.createMany({
          data: cityRows.slice(index, index + CITY_INSERT_BATCH_SIZE),
          skipDuplicates: true,
        });
        seededCityCount += result.count;
      }
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  console.log(
    `Seeded ${locations.length} Indian states and ${seededCityCount} cities.`
  );
};

main()
  .catch((error) => {
    console.error("Indian location seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

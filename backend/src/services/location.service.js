import { prisma } from "../config/db.js";

export const getIndianStates = async () => {
  const states = await prisma.indianState.findMany({
    select: {
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return states.map((state) => state.name);
};

export const getIndianCities = async (stateName) => {
  const state = await prisma.indianState.findUnique({
    where: {
      name: stateName,
    },
    select: {
      id: true,
    },
  });

  if (!state) {
    const error = new Error("Indian state not found");
    error.statusCode = 404;
    throw error;
  }

  const cities = await prisma.indianCity.findMany({
    where: {
      stateId: state.id,
    },
    select: {
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return cities.map((city) => city.name);
};

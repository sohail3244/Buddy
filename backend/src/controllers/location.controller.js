import * as LocationService from "../services/location.service.js";

const handleError = (res, error) => {
  console.error("Location API Error:", error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : "Internal server error",
  });
};

export const getIndianStates = async (req, res) => {
  try {
    const states = await LocationService.getIndianStates();

    return res.status(200).json({
      success: true,
      message: "Indian states fetched successfully",
      data: { states },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getIndianCities = async (req, res) => {
  try {
    const cities = await LocationService.getIndianCities(
      req.validatedQuery.state
    );

    return res.status(200).json({
      success: true,
      message: "Cities fetched successfully",
      data: { cities },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

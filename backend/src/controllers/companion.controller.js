
import * as CompanionService from "../services/companion.service.js";

const handleError = (res, error) => {
  console.error("Companion API Error:", error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : "Internal server error",
  });
};

// POST /companions/profile
export const createCompanionProfile = async (req, res) => {
  try {
    const profile = await CompanionService.createCompanionProfile(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Companion profile created successfully",
      data: { profile },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /companions/my-profile
export const getMyCompanionProfile = async (req, res) => {
  try {
    const profile = await CompanionService.getMyCompanionProfile(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Companion profile fetched successfully",
      data: { profile },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PUT /companions/my-profile
export const updateCompanionProfile = async (req, res) => {
  try {
    const profile = await CompanionService.updateCompanionProfile(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Companion profile updated successfully",
      data: { profile },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /companions/submit
export const submitCompanionProfile = async (req, res) => {
  try {
    const profile = await CompanionService.submitCompanionProfile(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Companion profile submitted for admin approval",
      data: { profile },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /companions/admin/all
export const getAllCompanionProfiles = async (req, res) => {
  try {
    const result = await CompanionService.getAllCompanionProfiles(
      req.validatedQuery
    );

    return res.status(200).json({
      success: true,
      message: "Companion profiles fetched successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /companions/admin/:id
export const getCompanionProfileById = async (req, res) => {
  try {
    const profile = await CompanionService.getCompanionProfileById(
      req.validatedParams?.id || req.params.id
    );

    return res.status(200).json({
      success: true,
      message: "Companion profile fetched successfully",
      data: { profile },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /companions/admin/:id/status
export const updateCompanionProfileStatus = async (req, res) => {
  try {
    const profile =
      await CompanionService.updateCompanionProfileStatus(
        req.validatedParams?.id || req.params.id,
        req.user.id,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: `Companion profile status updated to ${profile.status}`,
      data: { profile },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /companions
export const getPublicCompanions = async (req, res, next) => {
  try {
    const result = await CompanionService.getPublicCompanionProfiles(
      req.validatedQuery,
      req.user?.id || null
    );

    return res.status(200).json({
      success: true,
      message: "Companion profiles fetched successfully",
      data: result.profiles,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// GET /companions/:id
export const getPublicCompanionById = async (req, res, next) => {
  try {
    const profile = await CompanionService.getPublicCompanionProfileById(
      req.validatedParams.id,
      req.user?.id || null
    );

    return res.status(200).json({
      success: true,
      message: "Companion profile fetched successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// GET /companions/filters
export const getPublicCompanionFiltersList = async (req, res, next) => {
  try {
    const filters = await CompanionService.getPublicCompanionFilters();

    return res.status(200).json({
      success: true,
      message: "Companion filters fetched successfully",
      data: filters,
    });
  } catch (error) {
    next(error);
  }
};

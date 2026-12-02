import PlanService from "../services/plan.service.js";

const createPlan = async (req, res) => {
  try {
    const plan = await PlanService.createPlan(req.body);

    return res.status(201).json({
      success: true,
      message: "Subscription plan created successfully",
      data: { plan },
    });
  } catch (error) {
    console.error("Create Plan Error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Unable to create subscription plan",
    });
  }
};

const getAllPlans = async (req, res) => {
  try {
    const result = await PlanService.getAllPlans(req.planFilters);

    return res.status(200).json({
      success: true,
      message: "Subscription plans fetched successfully",
      data: result.plans,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get All Plans Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch subscription plans",
    });
  }
};

const getPlanById = async (req, res) => {
  try {
    const plan = await PlanService.getPlanById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Subscription plan fetched successfully",
      data: { plan },
    });
  } catch (error) {
    console.error("Get Plan Error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Unable to fetch subscription plan",
    });
  }
};

const updatePlan = async (req, res) => {
  try {
    const plan = await PlanService.updatePlan(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Subscription plan updated successfully",
      data: { plan },
    });
  } catch (error) {
    console.error("Update Plan Error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Unable to update subscription plan",
    });
  }
};

export default {
  createPlan,
  getAllPlans,
  getPlanById,
  updatePlan,
};
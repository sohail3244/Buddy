import { prisma } from "../config/db.js";
import Razorpay from "razorpay";
import crypto from "node:crypto";

// ============================================
// CONSTANTS
// ============================================

const DAY_IN_MS = 24 * 60 * 60 * 1000;

// ============================================
// ERROR HELPER
// ============================================

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ============================================
// RAZORPAY INSTANCE
// ============================================

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw createError(
      "Razorpay configuration is missing",
      500
    );
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

// ============================================
// SAFE SUBSCRIPTION INCLUDE
// ============================================

const subscriptionInclude = {
  plan: {
    select: {
      id: true,
      name: true,
      isActive: true,
      isPopular: true,
    },
  },

  payments: {
    select: {
      id: true,
      amount: true,
      currency: true,
      razorpayOrderId: true,
      razorpayPaymentId: true,
      status: true,
      paidAt: true,
      createdAt: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  },
};

// ============================================
// FORMAT SUBSCRIPTION
// ============================================

const formatSubscription = (subscription) => {
  if (!subscription) {
    return null;
  }

  const isUnlimited =
    subscription.bookingLimit === null;

  const remainingBookings = isUnlimited
    ? null
    : Math.max(
        0,
        subscription.bookingLimit -
          subscription.usedBookings
      );

  const remainingDays = subscription.expiresAt
    ? Math.max(
        0,
        Math.ceil(
          (
            new Date(subscription.expiresAt).getTime() -
            Date.now()
          ) / DAY_IN_MS
        )
      )
    : 0;

  const isActive =
    subscription.status === "ACTIVE" &&
    subscription.expiresAt !== null &&
    new Date(subscription.expiresAt).getTime() >
      Date.now();

  return {
    ...subscription,

    isActive,
    isUnlimited,
    remainingBookings,
    remainingDays,

    canBook:
      isActive &&
      (isUnlimited || remainingBookings > 0),
  };
};

// ============================================
// SERIALIZABLE TRANSACTION
// ============================================

const runTransaction = async (callback) => {
  try {
    return await prisma.$transaction(callback, {
      isolationLevel: "Serializable",
    });

  } catch (error) {
    if (error.code === "P2034") {
      throw createError(
        "Another subscription request is in progress. Please try again.",
        409
      );
    }

    throw error;
  }
};

// ============================================
// EXPIRE OLD SUBSCRIPTIONS
// ============================================

export const expireSubscriptions = async (
  userId = null
) => {
  const where = {
    status: "ACTIVE",

    expiresAt: {
      lte: new Date(),
    },
  };

  if (userId) {
    where.userId = userId;
  }

  const result = await prisma.subscription.updateMany({
    where,

    data: {
      status: "EXPIRED",
    },
  });

  return {
    expiredCount: result.count,
  };
};

// ============================================
// CHECK CUSTOMER
// ============================================

const checkCustomer = async (userId) => {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      role: "CUSTOMER",
      status: "ACTIVE",
    },

    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  });

  if (!user) {
    throw createError(
      "Customer account is not available",
      403
    );
  }

  return user;
};

// ============================================
// PURCHASE SUBSCRIPTION
// ============================================

export const purchaseSubscription = async (
  userId,
  planId
) => {
  const user = await checkCustomer(userId);

  const razorpay = getRazorpay();

  await expireSubscriptions(userId);

  // Create subscription and payment records
  const result = await runTransaction(async (tx) => {
    const activeSubscription =
      await tx.subscription.findFirst({
        where: {
          userId,
          status: "ACTIVE",

          expiresAt: {
            gt: new Date(),
          },
        },
      });

    if (activeSubscription) {
      throw createError(
        "You already have an active subscription",
        409
      );
    }

    // Reuse an existing pending purchase
    const pendingSubscription =
      await tx.subscription.findFirst({
        where: {
          userId,
          status: "PENDING",
        },

        include: {
          payments: {
            orderBy: {
              createdAt: "desc",
            },

            take: 1,
          },
        },
      });

    if (pendingSubscription) {
      const payment =
        pendingSubscription.payments[0];

      if (
        pendingSubscription.planId === planId &&
        payment?.status === "PENDING" &&
        payment?.razorpayOrderId
      ) {
        return {
          subscription: pendingSubscription,
          payment,
          reused: true,
        };
      }

      throw createError(
        "A subscription purchase is already pending. Complete or resolve it before purchasing another plan.",
        409
      );
    }

    // Fetch active plan
    const plan = await tx.plan.findFirst({
      where: {
        id: planId,
        isActive: true,
      },
    });

    if (!plan) {
      throw createError(
        "Plan not found or inactive",
        404
      );
    }

    // Convert rupees into paise
    const amount = plan.price
      .mul(100)
      .toNumber();

    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      amount > 2147483647
    ) {
      throw createError(
        "Invalid subscription amount",
        400
      );
    }

    // Create plan snapshot
    const subscription =
      await tx.subscription.create({
        data: {
          userId,
          planId: plan.id,

          planName: plan.name,
          price: plan.price,
          currency: plan.currency,

          validityDays: plan.validityDays,

          bookingLimit: plan.bookingLimit,
          usedBookings: 0,

          features: plan.features ?? [],

          status: "PENDING",
        },
      });

    // Create pending payment
    const payment =
      await tx.subscriptionPayment.create({
        data: {
          userId,

          subscriptionId: subscription.id,

          amount,
          currency: plan.currency,

          status: "PENDING",
        },
      });

    return {
      subscription,
      payment,
      reused: false,
    };
  });

  let orderId = result.payment.razorpayOrderId;

  // Create Razorpay order outside DB transaction
  if (!result.reused) {
    let order;

    try {
      order = await razorpay.orders.create({
        amount: result.payment.amount,

        currency: result.payment.currency,

        receipt: result.payment.id,

        notes: {
          type: "CUSTOMER_SUBSCRIPTION",
          userId,
          planId,

          subscriptionId:
            result.subscription.id,
        },
      });

    } catch (error) {
      console.error(
        "Subscription Order Error:",
        error.message
      );

      // Keep pending record for reconciliation.
      // A network error does not prove that
      // Razorpay failed to create the order.

      throw createError(
        "Unable to create payment order. Please contact support if the purchase remains pending.",
        502
      );
    }

    await prisma.subscriptionPayment.update({
      where: {
        id: result.payment.id,
      },

      data: {
        razorpayOrderId: order.id,
      },
    });

    orderId = order.id;
  }

  const subscription =
    await prisma.subscription.findUnique({
      where: {
        id: result.subscription.id,
      },

      include: subscriptionInclude,
    });

  return {
    subscription: formatSubscription(subscription),

    payment: {
      subscriptionId: subscription.id,

      razorpayOrderId: orderId,

      amount: result.payment.amount,

      currency: result.payment.currency,

      keyId: process.env.RAZORPAY_KEY_ID,

      name: subscription.planName,

      description: `${subscription.validityDays} days subscription`,

      prefill: {
        name: user.name || "",
        email: user.email || "",
        contact: user.phone || "",
      },
    },
  };
};

// ============================================
// VERIFY RAZORPAY SIGNATURE
// ============================================

const verifySignature = ({
  orderId,
  paymentId,
  signature,
}) => {
  const secret =
    process.env.RAZORPAY_KEY_SECRET;

  if (!secret) {
    throw createError(
      "Razorpay secret is missing",
      500
    );
  }

  if (
    typeof signature !== "string" ||
    !/^[a-fA-F0-9]{64}$/.test(signature)
  ) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest();

  const receivedSignature = Buffer.from(
    signature,
    "hex"
  );

  return (
    expectedSignature.length ===
      receivedSignature.length &&

    crypto.timingSafeEqual(
      expectedSignature,
      receivedSignature
    )
  );
};

// ============================================
// VERIFY SUBSCRIPTION PAYMENT
// ============================================

export const verifySubscriptionPayment = async (
  userId,
  payload
) => {
  await checkCustomer(userId);

  const {
    subscriptionId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  } = payload;

  // Verify subscription ownership
  const subscription =
    await prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        userId,
      },
    });

  if (!subscription) {
    throw createError(
      "Subscription not found",
      404
    );
  }

  // Fetch stored payment order
  const payment =
    await prisma.subscriptionPayment.findFirst({
      where: {
        userId,
        subscriptionId,
        razorpayOrderId,
      },
    });

  if (!payment) {
    throw createError(
      "Payment order not found",
      404
    );
  }

  // Verify signature using stored order ID
  const isValidSignature = verifySignature({
    orderId: payment.razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
  });

  if (!isValidSignature) {
    throw createError(
      "Invalid payment signature",
      400
    );
  }

  // Idempotent payment verification
  if (payment.status === "PAID") {
    if (
      payment.razorpayPaymentId !==
      razorpayPaymentId
    ) {
      throw createError(
        "Payment already verified with another payment ID",
        409
      );
    }

    await expireSubscriptions(userId);

    const existingSubscription =
      await prisma.subscription.findUnique({
        where: {
          id: subscriptionId,
        },

        include: subscriptionInclude,
      });

    return formatSubscription(
      existingSubscription
    );
  }

  if (
    subscription.status !== "PENDING" ||
    payment.status !== "PENDING"
  ) {
    throw createError(
      "Subscription payment cannot be processed",
      409
    );
  }

  // Fetch actual payment from Razorpay
  const razorpay = getRazorpay();

  let razorpayPayment;

  try {
    razorpayPayment =
      await razorpay.payments.fetch(
        razorpayPaymentId
      );

  } catch (error) {
    console.error(
      "Razorpay Verification Error:",
      error.message
    );

    throw createError(
      "Unable to verify payment. Please try again.",
      502
    );
  }

  // Verify order
  if (
    razorpayPayment.order_id !==
    payment.razorpayOrderId
  ) {
    throw createError(
      "Payment order mismatch",
      400
    );
  }

  // Verify amount
  if (
    Number(razorpayPayment.amount) !==
    payment.amount
  ) {
    throw createError(
      "Payment amount mismatch",
      400
    );
  }

  // Verify currency
  if (
    razorpayPayment.currency !==
    payment.currency
  ) {
    throw createError(
      "Payment currency mismatch",
      400
    );
  }

  // Verify captured payment
  if (
    razorpayPayment.status !== "captured" ||
    razorpayPayment.captured !== true
  ) {
    throw createError(
      "Payment has not been captured yet",
      409
    );
  }

  if (
    Number(razorpayPayment.amount_refunded || 0) > 0
  ) {
    throw createError(
      "Payment has already been refunded",
      409
    );
  }

  // Activate subscription securely
  try {
    const activatedSubscription =
      await runTransaction(async (tx) => {
        const now = new Date();

        // Expire old subscriptions
        await tx.subscription.updateMany({
          where: {
            userId,
            status: "ACTIVE",

            expiresAt: {
              lte: now,
            },
          },

          data: {
            status: "EXPIRED",
          },
        });

        // Recheck payment inside transaction
        const currentPayment =
          await tx.subscriptionPayment.findUnique({
            where: {
              id: payment.id,
            },
          });

        if (
          currentPayment.status === "PAID" &&
          currentPayment.razorpayPaymentId ===
            razorpayPaymentId
        ) {
          return tx.subscription.findUnique({
            where: {
              id: subscriptionId,
            },

            include: subscriptionInclude,
          });
        }

        if (
          currentPayment.status !== "PENDING"
        ) {
          throw createError(
            "Payment cannot be processed",
            409
          );
        }

        // Prevent payment ID reuse
        const duplicatePayment =
          await tx.subscriptionPayment.findFirst({
            where: {
              razorpayPaymentId,

              NOT: {
                id: payment.id,
              },
            },
          });

        if (duplicatePayment) {
          throw createError(
            "Payment has already been used",
            409
          );
        }

        // Prevent multiple active subscriptions
        const existingActive =
          await tx.subscription.findFirst({
            where: {
              userId,
              status: "ACTIVE",

              expiresAt: {
                gt: now,
              },

              NOT: {
                id: subscriptionId,
              },
            },
          });

        if (existingActive) {
          throw createError(
            "Another subscription is already active. Contact support to resolve this payment.",
            409
          );
        }

        const currentSubscription =
          await tx.subscription.findFirst({
            where: {
              id: subscriptionId,
              userId,
              status: "PENDING",
            },
          });

        if (!currentSubscription) {
          throw createError(
            "Subscription is no longer pending",
            409
          );
        }

        // Calculate validity
        const startsAt = now;

        const expiresAt = new Date(
          startsAt.getTime() +
            currentSubscription.validityDays *
              DAY_IN_MS
        );

        // Update payment
        const paymentUpdate =
          await tx.subscriptionPayment.updateMany({
            where: {
              id: payment.id,
              status: "PENDING",
            },

            data: {
              razorpayPaymentId,
              razorpaySignature,

              status: "PAID",
              paidAt: now,
            },
          });

        if (paymentUpdate.count !== 1) {
          throw createError(
            "Payment was already processed",
            409
          );
        }

        // Activate subscription
        const subscriptionUpdate =
          await tx.subscription.updateMany({
            where: {
              id: subscriptionId,
              userId,
              status: "PENDING",
            },

            data: {
              status: "ACTIVE",
              startsAt,
              expiresAt,
              usedBookings: 0,
            },
          });

        if (subscriptionUpdate.count !== 1) {
          throw createError(
            "Subscription activation failed",
            409
          );
        }

        return tx.subscription.findUnique({
          where: {
            id: subscriptionId,
          },

          include: subscriptionInclude,
        });
      });

    return formatSubscription(
      activatedSubscription
    );

  } catch (error) {
    if (error.code === "P2002") {
      throw createError(
        "Payment has already been processed",
        409
      );
    }

    throw error;
  }
};

// ============================================
// GET CUSTOMER ACTIVE SUBSCRIPTION
// ============================================

export const getMySubscription = async (
  userId
) => {
  await expireSubscriptions(userId);

  const subscription =
    await prisma.subscription.findFirst({
      where: {
        userId,
        status: "ACTIVE",

        expiresAt: {
          gt: new Date(),
        },
      },

      orderBy: {
        createdAt: "desc",
      },

      include: subscriptionInclude,
    });

  return formatSubscription(subscription);
};

// ============================================
// GET CUSTOMER SUBSCRIPTION HISTORY
// ============================================

export const getMySubscriptionHistory = async (
  userId,
  query = {}
) => {
  await expireSubscriptions(userId);

  const {
    page = 1,
    limit = 10,
    status,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  const where = {
    userId,
  };

  if (status) {
    where.status = status;
  }

  const [subscriptions, total] =
    await prisma.$transaction([
      prisma.subscription.findMany({
        where,

        skip: (page - 1) * limit,
        take: limit,

        orderBy: [
          {
            [sortBy]: sortOrder,
          },
          {
            id: "asc",
          },
        ],

        include: subscriptionInclude,
      }),

      prisma.subscription.count({
        where,
      }),
    ]);

  return {
    subscriptions: subscriptions.map(
      formatSubscription
    ),

    pagination: {
      page,
      limit,
      total,

      totalPages: Math.ceil(total / limit),

      hasNextPage: page * limit < total,

      hasPreviousPage: page > 1,
    },
  };
};

// ============================================
// GET ALL SUBSCRIPTIONS — ADMIN
// ============================================

export const getAllSubscriptions = async (
  query = {}
) => {
  await expireSubscriptions();

  const {
    page = 1,
    limit = 10,
    search = "",
    status,
    userId,
    planId,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  const where = {};

  if (status) {
    where.status = status;
  }

  if (userId) {
    where.userId = userId;
  }

  if (planId) {
    where.planId = planId;
  }

  if (search.trim()) {
    const keyword = search.trim();

    where.OR = [
      {
        planName: {
          contains: keyword,
        },
      },

      {
        user: {
          is: {
            name: {
              contains: keyword,
            },
          },
        },
      },

      {
        user: {
          is: {
            email: {
              contains: keyword,
            },
          },
        },
      },

      {
        user: {
          is: {
            phone: {
              contains: keyword,
            },
          },
        },
      },
    ];
  }

  const [subscriptions, total] =
    await prisma.$transaction([
      prisma.subscription.findMany({
        where,

        skip: (page - 1) * limit,
        take: limit,

        orderBy: [
          {
            [sortBy]: sortOrder,
          },
          {
            id: "asc",
          },
        ],

        include: {
          ...subscriptionInclude,

          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              profilePhoto: true,
              status: true,
            },
          },
        },
      }),

      prisma.subscription.count({
        where,
      }),
    ]);

  return {
    subscriptions: subscriptions.map(
      formatSubscription
    ),

    pagination: {
      page,
      limit,
      total,

      totalPages: Math.ceil(total / limit),

      hasNextPage: page * limit < total,

      hasPreviousPage: page > 1,
    },
  };
};

// ============================================
// GET SUBSCRIPTION BY ID — ADMIN
// ============================================

export const getAdminSubscriptionById = async (
  subscriptionId
) => {
  await expireSubscriptions();

  const subscription =
    await prisma.subscription.findUnique({
      where: {
        id: subscriptionId,
      },

      include: {
        ...subscriptionInclude,

        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            profilePhoto: true,
            status: true,
          },
        },
      },
    });

  if (!subscription) {
    throw createError(
      "Subscription not found",
      404
    );
  }

  return formatSubscription(subscription);
};

// ============================================
// CANCEL SUBSCRIPTION — ADMIN
// ============================================

export const cancelSubscription = async (
  subscriptionId
) => {
  await expireSubscriptions();

  const subscription =
    await prisma.subscription.findUnique({
      where: {
        id: subscriptionId,
      },
    });

  if (!subscription) {
    throw createError(
      "Subscription not found",
      404
    );
  }

  if (subscription.status === "CANCELLED") {
    throw createError(
      "Subscription is already cancelled",
      409
    );
  }

  // Pending payments require reconciliation.
  // Do not cancel an order that may still be paid.

  if (subscription.status === "PENDING") {
    throw createError(
      "Resolve the pending payment before cancellation",
      409
    );
  }

  if (subscription.status !== "ACTIVE") {
    throw createError(
      "Only active subscriptions can be cancelled",
      400
    );
  }

  const result =
    await prisma.subscription.updateMany({
      where: {
        id: subscriptionId,
        status: "ACTIVE",

        expiresAt: {
          gt: new Date(),
        },
      },

      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
    });

  if (result.count !== 1) {
    throw createError(
      "Subscription status has changed",
      409
    );
  }

  const updatedSubscription =
    await prisma.subscription.findUnique({
      where: {
        id: subscriptionId,
      },

      include: subscriptionInclude,
    });

  return formatSubscription(
    updatedSubscription
  );
};

// ============================================
// CHECK SUBSCRIPTION BOOKING PERMISSION
// ============================================

export const checkSubscriptionBookingPermission =
  async (userId) => {
    const subscription =
      await getMySubscription(userId);

    if (!subscription) {
      return {
        allowed: false,

        reason: "Active subscription required",

        subscription: null,
      };
    }

    if (
      !subscription.isUnlimited &&
      subscription.remainingBookings <= 0
    ) {
      return {
        allowed: false,

        reason: "Booking limit reached",

        subscription,
      };
    }

    return {
      allowed: true,

      reason: null,

      subscription,
    };
  };

// ============================================
// INCREMENT BOOKING USAGE
// ============================================

// Call this inside the SAME database transaction
// that creates or confirms a booking.

export const consumeBookingUsage = async (
  userId,
  tx
) => {
  if (!tx) {
    throw createError(
      "Booking transaction is required",
      500
    );
  }

  const now = new Date();

  const subscription =
    await tx.subscription.findFirst({
      where: {
        userId,
        status: "ACTIVE",

        expiresAt: {
          gt: now,
        },
      },
    });

  if (!subscription) {
    throw createError(
      "Active subscription required",
      403
    );
  }

  if (
    subscription.bookingLimit !== null &&
    subscription.usedBookings >=
      subscription.bookingLimit
  ) {
    throw createError(
      "Your subscription booking limit has been reached",
      403
    );
  }

  const where = {
    id: subscription.id,

    userId,

    status: "ACTIVE",

    expiresAt: {
      gt: new Date(),
    },
  };

  if (subscription.bookingLimit !== null) {
    where.usedBookings = {
      lt: subscription.bookingLimit,
    };
  }

  const result =
    await tx.subscription.updateMany({
      where,

      data: {
        usedBookings: {
          increment: 1,
        },
      },
    });

  if (result.count !== 1) {
    throw createError(
      "Subscription expired or booking limit reached",
      409
    );
  }

  const updatedSubscription =
    await tx.subscription.findUnique({
      where: {
        id: subscription.id,
      },
    });

  return formatSubscription(
    updatedSubscription
  );
};
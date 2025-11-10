const asyncHandler = (handlerFunc) => async (req, res, next) => {
  try {
    await handlerFunc(req, res, next);
  } catch (err) {
    console.error("❌ Error:", err);

    const status = err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    // Optional: log stack only in dev
    const stack = process.env.NODE_ENV === "development" ? err.stack : undefined;

    res.status(status).json({
      success: false,
      message,
      errors: err.errors || [],
      stack,
    });
  }
};

export default asyncHandler;

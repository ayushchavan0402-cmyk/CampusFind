const { validationResult } = require("express-validator");
const { removeUploadedFile } = require("../middleware/upload");

/**
 * Check express-validator results and return 400 with field errors if invalid.
 * Cleans up any uploaded file attached during the rejected request.
 */
function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    if (req.file) {
      removeUploadedFile(
        req.file.url || req.file.secure_url || (req.file.filename ? `/uploads/${req.file.filename}` : "")
      );
    }
    const errors = result.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return res.status(400).json({
      success: false,
      message: errors[0].message,
      errors,
    });
  }
  next();
}

module.exports = { validateRequest };

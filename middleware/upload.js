const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require("../config/cloudinary");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

let warnedLocalFallback = false;

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const isMimeValid = ALLOWED_MIME_TYPES.includes(file.mimetype);
  const isExtValid = ALLOWED_EXTENSIONS.includes(ext);

  if (!isMimeValid || !isExtValid) {
    const err = new Error("Invalid file type. Only JPG, PNG, and WEBP images are allowed.");
    err.statusCode = 400;
    return cb(err, false);
  }

  cb(null, true);
}

const multerMemory = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

/**
 * Persist an uploaded image either to Cloudinary (secure_url) when credentials
 * are configured, or to local /uploads as an offline/test fallback.
 */
function uploadSingle(fieldName, { folder = "campusfind/items" } = {}) {
  const parseSingle = multerMemory.single(fieldName);

  return (req, res, next) => {
    parseSingle(req, res, async (err) => {
      if (err) return next(err);
      if (!req.file) return next();

      try {
        if (isCloudinaryConfigured()) {
          const result = await uploadBufferToCloudinary(req.file.buffer, { folder });
          req.file.secure_url = result.secure_url;
          req.file.public_id = result.public_id || "";
          req.file.url = result.secure_url;
          req.file.path = result.secure_url;
          req.file.storage = "cloudinary";
          return next();
        }

        if (!warnedLocalFallback) {
          warnedLocalFallback = true;
          console.warn(
            "⚠️ Cloudinary env vars not configured; falling back to local /uploads storage (ephemeral on Render)."
          );
        }
        if (!fs.existsSync(UPLOAD_DIR)) {
          await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
        }
        const ext = path.extname(req.file.originalname).toLowerCase();
        const safeExt = ALLOWED_EXTENSIONS.includes(ext) ? ext : ".jpg";
        const filename = `item-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;
        await fs.promises.writeFile(path.join(UPLOAD_DIR, filename), req.file.buffer);
        req.file.filename = filename;
        req.file.url = `/uploads/${filename}`;
        req.file.path = req.file.url;
        req.file.storage = "local";
        return next();
      } catch (uploadErr) {
        const mapped = new Error(
          uploadErr?.message || "Failed to upload image to cloud storage."
        );
        mapped.statusCode = 502;
        return next(mapped);
      }
    });
  };
}

/**
 * Remove a previously saved upload from local /uploads or Cloudinary.
 */
function removeUploadedFile(fileUrl) {
  if (!fileUrl || typeof fileUrl !== "string") return;
  if (fileUrl.startsWith("/uploads/")) {
    const filename = path.basename(fileUrl);
    const fullPath = path.join(UPLOAD_DIR, filename);
    if (fullPath.startsWith(UPLOAD_DIR) && fs.existsSync(fullPath)) {
      fs.unlink(fullPath, () => {});
    }
    return;
  }
  if (fileUrl.startsWith("http")) {
    deleteFromCloudinary(fileUrl);
  }
}

const upload = {
  single: (fieldName, options) => uploadSingle(fieldName, options),
};

module.exports = {
  upload,
  uploadSingle,
  removeUploadedFile,
  UPLOAD_DIR,
  MAX_FILE_SIZE,
};

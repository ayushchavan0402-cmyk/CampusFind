const { Readable } = require("stream");
const { v2: cloudinary } = require("cloudinary");

function getCloudinaryCredentials() {
  return {
    cloud_name: String(process.env.CLOUDINARY_CLOUD_NAME || "").trim(),
    api_key: String(process.env.CLOUDINARY_API_KEY || "").trim(),
    api_secret: String(process.env.CLOUDINARY_API_SECRET || "").trim(),
  };
}

function isCloudinaryConfigured() {
  const { cloud_name, api_key, api_secret } = getCloudinaryCredentials();
  return Boolean(cloud_name && api_key && api_secret);
}

function configureCloudinary() {
  const { cloud_name, api_key, api_secret } = getCloudinaryCredentials();
  cloudinary.config({
    cloud_name,
    api_key,
    api_secret,
    secure: true,
  });
  return cloudinary;
}

/**
 * Upload an in-memory Buffer directly to Cloudinary using upload_stream.
 */
function uploadBufferToCloudinary(buffer, { folder = "campusfind/items" } = {}) {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result || !result.secure_url) {
          return reject(new Error("Cloudinary upload succeeded without a secure_url."));
        }
        resolve(result);
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });
}

/**
 * Extract Cloudinary public_id from a delivery URL for cleanup on item deletion.
 */
function extractCloudinaryPublicId(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return "";
  try {
    const parsed = new URL(imageUrl);
    if (!parsed.hostname.endsWith("cloudinary.com")) return "";
    const marker = "/upload/";
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return "";
    let remainder = parsed.pathname.slice(idx + marker.length);
    // Strip optional version segment (e.g. v1734091234/)
    remainder = remainder.replace(/^v\d+\//, "");
    // Strip file extension
    return remainder.replace(/\.[^/.]+$/, "");
  } catch {
    return "";
  }
}

async function deleteFromCloudinary(urlOrPublicId) {
  if (!urlOrPublicId || !isCloudinaryConfigured()) return;
  const publicId = urlOrPublicId.startsWith("http")
    ? extractCloudinaryPublicId(urlOrPublicId)
    : String(urlOrPublicId).trim();
  if (!publicId) return;

  try {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch {
    // Cleanup failures should not break user requests
  }
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  configureCloudinary,
  uploadBufferToCloudinary,
  extractCloudinaryPublicId,
  deleteFromCloudinary,
};

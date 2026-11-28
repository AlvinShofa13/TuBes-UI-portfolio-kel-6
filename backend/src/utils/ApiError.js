/**
 * Error dengan HTTP status code.
 * Contoh: throw new ApiError(404, 'Project tidak ditemukan');
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = ApiError;

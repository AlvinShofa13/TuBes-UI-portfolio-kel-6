/**
 * Experience controller.
 */
const experienceService = require('../services/experience.service');
const ApiError = require('../utils/ApiError');

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'ID experience tidak valid');
  }
  return id;
}

exports.getAll = async (req, res, next) => {
  try {
    const experiences = await experienceService.findAll({ owner: req.query.owner });
    res.json({ data: experiences });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const experience = await experienceService.findById(parseId(req.params.id));
    res.json({ data: experience });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const created = await experienceService.create(req.body || {});
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const updated = await experienceService.update(parseId(req.params.id), req.body || {});
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await experienceService.remove(parseId(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

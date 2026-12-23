/**
 * Skill controller.
 */
const skillService = require('../services/skill.service');
const ApiError = require('../utils/ApiError');

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'ID skill tidak valid');
  }
  return id;
}

exports.getAll = async (req, res, next) => {
  try {
    const skills = await skillService.findAll({
      owner: req.query.owner,
      category: req.query.category,
    });
    res.json({ data: skills });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const skill = await skillService.findById(parseId(req.params.id));
    res.json({ data: skill });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const created = await skillService.create(req.body || {});
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const updated = await skillService.update(parseId(req.params.id), req.body || {});
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await skillService.remove(parseId(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

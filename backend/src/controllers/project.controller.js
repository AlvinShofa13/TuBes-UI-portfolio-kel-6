/**
 * Project controller.
 */
const projectService = require('../services/project.service');
const ApiError = require('../utils/ApiError');
const { VALID_OWNERS } = require('../constants/members');

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'ID project tidak valid');
  }
  return id;
}

exports.getAll = async (req, res, next) => {
  try {
    const projects = await projectService.findAll({ owner: req.query.owner });
    res.json({ data: projects });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const project = await projectService.findById(id);
    res.json({ data: project });
  } catch (err) {
    next(err);
  }
};

exports.getByOwner = async (req, res, next) => {
  try {
    const nama = String(req.params.nama || '').toLowerCase();
    if (!VALID_OWNERS.includes(nama)) {
      return next();
    }

    const projects = await projectService.findAll({ owner: nama });
    res.json({ data: projects });
  } catch (err) {
    next(err);
  }
};

exports.getByOwnerAndSlug = async (req, res, next) => {
  try {
    const nama = String(req.params.nama || '').toLowerCase();
    if (!VALID_OWNERS.includes(nama)) {
      return next();
    }

    const project = await projectService.findByOwnerAndSlug(nama, req.params.projectSlug);
    res.json({ data: project });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const created = await projectService.create(req.body || {});
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const updated = await projectService.update(id, req.body || {});
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    await projectService.remove(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

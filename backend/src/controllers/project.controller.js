/**
 * Project controller.
 * TODO getAll:  projectService.findAll({ member: req.query.member })
 * TODO getById: projectService.findById(id) -> project + members
 * TODO create:  validasi body (title wajib, memberIds array angka), projectService.create
 * TODO update:  projectService.update(id, body) termasuk ganti memberIds
 * TODO remove:  projectService.remove(id) -> 204
 */
// const projectService = require('../services/project.service');

exports.getAll = async (req, res, next) => {
  try {
    res.status(501).json({ message: 'Belum diimplementasi' });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    res.status(501).json({ message: 'Belum diimplementasi' });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    res.status(501).json({ message: 'Belum diimplementasi' });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    res.status(501).json({ message: 'Belum diimplementasi' });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    res.status(501).json({ message: 'Belum diimplementasi' });
  } catch (err) {
    next(err);
  }
};

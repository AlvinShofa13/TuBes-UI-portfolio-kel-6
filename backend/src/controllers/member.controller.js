/**
 * Member controller.
 * TODO getAll:    memberService.findAll()            -> { data: [...] }
 * TODO getBySlug: memberService.findBySlug(slug)     -> { data: { ...member, projects: [...] } }
 * TODO update:    memberService.update(id, req.body) -> { data: member }
 */
// const memberService = require('../services/member.service');

exports.getAll = async (req, res, next) => {
  try {
    res.status(501).json({ message: 'Belum diimplementasi' });
  } catch (err) {
    next(err);
  }
};

exports.getBySlug = async (req, res, next) => {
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

/**
 * Member controller.
 * GET  /api/members        -> daftar profil anggota
 * GET  /api/members/:slug  -> profil anggota + projects, experiences, skills dari database
 * PUT  /api/members/:id    -> belum diimplementasi
 */
const memberService = require('../services/member.service');

exports.getAll = async (req, res, next) => {
  try {
    const members = await memberService.findAll();
    res.json({ data: members });
  } catch (err) {
    next(err);
  }
};

exports.getBySlug = async (req, res, next) => {
  try {
    const member = await memberService.findBySlug(req.params.slug);
    res.json({ data: member });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const member = await memberService.update(req.params.id, req.body || {});
    res.json({ data: member });
  } catch (err) {
    next(err);
  }
};

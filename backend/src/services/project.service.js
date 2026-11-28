/**
 * Project service.
 * TODO findAll({ member })  : SELECT project (+ filter by member slug)
 * TODO findById(id)         : SELECT project + daftar anggota pemilik
 * TODO create(data)         : TRANSACTION -> INSERT projects, INSERT project_members
 * TODO update(id, data)     : TRANSACTION -> UPDATE projects, DELETE + INSERT project_members
 * TODO remove(id)           : DELETE projects (relasi ikut terhapus via CASCADE)
 */
// const pool = require('../config/db');
// const ApiError = require('../utils/ApiError');

exports.findAll = async ({ member } = {}) => {};
exports.findById = async (id) => {};
exports.create = async (data) => {};
exports.update = async (id, data) => {};
exports.remove = async (id) => {};

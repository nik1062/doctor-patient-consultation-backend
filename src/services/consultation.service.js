const { Consultation, User } = require('../models');
const ApiError = require('../utils/ApiError');

const VALID_STATUSES = ['PENDING', 'ACTIVE', 'COMPLETED'];

async function createConsultation(patientId, doctorId) {
  const doctor = await User.findOne({ where: { id: doctorId, role: 'DOCTOR' } });
  if (!doctor) {
    throw new ApiError(404, 'Doctor not found');
  }

  return Consultation.create({ patientId, doctorId, status: 'PENDING' });
}

async function listConsultationsForUser(user) {
  const where = user.role === 'DOCTOR' ? { doctorId: user.id } : { patientId: user.id };

  return Consultation.findAll({
    where,
    include: [
      { model: User, as: 'patient', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'doctor', attributes: ['id', 'name', 'email'] },
    ],
    order: [['createdAt', 'DESC']],
  });
}

async function getConsultationById(id, user) {
  const consultation = await Consultation.findByPk(id, {
    include: [
      { model: User, as: 'patient', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'doctor', attributes: ['id', 'name', 'email'] },
    ],
  });

  if (!consultation) {
    throw new ApiError(404, 'Consultation not found');
  }

  assertIsParticipant(consultation, user);

  return consultation;
}

async function updateStatus(id, newStatus, user) {
  if (!VALID_STATUSES.includes(newStatus)) {
    throw new ApiError(400, `status must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  const consultation = await Consultation.findByPk(id);
  if (!consultation) {
    throw new ApiError(404, 'Consultation not found');
  }

  if (consultation.doctorId !== user.id) {
    throw new ApiError(403, 'Only the assigned doctor can update this consultation status');
  }

  if (consultation.status === 'COMPLETED') {
    throw new ApiError(400, 'Completed consultations cannot be modified');
  }

  consultation.status = newStatus;
  await consultation.save();

  return consultation;
}

function assertIsParticipant(consultation, user) {
  const isParticipant = consultation.patientId === user.id || consultation.doctorId === user.id;
  if (!isParticipant) {
    throw new ApiError(403, 'You do not have access to this consultation');
  }
}

module.exports = {
  createConsultation,
  listConsultationsForUser,
  getConsultationById,
  updateStatus,
  assertIsParticipant,
};

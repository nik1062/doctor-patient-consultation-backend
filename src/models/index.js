const sequelize = require('../config/database');
const User = require('./user.model');
const DoctorProfile = require('./doctorProfile.model');
const Consultation = require('./consultation.model');
const Message = require('./message.model');

User.hasOne(DoctorProfile, { foreignKey: 'userId', as: 'doctorProfile' });
DoctorProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Consultation, { foreignKey: 'patientId', as: 'consultationsAsPatient' });
User.hasMany(Consultation, { foreignKey: 'doctorId', as: 'consultationsAsDoctor' });
Consultation.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });
Consultation.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

Consultation.hasMany(Message, { foreignKey: 'consultationId', as: 'messages', onDelete: 'CASCADE' });
Message.belongsTo(Consultation, { foreignKey: 'consultationId', as: 'consultation' });

User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

module.exports = {
  sequelize,
  User,
  DoctorProfile,
  Consultation,
  Message,
};

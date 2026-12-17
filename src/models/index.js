// ONE Sequelize instance (one connection pool) for the whole API.
// Every other file imports it from here - nobody opens a second one.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Session = require('./session')(sequelize, DataTypes);
const SessionPlayer = require('./session-player')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Choice = require('./choice')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);
QuestionSet.hasMany(Question, { foreignKey: 'question_set_id', as: 'questions' });
Question.hasMany(Choice, { foreignKey: 'question_id', as: 'choices' });
Session.hasMany(SessionPlayer, { foreignKey: 'session_id' });
SessionPlayer.belongsTo(Session, { foreignKey: 'session_id' });
User.hasMany(QuestionSet, { foreignKey: 'created_by' });
QuestionSet.belongsTo(User, { foreignKey: 'created_by', as: 'host' });

module.exports = { sequelize, Sequelize, DataTypes, User, QuestionSet, Session, SessionPlayer, Question, Choice, Answer };

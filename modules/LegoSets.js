/********************************************************************************
*  WEB700 – Assignment 06
* 
*  I declare that this assignment is my own work in accordance with Seneca's
*  Academic Integrity Policy:
*  https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
* 
*  Name: Matthaus Matthew  Student ID: 137314233  Date: 04/08/2025
********************************************************************************/

require('dotenv').config();
require('pg');
const Sequelize = require('sequelize');

class legoData {
  constructor() {
    this.sequelize = new Sequelize(
      process.env.PGDATABASE,
      process.env.PGUSER,
      process.env.PGPASSWORD,
      {
        host: process.env.PGHOST,
        dialect: 'postgres',
        dialectOptions: {
          ssl: {
            require: true,
            rejectUnauthorized: false
          }
        }
      }
    );

    // Define Theme model
    this.Theme = this.sequelize.define('Theme', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: Sequelize.STRING
    }, {
      timestamps: false
    });

    // Define Set model
    this.Set = this.sequelize.define('Set', {
      set_num: {
        type: Sequelize.STRING,
        primaryKey: true
      },
      name: Sequelize.STRING,
      year: Sequelize.INTEGER,
      num_parts: Sequelize.INTEGER,
      theme_id: Sequelize.INTEGER,
      img_url: Sequelize.STRING
    }, {
      timestamps: false
    });

    // Define relationship
    this.Set.belongsTo(this.Theme, { foreignKey: 'theme_id' });

    
  }

  // Connect and sync Sequelize
  initialize() {
    return new Promise((resolve, reject) => {
      this.sequelize.sync().then(() => {
        resolve();
      }).catch(err => {
        reject(err);
      });
    });
  }

  // Get all sets with theme info
  getAllSets() {
    return this.Set.findAll({ include: [this.Theme] });
  }

  // Get a single set by set number
  getSetByNum(setNum) {
    return new Promise((resolve, reject) => {
      this.Set.findAll({
        where: { set_num: setNum },
        include: [this.Theme]
      }).then(data => {
        if (data.length > 0) {
          resolve(data[0]);
        } else {
          reject("Unable to find requested set");
        }
      }).catch(err => reject(err));
    });
  }

  // Get sets by theme name (case-insensitive partial match)
  getSetsByTheme(theme) {
    return this.Set.findAll({
      include: [this.Theme],
      where: {
        '$Theme.name$': {
          [Sequelize.Op.iLike]: `%${theme}%`
        }
      }
    }).then(data => {
      if (data.length > 0) return data;
      else throw "Unable to find requested sets";
    });
  }

  // Add a new set to the database
  addSet(newSet) {
    return new Promise((resolve, reject) => {
      this.Set.create(newSet).then(() => {
        resolve();
      }).catch(err => {
        reject(err.errors[0].message);
      });
    });
  }

  // Get all themes
  getAllThemes() {
    return this.Theme.findAll();
  }

  // Delete a set by set number
  deleteSetByNum(setNum) {
    return new Promise((resolve, reject) => {
      this.Set.destroy({ where: { set_num: setNum } })
        .then(() => resolve())
        .catch(err => reject(err.errors[0].message));
    });
  }
}

module.exports = legoData;

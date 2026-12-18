"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn("Expenses", "category", {
      type: Sequelize.ENUM(
        "Food",
        "Petrol",
        "Salary",
        "Bills",
        "Shopping",
        "Entertainment",
        "Travel",
        "Other",
      ),
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn("Expenses", "category", {
      type: Sequelize.ENUM(
        "Food",
        "Petrol",
        "Salary",
        "Bills",
        "Shopping",
        "Travel",
        "Other",
      ),
      allowNull: false,
    });
  },
};

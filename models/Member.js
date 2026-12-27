import { DataTypes } from "sequelize";
import sequelize from "../sequelize.js";

const Member = sequelize.define(
  "Member",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
    },
  },
  {
    tableName: "members",
    timestamps: false,
  }
);

export default Member;

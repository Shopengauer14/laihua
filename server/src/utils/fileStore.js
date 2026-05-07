const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");

const DATA_PATH = path.join(__dirname, "../data/db.json");
const SCHEMA_VERSION = 2;
const APP_NAME = "laihua";

function createAdmin() {
  return {
    id: "admin-1",
    role: "admin",
    firstName: "Admin",
    lastName: "laihua",
    email: "admin@example.com",
    passwordHash: bcrypt.hashSync("admin123", 10),
    createdAt: new Date().toISOString()
  };
}

function createInitialData() {
  return {
    meta: {
      app: APP_NAME,
      schemaVersion: SCHEMA_VERSION
    },
    users: [createAdmin()],
    students: []
  };
}

function migrateStore(data) {
  const next = {
    meta: {
      app: APP_NAME,
      schemaVersion: SCHEMA_VERSION
    },
    users: Array.isArray(data.users) ? data.users : [],
    students: []
  };

  const admin = next.users.find((user) => user.email === "admin@example.com");
  if (!admin) {
    next.users.push(createAdmin());
  } else {
    admin.role = "admin";
    admin.firstName = "Admin";
    admin.lastName = "laihua";
  }

  // MVP migration: remove old student rows and keep only admin/system users.
  next.users = next.users.filter((user) => user.role !== "student");

  return next;
}

function initializeStore() {
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(createInitialData(), null, 2), "utf-8");
    return;
  }

  const current = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
  if (current.meta?.schemaVersion !== SCHEMA_VERSION || current.meta?.app !== APP_NAME) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(migrateStore(current), null, 2), "utf-8");
  }
}

function readStore() {
  initializeStore();
  return JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
}

function writeStore(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
}

module.exports = {
  readStore,
  writeStore,
  initializeStore
};

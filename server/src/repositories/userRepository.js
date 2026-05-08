const { randomUUID } = require("crypto");
const { pool, isPostgresEnabled } = require("../db/pool");
const { readStore, writeStore } = require("../utils/fileStore");
const { mapUserRow } = require("./mappers");

async function createUser({ email, passwordHash, role, firstName = "", lastName = "" }) {
  if (!isPostgresEnabled()) {
    const store = readStore();
    const user = {
      id: `user-${Date.now()}`,
      role,
      firstName,
      lastName,
      email,
      passwordHash,
      createdAt: new Date().toISOString()
    };
    store.users.push(user);
    writeStore(store);
    return user;
  }

  const result = await pool.query(
    `
      INSERT INTO users (id, email, password_hash, role, first_name, last_name)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
    [randomUUID(), email, passwordHash, role, firstName, lastName]
  );

  return mapUserRow(result.rows[0]);
}

async function findUserByEmail(email) {
  if (!isPostgresEnabled()) {
    const store = readStore();
    return store.users.find((user) => user.email === email) || null;
  }

  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return mapUserRow(result.rows[0]);
}

async function findUserById(id) {
  if (!isPostgresEnabled()) {
    const store = readStore();
    return store.users.find((user) => user.id === id) || null;
  }

  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return mapUserRow(result.rows[0]);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById
};

import { createUser } from "../services/user.service.js";
import { encodeUsers } from "../services/protobuf.service.js";
import { getUserGraph } from "../services/graph.service.js";

let db;

export const setDB = (_db) => {
  db = _db;
};

export const create = async (req, res) => {
  const user = await createUser(db, req.body);
  res.json(user);
};

export const getAll = async (req, res) => {
  try {
    // 1. Read query params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    // 2. Calculate offset
    const offset = (page - 1) * limit;

    // 3. Get paginated users
    const users = await db.all(
      "SELECT * FROM users LIMIT ? OFFSET ?",
      [limit, offset]
    );

    // 4. Get total count
    const totalResult = await db.get("SELECT COUNT(*) as count FROM users");
    const total = totalResult.count;

    // 5. Calculate total pages
    const totalPages = Math.ceil(total / limit);

    // 6. Return structured response
    res.json({
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch users",
    });
  }
};

export const exportUsers = async (req, res) => {
  const users = await db.all("SELECT * FROM users");

  const buffer = encodeUsers(users);

  res.setHeader("Content-Type", "application/x-protobuf");
  res.send(buffer);
};

export const graph = async (req, res) => {
  const data = await getUserGraph(db);
  res.json(data);
};
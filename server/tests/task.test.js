const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Task = require('../models/Task');

let mongoServer;

// Start an in-memory MongoDB instance before running any tests
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 60000);

// Clear the tasks collection between tests so each test starts clean
afterEach(async () => {
  await Task.deleteMany({});
});

// Close the database connection and stop MongoMemoryServer after all tests
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Task Manager API', () => {
  test('GET /health returns ok status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('POST /api/tasks creates a new task with default values', async () => {
    const res = await request(app).post('/api/tasks').send({
      title: 'Study MERN stack',
      description: 'Review Express routes and Mongoose models',
      priority: 'High',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Study MERN stack');
    expect(res.body.data.priority).toBe('High');
    expect(res.body.data.status).toBe('Pending');
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.createdAt).toBeDefined();
  });

  test('POST /api/tasks returns 400 validation error when title is empty', async () => {
    const res = await request(app).post('/api/tasks').send({
      title: '   ',
      description: 'Missing valid title',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/title/i);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('GET /api/tasks filters by status, priority, and case-insensitive title search', async () => {
    await Task.create([
      { title: 'Build Express API', priority: 'High', status: 'Pending' },
      { title: 'Build React UI', priority: 'Medium', status: 'Completed' },
      { title: 'Write unit tests', priority: 'High', status: 'Completed' },
    ]);

    // Filter by status and priority
    const filteredRes = await request(app).get('/api/tasks?status=Completed&priority=High');
    expect(filteredRes.statusCode).toBe(200);
    expect(filteredRes.body.data).toHaveLength(1);
    expect(filteredRes.body.data[0].title).toBe('Write unit tests');

    // Case-insensitive search by title
    const searchRes = await request(app).get('/api/tasks?search=react');
    expect(searchRes.statusCode).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.data[0].title).toBe('Build React UI');
  });

  test('PUT /api/tasks/:id updates a task and marks it completed', async () => {
    const task = await Task.create({
      title: 'Submit assignment',
      priority: 'Medium',
      status: 'Pending',
    });

    const res = await request(app).put(`/api/tasks/${task._id}`).send({
      title: 'Submit final assignment',
      status: 'Completed',
      priority: 'High',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Submit final assignment');
    expect(res.body.data.status).toBe('Completed');
    expect(res.body.data.priority).toBe('High');
  });

  test('PUT /api/tasks/:id returns 400 for an invalid ObjectId', async () => {
    const res = await request(app).put('/api/tasks/invalid-id-123').send({
      status: 'Completed',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid task id/i);
  });

  test('PUT /api/tasks/:id returns 404 when task does not exist', async () => {
    const nonExistentId = new mongoose.Types.ObjectId();
    const res = await request(app).put(`/api/tasks/${nonExistentId}`).send({
      status: 'Completed',
    });

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/not found/i);
  });

  test('DELETE /api/tasks/:id deletes an existing task', async () => {
    const task = await Task.create({ title: 'Temporary task' });

    const deleteRes = await request(app).delete(`/api/tasks/${task._id}`);
    expect(deleteRes.statusCode).toBe(200);
    expect(deleteRes.body.success).toBe(true);

    const remaining = await Task.findById(task._id);
    expect(remaining).toBeNull();
  });

  test('DELETE /api/tasks/:id returns 404 for non-existent task', async () => {
    const nonExistentId = new mongoose.Types.ObjectId();
    const res = await request(app).delete(`/api/tasks/${nonExistentId}`);

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/tasks/stats returns total, completed, pending, and overdue counts', async () => {
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    yesterday.setUTCHours(0, 0, 0, 0);

    const tomorrow = new Date();
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    tomorrow.setUTCHours(0, 0, 0, 0);

    await Task.create([
      // Overdue: Pending + dueDate before today
      { title: 'Overdue task', status: 'Pending', dueDate: yesterday },
      // Pending but not overdue
      { title: 'Upcoming task', status: 'Pending', dueDate: tomorrow },
      // Completed with past dueDate (should NOT count as overdue)
      { title: 'Finished past task', status: 'Completed', dueDate: yesterday },
    ]);

    const res = await request(app).get('/api/tasks/stats');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({
      total: 3,
      completed: 1,
      pending: 2,
      overdue: 1,
    });
  });
});

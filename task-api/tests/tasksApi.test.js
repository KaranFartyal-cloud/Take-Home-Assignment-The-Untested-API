const request = require("supertest");
const app = require("../src/app");
const taskService = require("../src/services/taskService");

describe("Task API", () => {
  beforeEach(() => {
    taskService._reset(); // isolation of tasks
  });

  
  describe("GET /tasks", () => {
    test("should return no tasks if there is no tasks", async () => {
      const res = await request(app).get("/tasks");

      expect(res.body.length).toBe(0);
    });

    test("should return all tasks", async () => {
      await request(app).post("/tasks").send({ title: "Task 1" });

      const res = await request(app).get("/tasks");

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
    });

    test("should filter by status", async () => {
      await request(app).post("/tasks").send({ title: "A", status: "todo" });
      await request(app).post("/tasks").send({ title: "B", status: "done" });

      const res = await request(app).get("/tasks?status=done");

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].status).toBe("done");
    });

    test("should paginate results", async () => {
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post("/tasks")
          .send({ title: `Task ${i}` });
      }

      const res = await request(app).get("/tasks?page=1&limit=2");

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
    });
  });

  // ---------------- GET /tasks/stats ----------------
  describe("GET /tasks/stats", () => {
    test("should return stats", async () => {
      await request(app).post("/tasks").send({ title: "A", status: "todo" });
      await request(app).post("/tasks").send({ title: "B", status: "done" });

      const res = await request(app).get("/tasks/stats");

      expect(res.statusCode).toBe(200);
      expect(res.body.todo).toBe(1);
      expect(res.body.done).toBe(1);
    });
  });

  // ---------------- POST /tasks ----------------
  describe("POST /tasks", () => {
    test("should create a task", async () => {
      const res = await request(app).post("/tasks").send({ title: "New Task" });

      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe("New Task");
    });

    test("should return 400 if validation fails", async () => {
      const res = await request(app).post("/tasks").send({}); // missing title

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  // ---------------- PUT /tasks/:id ----------------
  describe("PUT /tasks/:id", () => {
    test("should update task", async () => {
      const createRes = await request(app)
        .post("/tasks")
        .send({ title: "Old" });

      const id = createRes.body.id;

      const res = await request(app)
        .put(`/tasks/${id}`)
        .send({ title: "Updated" });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe("Updated");
    });

    test("should return 404 if task not found", async () => {
      const res = await request(app)
        .put("/tasks/invalid-id")
        .send({ title: "X" });

      expect(res.statusCode).toBe(404);
    });

    test("should return 400 if validation fails", async () => {
      const createRes = await request(app)
        .post("/tasks")
        .send({ title: "Old" });

      const id = createRes.body.id;

      const res = await request(app)
        .put(`/tasks/${id}`)
        .send({ invalidField: true });

      expect(res.statusCode).toBe(400);
    });
  });

  // ---------------- DELETE /tasks/:id ----------------
  describe("DELETE /tasks/:id", () => {
    test("should delete task", async () => {
      const createRes = await request(app)
        .post("/tasks")
        .send({ title: "Delete me" });

      const id = createRes.body.id;

      const res = await request(app).delete(`/tasks/${id}`);

      expect(res.statusCode).toBe(204);
    });

    test("should return 404 if task not found", async () => {
      const res = await request(app).delete("/tasks/invalid-id");

      expect(res.statusCode).toBe(404);
    });
  });

  //PATCH /tasks/:id/complete
  
  describe("PATCH /tasks/:id/complete", () => {
    test("should mark task as complete", async () => {
      const createRes = await request(app)
        .post("/tasks")
        .send({ title: "Complete me" });

      const id = createRes.body.id;

      const res = await request(app).patch(`/tasks/${id}/complete`);

      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe("done");
      expect(res.body.completedAt).toBeDefined();
    });

    test("should return 404 if task not found", async () => {
      const res = await request(app).patch("/tasks/invalid-id/complete");

      expect(res.statusCode).toBe(404);
    });
  });
});

describe("PATCH /tasks/:id/assign", () => {
  test("should assign a task", async () => {
    const createRes = await request(app)
      .post("/tasks")
      .send({ title: "Task" });

    const id = createRes.body.id;

    const res = await request(app)
      .patch(`/tasks/${id}/assign`)
      .send({ assignee: "Karan" });

    expect(res.statusCode).toBe(200);
    expect(res.body.assignee).toBe("Karan");
  });

  test("should trim assignee", async () => {
    const createRes = await request(app)
      .post("/tasks")
      .send({ title: "Task" });

    const id = createRes.body.id;

    const res = await request(app)
      .patch(`/tasks/${id}/assign`)
      .send({ assignee: "  Karan  " });

    expect(res.body.assignee).toBe("Karan");
  });

  test("should return 400 for empty assignee", async () => {
    const createRes = await request(app)
      .post("/tasks")
      .send({ title: "Task" });

    const id = createRes.body.id;

    const res = await request(app)
      .patch(`/tasks/${id}/assign`)
      .send({ assignee: "" });

    expect(res.statusCode).toBe(400);
  });

  test("should return 404 if task not found", async () => {
    const res = await request(app)
      .patch("/tasks/invalid-id/assign")
      .send({ assignee: "Karan" });

    expect(res.statusCode).toBe(404);
  });

  test("should allow reassignment", async () => {
    const createRes = await request(app)
      .post("/tasks")
      .send({ title: "Task" });

    const id = createRes.body.id;

    await request(app)
      .patch(`/tasks/${id}/assign`)
      .send({ assignee: "A" });

    const res = await request(app)
      .patch(`/tasks/${id}/assign`)
      .send({ assignee: "B" });

    expect(res.body.assignee).toBe("B");
  });
});
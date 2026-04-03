const taskService = require("../src/services/taskService");

describe("Task Service", () => {
  beforeEach(() => {
    taskService._reset(); // isolation of tasks
  });

  describe("create", () => {
    test("should create a task with default values", () => {
      const task = taskService.create({ title: "Test Task" });

      expect(task.id).toBeDefined();
      expect(task.title).toBe("Test Task");
      expect(task.status).toBe("todo");
      expect(task.priority).toBe("medium");
      expect(task.description).toBe("");
      expect(task.completedAt).toBeNull();
    });

    test("should store created task", () => {
      taskService.create({ title: "Task 1" });

      const tasks = taskService.getAll();
      expect(tasks.length).toBe(1);
    });
  });

  describe("getAll", () => {
    test("should return empty array initially", () => {
      expect(taskService.getAll()).toEqual([]);
    });

    test("should return all tasks", () => {
      taskService.create({ title: "Task 1" });
      taskService.create({ title: "Task 2" });

      const tasks = taskService.getAll();
      expect(tasks.length).toBe(2);
    });
  });

  describe("findById", () => {
    test("should return task if exists", () => {
      const task = taskService.create({ title: "Find me" });

      const found = taskService.findById(task.id);
      expect(found).toEqual(task);
    });

    test("should return undefined if not found", () => {
      const result = taskService.findById("invalid-id");
      expect(result).toBeUndefined();
    });
  });

  describe("getByStatus", () => {
    test("should filter tasks by status", () => {
      taskService.create({ title: "A", status: "todo" });
      taskService.create({ title: "B", status: "done" });

      const result = taskService.getByStatus("todo");
      expect(result.length).toBe(1);
      expect(result[0].status).toBe("todo");
    });

    test("should return empty array if no match", () => {
      const result = taskService.getByStatus("done");
      expect(result).toEqual([]);
    });
  });

  describe("getPaginated", () => {
    test("should return correct page", () => {
      for (let i = 0; i < 5; i++) {
        taskService.create({ title: `Task ${i}` });
      }

      const result = taskService.getPaginated(0, 2);
      expect(result.length).toBe(2);
    });

    test("should return empty if page out of range", () => {
      const result = taskService.getPaginated(10, 2);
      expect(result).toEqual([]);
    });
  });

  describe("update", () => {
    test("should update task fields", () => {
      const task = taskService.create({ title: "Old" });

      const updated = taskService.update(task.id, { title: "New" });

      expect(updated.title).toBe("New");
    });

    test("should return null if task not found", () => {
      const result = taskService.update("invalid-id", { title: "X" });
      expect(result).toBeNull();
    });
  });

  describe("remove", () => {
    test("should remove task", () => {
      const task = taskService.create({ title: "Delete me" });

      const result = taskService.remove(task.id);
      expect(result).toBe(true);
      expect(taskService.getAll().length).toBe(0);
    });

    test("should return false if task not found", () => {
      const result = taskService.remove("invalid-id");
      expect(result).toBe(false);
    });
  });

  describe("completeTask", () => {
    test("should mark task as done", () => {
      const task = taskService.create({ title: "Complete me" });

      const updated = taskService.completeTask(task.id);

      expect(updated.status).toBe("done");
      expect(updated.priority).toBe("medium");
      expect(updated.completedAt).toBeDefined();
    });

    test("should return null if task not found", () => {
      const result = taskService.completeTask("invalid-id");
      expect(result).toBeNull();
    });
  });

  describe("getStats", () => {
    test("should return correct counts", () => {
      taskService.create({ title: "A", status: "todo" });
      taskService.create({ title: "B", status: "done" });

      const stats = taskService.getStats();

      expect(stats.todo).toBe(1);
      expect(stats.done).toBe(1);
    });

    test("should count overdue tasks", () => {
      const pastDate = new Date(Date.now() - 100000).toISOString();

      taskService.create({
        title: "Late task",
        dueDate: pastDate,
        status: "todo",
      });

      const stats = taskService.getStats();
      expect(stats.overdue).toBe(1);
    });
  });
});

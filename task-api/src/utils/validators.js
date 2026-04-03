const VALID_STATUSES = ["todo", "in_progress", "done"];
const VALID_PRIORITIES = ["low", "medium", "high"];
const ALLOWED_FIELDS = ["title", "status", "priority", "dueDate"];

// Here is a critical bug, The user can send any invalid field like "pizza" :  "mozarella" and the db would  have stored it"

// I fixed it by checking that only allowed fields are allowed.. 

const validateCreateTask = (body) => {
  if (!hasOnlyAllowedKeys(body)) {
    return "Fields can only contain 'title' , 'status' , 'priority' , 'duedate' ";
  }
  if (
    !body.title ||
    typeof body.title !== "string" ||
    body.title.trim() === ""
  ) {
    return "title is required and must be a non-empty string";
  }
  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return `status must be one of: ${VALID_STATUSES.join(", ")}`;
  }
  if (body.priority && !VALID_PRIORITIES.includes(body.priority)) {
    return `priority must be one of: ${VALID_PRIORITIES.join(", ")}`;
  }
  if (body.dueDate && isNaN(Date.parse(body.dueDate))) {
    return "dueDate must be a valid ISO date string";
  }
  return null;
};

const validateUpdateTask = (body) => {
  // user can also enter any field like " body.mangoes " and database will save it.. to correct it we need to define AllowedFields
  if (!hasOnlyAllowedKeys(body)) {
    return "Fields can only contain 'title' , 'status' , 'priority' , 'duedate' ";
  }
  if (
    body.title !== undefined &&
    (typeof body.title !== "string" || body.title.trim() === "")
  ) {
    return "title must be a non-empty string";
  }
  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return `status must be one of: ${VALID_STATUSES.join(", ")}`;
  }
  if (body.priority && !VALID_PRIORITIES.includes(body.priority)) {
    return `priority must be one of: ${VALID_PRIORITIES.join(", ")}`;
  }
  if (body.dueDate && isNaN(Date.parse(body.dueDate))) {
    return "dueDate must be a valid ISO date string";
  }
  return null;
};

function hasOnlyAllowedKeys(obj) {
  return Object.keys(obj).every((key) => ALLOWED_FIELDS.includes(key));
}

module.exports = { validateCreateTask, validateUpdateTask };

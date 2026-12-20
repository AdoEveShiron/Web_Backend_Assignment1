const REQUIRED_FIELDS = ['title', 'artist'];

const rules = {
  title: (v) => (isNonEmptyString(v) ? null : 'title must be a non-empty string'),
  artist: (v) => (isNonEmptyString(v) ? null : 'artist must be a non-empty string'),
  genre: (v) => (isNonEmptyString(v) ? null : 'genre must be a non-empty string'),
  durationSec: (v) =>
    Number.isInteger(v) && v > 0 ? null : 'durationSec must be an integer greater than 0',
};

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateSong(body, { partial = false } = {}) {
  const errors = [];
  const value = {};

  for (const [field, check] of Object.entries(rules)) {
    const sent = Object.hasOwn(body, field);

    if (!sent) {
      if (!partial && REQUIRED_FIELDS.includes(field)) errors.push(`${field} is required`);
      continue;
    }

    const problem = check(body[field]);
    if (problem) {
      errors.push(problem);
    } else {
      value[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }
  }

  if (partial && Object.keys(body).every((key) => !(key in rules))) {
    errors.push('at least one valid field must be sent');
  }

  return { errors, value };
}

module.exports = { validateSong };

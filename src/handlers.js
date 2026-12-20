const crypto = require('node:crypto');
const config = require('./config');
const storage = require('./storage');
const { validateSong } = require('./validate');
const { HttpError, sendJson, sendNoContent, parseBody } = require('./utils');

const notFound = () => new HttpError(404, 'Song not found');

function info(req, res) {
  const { student, resource, basePath } = config;
  sendJson(res, 200, {
    data: {
      fullName: student.fullName,
      group: student.group,
      variant: student.variant,
      resource,
      endpoints: [
        'GET /',
        `GET ${basePath}`,
        `GET ${basePath}/:id`,
        `POST ${basePath}`,
        `PUT ${basePath}/:id`,
        `PATCH ${basePath}/:id`,
        `DELETE ${basePath}/:id`,
      ],
    },
  });
}

async function list(req, res, { url }) {
  let songs = await storage.readAll();
  const artist = url.searchParams.get('artist');
  if (artist !== null) {
    const wanted = artist.toLowerCase();
    songs = songs.filter((song) => String(song.artist).toLowerCase() === wanted);
  }
  sendJson(res, 200, { count: songs.length, data: songs });
}

async function getOne(req, res, { params }) {
  const songs = await storage.readAll();
  const song = songs.find((item) => item.id === params.id);
  if (!song) throw notFound();
  sendJson(res, 200, { data: song });
}

async function create(req, res) {
  const body = await parseBody(req);
  const { errors, value } = validateSong(body);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  const now = new Date().toISOString();
  const song = { id: crypto.randomUUID(), ...value, createdAt: now, updatedAt: now };

  await storage.runExclusive(async () => {
    const songs = await storage.readAll();
    songs.push(song);
    await storage.writeAll(songs);
  });

  sendJson(res, 201, { data: song }, { Location: `${config.basePath}/${song.id}` });
}

function updateHandler({ partial }) {
  return async (req, res, { params }) => {
    const songs = await storage.readAll();
    if (!songs.some((item) => item.id === params.id)) throw notFound();

    const body = await parseBody(req);
    const { errors, value } = validateSong(body, { partial });
    if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

    const updated = await storage.runExclusive(async () => {
      const current = await storage.readAll();
      const index = current.findIndex((item) => item.id === params.id);
      if (index === -1) throw notFound();

      const old = current[index];
      const base = partial ? old : { id: old.id, createdAt: old.createdAt };
      current[index] = { ...base, ...value, updatedAt: new Date().toISOString() };
      await storage.writeAll(current);
      return current[index];
    });

    sendJson(res, 200, { data: updated });
  };
}

async function remove(req, res, { params }) {
  await storage.runExclusive(async () => {
    const songs = await storage.readAll();
    const index = songs.findIndex((item) => item.id === params.id);
    if (index === -1) throw notFound();
    songs.splice(index, 1);
    await storage.writeAll(songs);
  });
  sendNoContent(res);
}

module.exports = {
  info,
  list,
  getOne,
  create,
  replace: updateHandler({ partial: false }),
  update: updateHandler({ partial: true }),
  remove,
};

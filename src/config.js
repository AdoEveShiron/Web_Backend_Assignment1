const path = require('node:path');

module.exports = {
  port: Number(process.env.PORT) || 3000,
  resource: 'songs',
  basePath: '/api/songs',
  dataFile: path.join(__dirname, '..', 'data', 'songs.json'),
  student: {
    fullName: 'Dinmukhammed Dauletkhan',
    group: 'SE-2538',
    variant: 7,
  },
};

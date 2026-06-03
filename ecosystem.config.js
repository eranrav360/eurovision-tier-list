module.exports = {
  apps: [{
    name: 'eurovision-api',
    script: 'server/index.js',
    env: {
      PORT: 3016,
      MEDIA_DIR: '/var/www/eurovision/media',
    },
  }],
}

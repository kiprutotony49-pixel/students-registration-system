module.exports = {
  apps: [
    {
      name: 'students-registration-system',
      script: './backend/server.js',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    }
  ]
};

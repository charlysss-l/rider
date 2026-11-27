module.exports = {
  test: {
    environment: "node",
    globals: true,
    fileParallelism: false,
  },

  proxy: {
    "/api": "http://localhost:5000",
    "/sockey.io": { target: "http://localhost:5000", ws: true },
  },
};

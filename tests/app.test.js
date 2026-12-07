
const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { createApp } = require("../app");

async function startServer(server) {
    await new Promise(resolve => {
        server.listen(0, "127.0.0.1", resolve);
    });

    return server.address().port;
}

async function closeServer(server) {
    await new Promise((resolve, reject) => {
        server.close(error => {
            if (error) reject(error);
            else resolve();
        });
    });
}

test("Express health endpoint returns healthy", async () => {
    const server = http.createServer(createApp());
    const port = await startServer(server);

    try {
        const response = await fetch(
            `http://127.0.0.1:${port}/health`
        );

        const data = await response.json();

        assert.equal(response.status, 200);
        assert.equal(data.status, "healthy");
    } finally {
        await closeServer(server);
    }
});

test("Express retrieves students from Flask", async () => {
    const flaskServer = http.createServer((req, res) => {
        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify([
            {
                id: 1,
                name: "Test Student",
                course: "Python",
                age: 21
            }
        ]));
    });

    const flaskPort = await startServer(flaskServer);

    const expressApp = createApp({
        flaskApiUrl: `http://127.0.0.1:${flaskPort}`
    });

    const expressServer = http.createServer(expressApp);
    const expressPort = await startServer(expressServer);

    try {
        const response = await fetch(
            `http://127.0.0.1:${expressPort}/api/students`
        );

        const students = await response.json();

        assert.equal(response.status, 200);
        assert.equal(students[0].name, "Test Student");
        assert.equal(students[0].course, "Python");
    } finally {
        await closeServer(expressServer);
        await closeServer(flaskServer);
    }
});

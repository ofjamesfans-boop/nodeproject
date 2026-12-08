const httpJCE = require("http");
const fsJCE = require("fs");
const pathJCE = require("path");

const studentsJCE = [];


async function sendJsonJCE(responseJCE, statusJCE, dataJCE) {
    responseJCE.writeHead(statusJCE, { "Content-Type": "application/json; charset=utf-8" });
    responseJCE.end(JSON.stringify(dataJCE));
}

const serverJCE = httpJCE.createServer(function (requestJCE, responseJCE) {
    const pathnameJCE = requestJCE.url.split("?")[0];

    if (requestJCE.method === "GET" && pathnameJCE === "/api/students") {
        sendJsonJCE(responseJCE, 200, studentsJCE);
        return;
    }

    if (requestJCE.method === "GET" &&
        ["/students", "/students.html", "/studentSubmit", "/studentSubmit.html"].includes(pathnameJCE)) {
        responseJCE.writeHead(200, { "Content-Type": "text/plain; charset*utf-8" });
        responseJCE.end(JSON.stringify(studentsJCE, null, 2));
        return;
    }

    if (requestJCE.method === "POST" && (pathnameJCE === "/students" || pathnameJCE === "/studentSubmit")) {
        let bodyJCE = "";
        requestJCE.setEncoding("utf8");
        requestJCE.on("data", function (chunkJCE) {
            bodyJCE += chunkJCE;
        });
        requestJCE.on("end", function () {
            let dataJCE;
            try {
                dataJCE = JSON.parse(bodyJCE);
            } catch (errorJCE) {
                sendJsonJCE(responseJCE, 400, { error: "Request body must be valid JSON" });
                return;
            }

            if (!dataJCE || typeof dataJCE.name !== "string" || !dataJCE.name.trim() ||
                typeof dataJCE.course !== "string" || !dataJCE.course.trim()) {
                sendJsonJCE(responseJCE, 400, { error: "Name and course are required non-empty strings" });
                return;
            }

            const studentJCE = {
                id: studentsJCE.length + 1,
                name: dataJCE.name.trim(),
                course: dataJCE.course.trim()
            };
            studentsJCE.push(studentJCE);
            sendJsonJCE(responseJCE, 201, studentJCE);
        });
        return;
    }

    if (requestJCE.method !== "GET") {
        responseJCE.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        responseJCE.end("Page not found");
        return;
    }

    let filenameJCE;
    let contentTypeJCE;

    switch (pathnameJCE) {
        case "/":
        case "/index.html":
        case "/home":
        case "/home.html":
            filenameJCE = "index.html";
            contentTypeJCE = "text/html";
            break;
        case "/about":
        case "/aboutUs":
        case "/aboutUs.html":
            filenameJCE = "aboutUs.html";
            contentTypeJCE = "text/html";
            break;
        default:
            responseJCE.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            responseJCE.end("Page not found");
            return;
    }

    fsJCE.readFile(pathJCE.join(__dirname, filenameJCE), function (errorJCE, contentJCE) {
        if (errorJCE) {
            responseJCE.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
            responseJCE.end("Unable to load the page");
            return;
        }

        responseJCE.writeHead(200, { "Content-Type": contentTypeJCE + "; charset=utf-8" });
        responseJCE.end(contentJCE);
    });
});

if (require.main === module) {
    serverJCE.listen(3000, () => {
        console.log("Server running at http://localhost:3000");
    });
}

module.exports = serverJCE;

const http = require("node:http");

const server = http.createServer((req,res) =>{
    console.log(req.method,req.url);

    res.writeHead(200,{
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify({
        message :" Welcome to devkart",
        status : "server is running"
    }));

});

server.listen(5000,"127.0.0.1",()=>{
    console.log("server is running on :http://localhost:5000");
});
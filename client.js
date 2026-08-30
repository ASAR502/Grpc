const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

// Load proto file
const packageDef = protoLoader.loadSync("todo.proto", {});

// Convert proto definition to gRPC object
const grpcObject = grpc.loadPackageDefinition(packageDef);

// Get package
const todoPackage = grpcObject.todoPackage;

// CREATE CLIENT

const client = new todoPackage.Todo(
  "localhost:50051",
  grpc.credentials.createInsecure(),
);

// GET TODO TEXT FROM COMMAND LINE

const text = process.argv[2];
console.log("Todo text:", text);

// CREATE TODO

if (text) {
  client.createTodo(
    {
      text: text,
    },
    (err, response) => {
      if (err) {
        console.error("CreateTodo error:", err);
        return;
      }

      console.log("Received from server:", JSON.stringify(response));
    },
  );
}

// READ TODOS
// Unary RPC

client.readTodos({}, (err, response) => {
  if (err) {
    console.error("ReadTodos error:", err);
    return;
  }

  console.log("All todos:", JSON.stringify(response));

  if (response.items) {
    response.items.forEach((todo) => {
      console.log(`Todo ${todo.id}: ${todo.text}`);
    });
  }
});

// READ TODOS STREAM
// Server Streaming RPC

console.log("\nStarting Todo stream...");

const call = client.readTodosStream({});

// Receive each Todo
call.on("data", (item) => {
  console.log("Received streamed item:", JSON.stringify(item));
});

// Stream finished
call.on("end", () => {
  console.log("Server done!");
});

// Stream error
call.on("error", (err) => {
  console.error("Stream error:", err);
});

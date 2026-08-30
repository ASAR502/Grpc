const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

// ------------------------------------
// Load proto file
// ------------------------------------

const packageDefinition = protoLoader.loadSync("todo.proto", {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const grpcObject = grpc.loadPackageDefinition(packageDefinition);

const todoPackage = grpcObject.todoPackage;

// ------------------------------------
// Create server
// ------------------------------------

const server = new grpc.Server();

// ------------------------------------
// Temporary in-memory database
// ------------------------------------

const todos = [];

// ------------------------------------
// CreateTodo
// Unary RPC
// ------------------------------------

function createTodo(call, callback) {
  console.log("CreateTodo request received");

  console.log("Request:", call.request);

  const todoItem = {
    id: todos.length + 1,
    text: call.request.text,
  };

  todos.push(todoItem);

  console.log("Created:", todoItem);

  // Send ONE response
  callback(null, todoItem);
}

// ------------------------------------
// ReadTodos
// Unary RPC
// ------------------------------------

function readTodos(call, callback) {
  console.log("ReadTodos request received");

  // Send ONE response
  callback(null, {
    items: todos,
  });
}

// ------------------------------------
// ReadTodosStream
// Server Streaming RPC
// ------------------------------------

function readTodosStream(call) {
  console.log("ReadTodosStream request received");

  todos.forEach((todo) => {
    console.log("Sending:", todo);

    // Send one TodoItem
    call.write(todo);
  });

  // No more data
  call.end();
}

// ------------------------------------
// Register service
// ------------------------------------

server.addService(todoPackage.Todo.service, {
  createTodo,
  readTodos,
  readTodosStream,
});

// ------------------------------------
// Start server
// ------------------------------------

const PORT = "0.0.0.0:50051";

server.bindAsync(
  PORT,
  grpc.ServerCredentials.createInsecure(),
  (error, port) => {
    if (error) {
      console.error("Failed to start server:", error);
      return;
    }

    console.log(`gRPC server running on port ${port}`);

    server.start();
  },
);

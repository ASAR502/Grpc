# Node.js gRPC + Protocol Buffers Learning Project

This project is a simple example of how **Node.js services communicate using gRPC and Protocol Buffers**.

---

# 1. What is gRPC?

gRPC is a framework that allows one service to communicate with another service.

For example:

```text
Service A
   |
   | gRPC request
   ↓
Service B
   |
   | gRPC response
   ↓
Service A
```

Instead of using a normal REST API such as:

```text
GET /todos
POST /todos
```

gRPC allows us to define functions such as:

```text
CreateTodo()
ReadTodos()
ReadTodosStream()
```

The contract for these functions is defined inside a `.proto` file.

---

# 2. What is Protocol Buffers?

Protocol Buffers, commonly called **Protobuf**, is a way to define the structure of data and services.

For example:

```protobuf
message TodoItem {
    int32 id = 1;
    string text = 2;
}
```

This says that a `TodoItem` contains:

```text
id   → integer
text → string
```

The numbers:

```text
id = 1
text = 2
```

are field numbers used by Protobuf for serialization.

---

# 3. Why do we need a `.proto` file?

The `.proto` file acts as a **contract** between the client and server.

For example:

```protobuf
syntax = "proto3";

package todoPackage;

service Todo {

    rpc CreateTodo(CreateTodoRequest) returns (TodoItem);

    rpc ReadTodos(Empty) returns (TodoList);

    rpc ReadTodosStream(Empty) returns (stream TodoItem);
}

message Empty {}

message CreateTodoRequest {
    string text = 1;
}

message TodoItem {
    int32 id = 1;
    string text = 2;
}

message TodoList {
    repeated TodoItem items = 1;
}
```

Both client and server use this same contract.

```text
                    todo.proto
                       |
             ┌─────────┴─────────┐
             ↓                   ↓
          Server               Client
             |                   |
             └────── gRPC ───────┘
```

---

# 4. What is the `service`?

This part:

```protobuf
service Todo {
    rpc CreateTodo(CreateTodoRequest) returns (TodoItem);
    rpc ReadTodos(Empty) returns (TodoList);
}
```

defines the operations that the server provides.

Think of it like an API interface.

```text
Todo Service
│
├── CreateTodo()
├── ReadTodos()
└── ReadTodosStream()
```

The client can call these methods.

---

# 5. What is an RPC?

RPC means:

**Remote Procedure Call**

It allows you to call a function that actually runs on another service/server.

For example:

```js
client.createTodo(...)
```

may look like a normal JavaScript function call.

But internally:

```text
Client
   |
   | createTodo()
   |
   ↓
Network
   |
   ↓
gRPC Server
   |
   ↓
createTodo() function
```

The function is actually executed on the server.

---

# 6. What is `message`?

A `message` defines the structure of data.

Example:

```protobuf
message TodoItem {
    int32 id = 1;
    string text = 2;
}
```

Equivalent JavaScript data might look like:

```js
{
    id: 1,
    text: "Learn gRPC"
}
```

Another example:

```protobuf
message CreateTodoRequest {
    string text = 1;
}
```

The client sends:

```js
{
  text: "Learn gRPC";
}
```

---

# 7. What does `repeated` mean?

This:

```protobuf
message TodoList {
    repeated TodoItem items = 1;
}
```

means `items` is an array/list.

Conceptually:

```js
{
  items: [
    {
      id: 1,
      text: "Learn gRPC",
    },
    {
      id: 2,
      text: "Learn Protobuf",
    },
  ];
}
```

---

# 8. What does `stream` mean?

This:

```protobuf
rpc ReadTodosStream(Empty) returns (stream TodoItem);
```

means the server can send multiple `TodoItem` responses.

Without streaming:

```text
Request
   ↓
Response
```

With server streaming:

```text
Request
   ↓
Response 1
Response 2
Response 3
Response 4
   ↓
End
```

In Node.js:

```js
call.write(todo1);
call.write(todo2);
call.write(todo3);

call.end();
```

---

# 9. Node.js gRPC packages

This project uses:

```json
"@grpc/grpc-js": "^1.14.4",
"@grpc/proto-loader": "^0.8.1"
```

Install them with:

```bash
npm install @grpc/grpc-js @grpc/proto-loader
```

---

# 10. Understanding the server code

The server starts with:

```js
const grpc = require("@grpc/grpc-js");
```

This imports the Node.js gRPC implementation.

It provides things such as:

```js
grpc.Server;
grpc.credentials;
grpc.loadPackageDefinition;
```

---

# 11. What is `@grpc/proto-loader`?

Next:

```js
const protoLoader = require("@grpc/proto-loader");
```

`@grpc/proto-loader` reads the `.proto` file.

For example:

```text
todo.proto
     |
     ↓
protoLoader
     |
     ↓
JavaScript representation
```

---

# 12. Loading the `.proto` file

This code:

```js
const packageDef = protoLoader.loadSync("todo.proto", {});
```

loads:

```text
todo.proto
```

and converts it into a JavaScript-friendly definition.

The result is stored in:

```js
packageDef;
```

You can think of it as:

```text
todo.proto
    ↓
loadSync()
    ↓
packageDef
```

At this point, we have loaded the definition, but we haven't yet converted it into usable gRPC objects.

---

# 13. What does `grpc.loadPackageDefinition()` do?

Next:

```js
const grpcObject = grpc.loadPackageDefinition(packageDef);
```

This takes the loaded Protobuf definition:

```text
packageDef
```

and creates gRPC objects from it.

Conceptually:

```text
todo.proto
    ↓
protoLoader.loadSync()
    ↓
packageDef
    ↓
grpc.loadPackageDefinition()
    ↓
grpcObject
```

---

# 14. What is `grpcObject`?

Suppose your `.proto` contains:

```protobuf
package todoPackage;
```

Then:

```js
const grpcObject = grpc.loadPackageDefinition(packageDef);
```

creates an object containing that package.

So:

```js
grpcObject;
```

may conceptually look like:

```js
{
    todoPackage: {
        Todo: ...
    }
}
```

Therefore we write:

```js
const todoPackage = grpcObject.todoPackage;
```

Now:

```js
todoPackage;
```

represents our Protobuf package.

---

# 15. Why do we write `todoPackage.Todo`?

Because our `.proto` contains:

```protobuf
package todoPackage;

service Todo {
    ...
}
```

Therefore:

```js
grpcObject.todoPackage.Todo;
```

represents the `Todo` service defined in the `.proto` file.

On the server we use:

```js
todoPackage.Todo.service;
```

to register the service.

On the client we use:

```js
new todoPackage.Todo(...)
```

to create a client for that service.

---

# 16. Complete transformation

These four lines:

```js
const grpc = require("@grpc/grpc-js");

const protoLoader = require("@grpc/proto-loader");

const packageDef = protoLoader.loadSync("todo.proto", {});

const grpcObject = grpc.loadPackageDefinition(packageDef);

const todoPackage = grpcObject.todoPackage;
```

can be understood as:

```text
                   todo.proto
                       |
                       ↓
             protoLoader.loadSync()
                       |
                       ↓
                  packageDef
                       |
                       ↓
          grpc.loadPackageDefinition()
                       |
                       ↓
                  grpcObject
                       |
                       ↓
             grpcObject.todoPackage
                       |
                       ↓
                 todoPackage
```

---

# 17. Server side

The server creates a gRPC server:

```js
const server = new grpc.Server();
```

Then registers the Todo service:

```js
server.addService(todoPackage.Todo.service, {
  createTodo,
  readTodos,
  readTodosStream,
});
```

This means:

```text
Todo.CreateTodo
       ↓
createTodo()

Todo.ReadTodos
       ↓
readTodos()

Todo.ReadTodosStream
       ↓
readTodosStream()
```

---

# 18. Unary RPC

Our `.proto`:

```protobuf
rpc CreateTodo(CreateTodoRequest) returns (TodoItem);
```

This means:

```text
ONE request
     ↓
ONE response
```

Server:

```js
function createTodo(call, callback) {
  const todo = {
    id: 1,
    text: call.request.text,
  };

  callback(null, todo);
}
```

`call.request` contains the request sent by the client.

```js
call.request.text;
```

gets the text.

`callback()` sends the response.

```js
callback(null, todo);
```

---

# 19. Server streaming RPC

Our `.proto`:

```protobuf
rpc ReadTodosStream(Empty)
    returns (stream TodoItem);
```

The server can send multiple messages:

```js
function readTodosStream(call) {
  todos.forEach((todo) => {
    call.write(todo);
  });

  call.end();
}
```

`call.write()` sends one item.

```js
call.write(todo);
```

`call.end()` tells the client:

```text
There are no more items.
```

---

# 20. Client side

The client creates a connection to the server:

```js
const client = new todoPackage.Todo(
  "localhost:50051",
  grpc.credentials.createInsecure(),
);
```

This means:

```text
Client
   |
   | localhost:50051
   ↓
gRPC Server
```

---

# 21. Calling a unary RPC

The client can call:

```js
client.createTodo(
  {
    text: "Learn gRPC",
  },
  (err, response) => {
    console.log(response);
  },
);
```

Flow:

```text
Client
   |
   | createTodo()
   | { text: "Learn gRPC" }
   ↓
Server
   |
   | createTodo()
   ↓
callback(null, todo)
   |
   ↓
Client
```

---

# 22. Calling a streaming RPC

Client:

```js
const call = client.readTodosStream({});

call.on("data", (item) => {
  console.log(item);
});

call.on("end", () => {
  console.log("Server done!");
});
```

Server:

```js
call.write(todo1);
call.write(todo2);
call.write(todo3);
call.end();
```

Client receives:

```text
data → Todo 1
data → Todo 2
data → Todo 3
end  → Finished
```

---

# 23. Complete communication flow

```text
                         todo.proto
                             |
                 ┌───────────┴───────────┐
                 ↓                       ↓
              Server                  Client
                 |                       |
        protoLoader.loadSync()   protoLoader.loadSync()
                 |                       |
                 ↓                       ↓
            packageDef              packageDef
                 |                       |
                 ↓                       ↓
      loadPackageDefinition()  loadPackageDefinition()
                 |                       |
                 ↓                       ↓
           todoPackage              todoPackage
                 |                       |
                 ↓                       ↓
          Todo.service              Todo client
                 |                       |
                 └──────── gRPC ─────────┘
                           |
                     Network / HTTP2
```

---

# 24. Important mental model

Remember these three things:

### `.proto`

Defines the **contract**.

```text
What data exists?
What functions exist?
What does each function return?
```

### `@grpc/proto-loader`

Reads the `.proto` file.

```text
.proto
  ↓
JavaScript definition
```

### `@grpc/grpc-js`

Uses that definition to create the actual gRPC server/client.

```text
JavaScript definition
        ↓
gRPC Server / Client
```

---

# 25. Simple analogy

Think about a restaurant.

### `.proto`

The menu:

```text
CreateTodo
ReadTodos
ReadTodosStream
```

It defines what is available.

### Client

The customer:

```text
I want CreateTodo("Learn gRPC")
```

### Server

The kitchen:

```text
Creates the Todo
```

### gRPC

The waiter carrying the request and response between customer and kitchen.

---

# 26. Final picture

```text
              PROTOCOL BUFFERS
                    |
                    |
                todo.proto
                    |
          ┌─────────┴─────────┐
          |                   |
          ↓                   ↓
       CLIENT               SERVER
          |                   |
          |                   |
          └────── gRPC ───────┘
                    |
                  HTTP/2
                    |
                Network
```

The important thing is that **the client and server agree on the `.proto` contract**. They don't need to manually agree on JSON structures or manually document every RPC—the `.proto` file defines the data types and available RPC methods.

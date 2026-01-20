const express = require("express");
const fs = require("node:fs");

function readUsers() {
  return JSON.parse(fs.readFileSync("./users.json", "utf8"));
}

function writeUsers(users) {
  fs.writeFileSync("./users.json", JSON.stringify(users, null, 2));
}

const app = express();

app.post("/user", (req, res, next) => {
  let data = "";
  req.on("data", (chunk) => {
    data += chunk;
  })
  req.on("end", () => {
    const {name, age, email} = JSON.parse(data);
    if ( !name || !age || !email ) {
      res.send("Missing Fields");
      return;
    }

    const user = {
      id: Math.floor(Math.random() * 100),
      name: name,
      age: age,
      email: email
    }
    const users = readUsers();

    if ( users.some(u => u.email === email) ) {
      res.send("Email already exists");
      return;
    }

    users.push(user);
    writeUsers(users);
    res.send("User added successfully");
  })
})

app.patch("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id, 10);
  if (isNaN(userId)) {
    return res.status(400).send("Invalid user ID.");
  }

  const users = readUsers();
  const index = users.findIndex((u) => u.id === userId);

  if (index === -1) {
    return res.status(404).send("User ID not found.");
  }

  try {
    users[index] = {...users[index], ...req.body};
    writeUsers(users);
    res.send("User updated successfully.");
  } catch (e) {
    res.send("Invalid JSON body.")
  }
})

app.delete("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id, 10);
  const users = readUsers();
  const newUser = users.filter((u) => u.id !== userId);

  if ( users.length === newUser.length ) {
    res.send("User ID not found.")
  } else {
    writeUsers(newUser);
    res.send("User deleted successfully.")
  }
  return;
})

app.get("/user", (req, res) => {
  const users = readUsers();
  const { name, filter } = req.query;

  if (name) {
    const user = users.find(
      (u) => u.name.toLowerCase() === name.toLowerCase()
    );

    if (!user) {
      return res.send("User not found");
    }

    return res.json(user);
  }

  res.json(users);
});

app.get("/user/filter", (req, res) => {
  const users = readUsers();
  const minAge = parseInt(req.query.minAge, 10);

  if (isNaN(minAge)) {
    return res.send("minAge query parameter is required and must be a number.");
  }

  const filteredUsers = users.filter((u) => u.age >= minAge);

  if ( filteredUsers.length === 0 ) res.send("no user found");

  res.json(filteredUsers);
})

app.get("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id, 10);
  const users = readUsers();

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).send("User not found");
  }

  res.json(user);
});

const port = 3000;
app.listen(port, () => {
  console.log("App is running on port:", port);
})
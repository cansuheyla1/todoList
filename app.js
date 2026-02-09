
require("dotenv").config();

const express = require("express");

const app = express();
app.set("view engine", "ejs");

const connectDB = require("./db");
const startServer = async () => {
  await connectDB();
  app.listen(3000, () => {
    console.log("Server started"); 
    //fixIsDeletedField();
    });
 };

startServer();

// const connectDB = require("./db");
// connectDB();
const PORT = 3000;
app.listen(PORT, () => {console.log("Server running on port ", PORT)});

const Todo = require("./models/todo");

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

async function insertManyTodos() {
    const todos = [
    { title: "Morning routine", content: "Wake up, stretch, drink water", completed: false },
    { title: "Study JavaScript", content: "Review async/await and promises", completed: false },
    { title: "Buy groceries", content: "Milk, eggs, bread, vegetables", completed: false },
    { title: "Workout", content: "30 minutes full body workout", completed: false },
    { title: "Read book", content: "Read 20 pages of a novel", completed: false },

    { title: "Clean room", content: "Organize desk and wardrobe", completed: true },
    { title: "Practice CSS", content: "Flexbox and Grid exercises", completed: false },
    { title: "Watch tutorial", content: "Node.js Express routing", completed: true },
    { title: "Write notes", content: "Summarize today's lessons", completed: false },
    { title: "Drink water", content: "At least 2 liters today", completed: true },

    { title: "Plan week", content: "Prepare weekly study plan", completed: false },
    { title: "Fix bug", content: "Checkbox alignment issue", completed: true },
    { title: "Practice algorithms", content: "Solve 2 easy problems", completed: false },
    { title: "Meditate", content: "10 minutes mindfulness", completed: false },
    { title: "Check emails", content: "Reply to important messages", completed: true },

    { title: "Learn MongoDB", content: "Study insertMany and pagination", completed: false },
    { title: "Refactor code", content: "Move logic to controllers", completed: false },
    { title: "Push to GitHub", content: "Commit pagination changes", completed: true },
    { title: "Review HTML", content: "Semantic tags practice", completed: false },
    { title: "Update README", content: "Add project description", completed: true },

    { title: "Test pagination", content: "Check page limits and skip", completed: false },
    { title: "Design UI", content: "Improve todo item layout", completed: false },
    { title: "Learn EJS", content: "Conditional rendering practice", completed: true },
    { title: "Debug search", content: "Fix undefined search issue", completed: true },
    { title: "Optimize queries", content: "Improve MongoDB search performance", completed: false },

    { title: "Prepare presentation", content: "Explain backend flow", completed: false },
    { title: "Code review", content: "Check for duplicated logic", completed: false },
    { title: "Practice Git", content: "Rebase vs merge", completed: true },
    { title: "Rest", content: "Take a short break", completed: true },
    { title: "Plan next feature", content: "Edit & update todo items", completed: false }
    ];

    await Todo.insertMany(todos);
}
// insertManyTodos();

async function fixIsDeletedField() { //isDeleted'i sonradan ekledim önceki todo'ları updatelemek için
    try {
        await Todo.updateMany(
            {isDeleted: {$exists: false}},
            {$set: {isDeleted: false}}
        )
    }catch (err) {
        console.log(err);
    }
}

app.get("/", async (req,res) => {
    const perPage = 10;
    const page = parseInt(req.query.page || 1);

    const total = await Todo.countDocuments();

    const nextPage = page+1;
    const hasNextPage = (nextPage<=Math.floor(total/perPage)) ? true : false;
    const previousPage = (page > 1) ? page-1 : null;

    const todos = await Todo.find({isDeleted: false})
    .sort({createdAt: -1})
    .skip(perPage*page - perPage)
    .limit(perPage);
    
    res.render("index", {title: "Home", showSearch: true, todos, search: null, hasNextPage, nextPage, previousPage});
});

app.get("/about", (req,res) =>{
    res.render("about", {title: "About", showSearch: false});
});

app.get("/all", async (req,res) => {
    const perPage = 10;
    const page = parseInt(req.query.page || 1);

    const total = await Todo.countDocuments();

    const nextPage = page+1;
    const hasNextPage = (nextPage<=Math.floor(total/perPage)) ? true : false;
    const previousPage = (page > 1) ? page-1 : null;

    const todos = await Todo.find({isDeleted: false}).sort({createdAt: -1}) // Todoslaro buluır ve en son eklenene göre sıralar
    .skip(perPage*page - perPage)
    .limit(perPage);

    res.render("all", {title: "All To Do's", showSearch: true, todos, hasNextPage, nextPage, previousPage});
});

app.get("/create", (req,res) => {
    res.render("create", {title: "Create a To Do", showSearch: false});
});

app.post("/create-todo", (req,res) => {
    const todo = new Todo ({
        title: req.body.title,
        content: req.body.content
    });
    todo.save() //veriyi mongoDB ye kaydeder
    .then(() => {
        res.redirect("/"); // kaydetme bittikten spnra kullanıcıyı homepage e yönlendirir
    })
    .catch(err => {
        console.log(err);
    });
});

app.get("/todo/:id", (req,res) => {
    const id = req.params.id;
    Todo.findById(id)
    .then(todo => {
        todo.completed = !todo.completed;
        return todo.save();
    })
    .then(() => { res.redirect("/"); })
    .catch(err => {console.log(err)});
});

app.get("/delete/:id", (req,res) => {
    const id = req.params.id;
    Todo.findByIdAndUpdate(id, { isDeleted:true })
    .then(() => res.redirect("/"))
    .catch((err) => console.log(err));
});

app.get("/trash", (req,res) => {
    Todo.find({isDeleted: true})
    .then(todos => res.render("trash", {title: "Trash", showSearch: false, todos}))
    .catch(err => console.log(err));
});

app.get("/delete-perm/:id", (req,res) => {
    const id = req.params.id;
    Todo.findByIdAndDelete(id)
    .then(() => res.redirect("/trash"))
    .catch(err => console.log(err)); 
});

app.get("/save/:id", (req,res) => {
    const id = req.params.id;
    Todo.findByIdAndUpdate(id, {isDeleted: false})
    .then(() => res.redirect("/trash"))
    .catch(err => console.log(err));
});

app.post("/search", async (req,res) => {
    const input = req.body.SearchBar;
    
    if (!input || input.trim() === ""){
        return res.redirect("/");
    }

    const results = await Todo.find({
        $or: [
            {title: new RegExp(input, "i")},
            {content: new RegExp(input, "i")}
        ]
    });
    res.render("index", {title: "Search", showSearch: true, todos: results, search: input});
});


app.use((req,res) => {
    res.status(404).render("404", {title: 404, showSearch: false});
});

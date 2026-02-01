
const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true, 
        trim: true,
        maxlength: 100
    },
    content: {
        type: String,
        required: true, 
        trim: true
    },
    completed: {
        type: Boolean,
        default: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {timestamps: true} 
);

module.exports = mongoose.model("Todo", todoSchema);

// const schema = mongoose.Schema(alanlar, seçenkler)
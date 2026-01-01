import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
    },
    displayName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,   
    },
    password: {
        type: String,
        required: true,
    },
    avatar: {
        type: String,
    },
    bio:{
        type: String,
        default: "",

    },
     website:{
        type: String,
        default: "",
    },
    joinedDate:{
        type: Date,
        default: Date.now(),
     },
     
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;
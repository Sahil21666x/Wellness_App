import mongoose from "mongoose";

const sessionSchema =  mongoose.Schema({
    userId : {
        type : mongoose.Schema.ObjectId,
        required : true
    },
    name : {
        type : String,      
    },
    title : {
        type : String,
        required : true
    },
    tags : {
        type : [String],
         required : true
    },
    json_file_url : {
        type : String
    },
    status : {
        type : String,
        enum : ["draft", "published"],
        default : "draft"
    },
    created_at : {
        type : Date,
        default : Date.now
    },
    updated_at : {
        type : Date,
        default : Date.now
    }

})

const Session = new mongoose.model("sessions", sessionSchema)

export default Session
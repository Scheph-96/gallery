const mongoose = require('mongoose');

const albumSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true
    },
    cover: {
        type: String,
        default: ""
    },
    numberOfFiles: {
        type: Number,
        default: 0
    },
    dateCreated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Album', albumSchema, 'album');
const mongoose = require('mongoose');


const metadataSchema = new mongoose.Schema({
    mimetype: {
        type: String,
        required: true
    },
    lastModifiedDate: {
        type: Date,
        required: true
    },
    filepath: {
        type: String,
        required: true
    },
    size: {
        type: String,
        required: true
    }
})

const Metadata = mongoose.model('Metadata', metadataSchema, 'metadata');

// const imageMetadataSchema = new mongoose.Schema({
//     width: {
//         type: Number,
//         required: true
//     },
//     height: {
//         type: Number,
//         required: true
//     },
//     format: {
//         type: String,
//         required: true
//     },
// });

// const ImageMetadata = Metadata.discriminator('ImageMetadata', imageMetadataSchema);

// const videoMetadataSchema = new mongoose.Schema({
//     width: {
//         type: Number,
//         required: true
//     },
//     height: {
//         type: Number,
//         required: true
//     },
//     duration: {
//         type: Number,
//         required: true
//     },
//     codec: {
//         type: String
//     },
//     framerate: {
//         type: Number
//     }
// })

// const VideoMetadata = Metadata.discriminator('VideoMetadata', videoMetadataSchema);

module.exports = {
    Metadata: Metadata,
    // ImageMetadata: ImageMetadata,
    // VideoMetadata: VideoMetadata
}


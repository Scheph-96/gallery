const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use((err, req, res, next) => {
    console.error(err);
    return res.status(500).json({ success: false, message: "Unexpected error. Please try again" });
});

mongoose.connect(process.env.DB_CONNECTION_STRING)
    .then(() => { 
        console.log("DATABASE CONNECTED");        
    })
    .catch(error => console.error("CONNECTION ERROR: ", err));


app.listen(port, () => {
    console.log(`Server running on http://locahost:${port}`);
});
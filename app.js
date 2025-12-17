const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');

const { swaggerSpec, swaggerUi } = require("./swagger.js");

require('dotenv').config();

const albumRoute = require('./routes/album.route');
const fileRoute = require('./routes/file.route');

const app = express();
const port = process.env.PORT || 3000;
const api_url = process.env.API_URL;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/albums', express.static(__dirname + '/public/albums'));

app.use(`${api_url}/album`, albumRoute);
app.use(`${api_url}/file`, fileRoute);

app.use((err, req, res, next) => {
    console.error(err);
    if (Object.keys(err).includes("userFriendly")) {
        return res.status(520).json({ success: false, message: err.message });
    }
    return res.status(520).json({ success: false, message: "Unexpected error. Please try again" });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      tryItOutEnabled: false, // globally disable "Try it out"
    },
  }));

mongoose.connect(process.env.DB_CONNECTION_STRING)
    .then(() => {
        console.log("DATABASE CONNECTED");
    })
    .catch(err => console.error("CONNECTION ERROR: ", err));


app.listen(port, "0.0.0.0", () => {
  console.log(`The server is running on ${process.env.BASE_URL}`);
});
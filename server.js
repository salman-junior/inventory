import express, { json } from "express";
import cors from 'cors';
import dotenv from "dotenv";
import prisma from "./config/prisma.js";

dotenv.config();     

const app = express();
//const port = process.env.PORT || 3000;

app.use(cors());
app.use(json());

app.get('/', async(req, res) => {
    try{
        await prisma.$connect();
        res.send("Connected to database successfsully");
    }catch(err){
        console.log("Error connecting to database:", err);
        res.status(500).send("Error connecting to database");
    }
});

app.listen(3000, () => {
    console.log(`server running on port 3000`);
})

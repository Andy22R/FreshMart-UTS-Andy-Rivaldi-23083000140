import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import { Client } from "minio";
import multer from "multer";
import "dotenv/config";

const prisma = new PrismaClient();
const app = express();
const port = 3005;

app.use(cors());
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));

// MinIO Config
const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT || "localhost",
  port: parseInt(process.env.MINIO_PORT) || 9000,
  useSSL: process.env.MINIO_USE_SSL === "true",
  accessKey: process.env.MINIO_ACCESS_KEY || "minioadmin",
  secretKey: process.env.MINIO_SECRET_KEY || "minioadmin",
});
const bucketName = process.env.MINIO_BUCKET || "uploads";

minioClient.bucketExists(bucketName, function (err, exists) {
  if (err) return console.error(err);
  
  const policy = {
    Version: "2012-10-17",
    Statement: [
      {
        Action: ["s3:GetObject"],
        Effect: "Allow",
        Principal: { AWS: ["*"] },
        Resource: [`arn:aws:s3:::${bucketName}/*`],
      },
    ],
  };

  if (!exists) {
    minioClient.makeBucket(bucketName, "us-east-1", function (err) {
      if (err) return console.error("Error creating bucket.", err);
      console.log(`Bucket "${bucketName}" created successfully.`);
      minioClient.setBucketPolicy(bucketName, JSON.stringify(policy), function (err) {
        if (err) console.error("Error setting bucket policy", err);
      });
    });
  } else {
    console.log(`Bucket "${bucketName}" already exists.`);
    minioClient.setBucketPolicy(bucketName, JSON.stringify(policy), function (err) {
      if (err) console.error("Error setting bucket policy", err);
    });
  }
});

const upload = multer({ storage: multer.memoryStorage() });

// Upload endpoints
app.post("/upload/product-image", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).send("No file uploaded.");
  try {
    const fileName = `product-${Date.now()}-${Math.round(Math.random() * 1E9)}-${req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    await minioClient.putObject(bucketName, fileName, req.file.buffer, req.file.buffer.length, {
      'Content-Type': req.file.mimetype
    });
    
    const endpoint = process.env.MINIO_ENDPOINT || "localhost";
    const port = process.env.MINIO_PORT || 9000;
    const url = `http://${endpoint}:${port}/${bucketName}/${fileName}`;
    
    res.json({ url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to upload product image" });
  }
});

app.post("/upload/employee-photo", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).send("No file uploaded.");
  try {
    const fileName = `employee-photo-${Date.now()}-${Math.round(Math.random() * 1E9)}-${req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    await minioClient.putObject(bucketName, fileName, req.file.buffer, req.file.buffer.length, {
      'Content-Type': req.file.mimetype
    });
    
    const endpoint = process.env.MINIO_ENDPOINT || "localhost";
    const port = process.env.MINIO_PORT || 9000;
    const url = `http://${endpoint}:${port}/${bucketName}/${fileName}`;
    
    res.json({ url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to upload employee photo" });
  }
});

app.post("/upload/employee-document", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).send("No file uploaded.");
  try {
    const fileName = `employee-doc-${Date.now()}-${Math.round(Math.random() * 1E9)}-${req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    await minioClient.putObject(bucketName, fileName, req.file.buffer, req.file.buffer.length, {
      'Content-Type': req.file.mimetype
    });
    
    const endpoint = process.env.MINIO_ENDPOINT || "localhost";
    const port = process.env.MINIO_PORT || 9000;
    const url = `http://${endpoint}:${port}/${bucketName}/${fileName}`;
    
    res.json({ url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to upload employee document" });
  }
});

// Products
app.get("/api/products", async (req, res) => {
  try {
    const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const product = await prisma.product.create({ data: req.body });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create product" });
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update product" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

// Customers
app.get("/api/customers", async (req, res) => {
  try {
    const customers = await prisma.customer.findMany({ orderBy: { joinedAt: "desc" } });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch customers" });
  }
});

app.post("/api/customers", async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.joinedAt) data.joinedAt = new Date(data.joinedAt).toISOString();
    const customer = await prisma.customer.create({ data });
    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create customer" });
  }
});

app.put("/api/customers/:id", async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.joinedAt) data.joinedAt = new Date(data.joinedAt).toISOString();
    const customer = await prisma.customer.update({
      where: { id: req.params.id },
      data,
    });
    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update customer" });
  }
});

app.delete("/api/customers/:id", async (req, res) => {
  try {
    await prisma.customer.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete customer" });
  }
});

// Transactions
app.get("/api/transactions", async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({ orderBy: { date: "desc" } });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

app.post("/api/transactions", async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.date) data.date = new Date(data.date).toISOString();
    const transaction = await prisma.transaction.create({ data });
    res.json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create transaction", details: String(error) });
  }
});

app.put("/api/transactions/:id", async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.date) data.date = new Date(data.date).toISOString();
    const transaction = await prisma.transaction.update({
      where: { id: req.params.id },
      data,
    });
    res.json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update transaction" });
  }
});

app.delete("/api/transactions/:id", async (req, res) => {
  try {
    await prisma.transaction.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete transaction" });
  }
});

// Employees
app.get("/api/employees", async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({ orderBy: { joinedAt: "desc" } });
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch employees" });
  }
});

app.post("/api/employees", async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.joinedAt) data.joinedAt = new Date(data.joinedAt).toISOString();
    const employee = await prisma.employee.create({ data });
    res.json(employee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create employee" });
  }
});

app.put("/api/employees/:id", async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.joinedAt) data.joinedAt = new Date(data.joinedAt).toISOString();
    const employee = await prisma.employee.update({
      where: { id: req.params.id },
      data,
    });
    res.json(employee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update employee" });
  }
});

app.delete("/api/employees/:id", async (req, res) => {
  try {
    await prisma.employee.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete employee" });
  }
});

app.listen(port, () => {
  console.log(`Backend Express running on http://localhost:${port}`);
});

setInterval(() => {}, 100000);

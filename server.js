require('dotenv').config();
require('@shopify/shopify-api/adapters/node');
const express = require('express');
const { shopifyApi, ApiVersion } = require('@shopify/shopify-api');
const { connectDB, syncModels } = require('./config/db');
const Product = require('./models/product');

const app = express();
const port = 3000;

const shopify = shopifyApi({
    apiKey: process.env.SHOPIFY_API_KEY,
    apiSecretKey: process.env.SHOPIFY_API_SECRET,
    apiVersion: ApiVersion.July24,
    hostName: process.env.HOST_NAME
});

app.use(express.json());

app.get('/api/productos', async (req, res) => {
    try {
        // Usar variables de entorno para credenciales
        const session = {
            accessToken: process.env.SHOPIFY_ADMIN_TOKEN,
            shop: process.env.SHOPIFY_API_URL
        };
        const client = new shopify.clients.Rest({ session })
        const data = await client.get({
            path: 'products'
        })
        res.status(200).json(data.body.products);
        console.log(data.body.products)
    } catch (error) {
        console.error('Ha ocurrido un error: ', error);
        res.status(500).json({ error: 'Error en el servidor'});
    }
})

app.post('/api/productos', async (req, res) => {
    try {
        const { title, body_html, price } = req.body;
        // Usar variables de entorno para credenciales
        const session = {
            accessToken: process.env.SHOPIFY_ADMIN_TOKEN,
            shop: process.env.SHOPIFY_API_URL
        };
        const client = new shopify.clients.Rest({ session })
        const newProduct = await client.post({
            path: 'products',
            data: { product: { title, body_html, price } },
            type: 'application/json'
        })
        const itemInfo = newProduct.body.product;
        console.log(itemInfo);
        const storageProduct = await Product.create({
            shopifyId: itemInfo.id,
            title: itemInfo.title,
            body_html: itemInfo.body_html,
            vendor: itemInfo.vendor,
            price: itemInfo?.variants[0]?.price
        })
        res.status(201).json('DbResponse: ', storageProduct)
    } catch (error) {
        console.log('Ha ocurrido un error: ', error)
        res.status(500).json({ error: 'Error en el servidor'});
    }
})
app.listen(port, async () => {
    await connectDB();
    await syncModels();
    console.log('Servidor escuchando el puerto: ', port);

})


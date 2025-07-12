const express = require ('express')
const cors = require ('cors')
const app = express();
const port = process.env.PORT || 5000 ;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config()

// middleware 
app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.r1yzage.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {

    const database = client.db('food-store')
    const foodCollection = database.collection('foods')
     
    // foods api

    app.get('/foods',async(req, res) => {
      const allFoods =await foodCollection.find().toArray()
      console.log(allFoods)
      res.send(allFoods)
    })

    app.get('/foods/:id', async(req, res) => {
      const id = req.params.id
      const query = {_id : new ObjectId(id)}
      const result = await  foodCollection.findOne(query)
      res.send(result)
    })

    // 
    app.get('/my-added-food/:email', async(req, res) => {
      const email = req.params.email
      console.log('received email:, email')
      const filter = {email : email}
      const myFood = await  foodCollection.find(filter).toArray();
      res.send(myFood)
    })



    app.post('/add-food', async(req, res)=> {
      const foodData = req.body
      const result = await foodCollection.insertOne(foodData)
      console.log(foodData)
      res.status(201).send({...result, message:'data pawa gese'})
    })

    app.patch('/purchase/:foodId', async(req, res) => {
       const id = req.params.foodId
       const {email} = req.body
       const filter = {_id : new ObjectId(id)}
       const food =await foodCollection.findOne(filter)
        const alreadyPurchased = food?.purchaseCount.includes(email)
        console.log(alreadyPurchased)
        const updateDoc  = alreadyPurchased?{
           $pull : {
            purchaseCount : email
           }
        } : {
          $addToSet : {
            purchaseCount : email
          }

        }
        await foodCollection.updateOne(filter, updateDoc)

        console.log(!alreadyPurchased)


        res.send({
          message : alreadyPurchased? 'not purchasing' : 'purchase successful', 
          purchased : !alreadyPurchased
        })
    })
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('canvasBite is running')
})

app.listen(port, ()=> {
  console.log(`canvasBite server is running on port, ${port}`)
})
import { MongoClient, ServerApiVersion } from "mongodb";

if (!process.env.MONGO_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGO_URI"');
}

const dbName = process.env.MONGODB_DB || "saas";
const uri = withDefaultDb(process.env.MONGO_URI, dbName);

function withDefaultDb(rawUri: string, databaseName: string) {
  const parsedUri = new URL(rawUri);

  if (!parsedUri.pathname || parsedUri.pathname === "/") {
    parsedUri.pathname = `/${databaseName}`;
  }

  return parsedUri.toString();
}

const options = {
  dbName,
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
};

let client;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;

import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
	throw new Error("MONGODB_URI must be set to use OAuth account storage.");
}

const options = {};
let client: MongoClient;

if (process.env.NODE_ENV === "development") {
	const globalWithMongo = globalThis as typeof globalThis & {
		_mongoClientPromise?: Promise<MongoClient>;
	};
	if (!globalWithMongo._mongoClientPromise) {
		client = new MongoClient(uri, options);
		globalWithMongo._mongoClientPromise = client.connect();
	}
	var clientPromise = globalWithMongo._mongoClientPromise;
} else {
	client = new MongoClient(uri, options);
	var clientPromise = client.connect();
}

export { clientPromise };

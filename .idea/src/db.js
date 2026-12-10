import { MongoClient } from 'mongodb'; // Henter MongoClient, som bruges til at forbinde til MongoDB.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url'; // Henter værktøjer til at sammenligne filstier.
import { seedDatabase } from './seed.js'; // Henter seedDatabase, som opretter eksempeldata fra seed.js.

const DEFAULT_URI = 'mongodb://127.0.0.1:27017';
const DEFAULT_DATABASE_NAME = 'supportdesk'; // Angiver standardadressen til den lokale MongoDB-server og databasenavnet supportdesk.

export async function connectToDatabase({ // Opretter og eksporterer funktionen connectToDatabase.
  uri = process.env.MONGODB_URI || DEFAULT_URI,
  databaseName = DEFAULT_DATABASE_NAME,
} = {}) { // Den bruger MONGODB_URI, hvis den er sat, ellers standardadressen. Databasenavnet kan også ændres via et argument.
  let client; // Opretter variablen client, som også kan bruges ved fejlhåndtering.

  try { // Opretter en MongoDB-klient, venter på forbindelsen og returnerer både klienten og den valgte database.
    client = new MongoClient(uri);
    await client.connect();
    return { client, db: client.db(databaseName) };

  } catch (error) { // Hvis forbindelsen fejler, forsøger koden at lukke klienten. En eventuel fejl under lukningen ignoreres.
    if (client) {
      await client.close().catch(() => {});
    }

    const connectionError = new Error( // Opretter en forståelig fejlbesked, gemmer den oprindelige fejl i cause og sender fejlen videre.
      'Kunne ikke oprette forbindelse til MongoDB. Kontrollér, at MongoDB kører, eller angiv MONGODB_URI.',
    );
    connectionError.cause = error;
    throw connectionError;
  }
}

export async function runDatabaseSetup() { // Funktionen runDatabaseSetup forbinder til databasen og henter client og db fra resultatet.
  const { client, db } = await connectToDatabase();

  try { // Kalder seedDatabase, som opretter medarbejdere og sager, hvis de ikke allerede findes.
    await seedDatabase(db);
    const tickets = await db.collection('tickets').find().toArray(); // Henter alle dokumenter fra samlingen tickets som et array.
    console.log(`MongoDB er klar. ${tickets.length} supportsager findes i databasen.`);
    return tickets; // Udskriver antallet af sager og returnerer dem.
  } finally { // finally lukker forbindelsen, uanset om oprettelsen af data lykkes eller fejler.
    await client.close();
  }
}

const isDirectExecution = process.argv[1] // Undersøger, om db.js blev startet direkte, frem for at blive importeret af en anden fil.
  && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  runDatabaseSetup().catch((error) => {
    console.error(error.message);
    process.exitCode = 1; // Ved direkte kørsel startes opsætningen. Hvis den fejler, vises fejlbeskeden, og programmet afslutter med fejlkode 1.
  });
}

// Kort forklaring: //
// - connectToDatabase: Opretter forbindelse til MongoDB og returnerer klienten og databasen.
// - runDatabaseSetup: Kører seedDatabase for at oprette eksempeldata, hvis de ikke findes.
// - isDirectExecution: Tjekker, om filen blev kørt direkte, og kører opsætningen, hvis det er tilfældet.

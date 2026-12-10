const employees = [
  { _id: 'ida', name: 'Ida' },
  { _id: 'noah', name: 'Noah' },
];

const tickets = [
  { _id: 'sag-1', title: 'Netværksproblem' },
  { _id: 'sag-2', title: 'Kan ikke logge ind' },
  { _id: 'sag-3', title: 'Defekt computer' },
  { _id: 'sag-4', title: 'Gendannet adgang', status: 'closed' },
];

export async function seedDatabase(db) {
  for (const employee of employees) {
    await db.collection('employees').updateOne(
      { _id: employee._id },
      { $setOnInsert: employee },
      { upsert: true },
    );
  }

  for (const ticket of tickets) {
    await db.collection('tickets').updateOne(
      { _id: ticket._id },
      {
        $setOnInsert: {
          ...ticket,
          status: ticket.status ?? 'open',
          assignedTo: null,
          assignedAt: null,
        },
      },
      { upsert: true },
    );
  }
}

// In-memory user store for demonstration purposes.
// In a real application, you would replace this with a database connection.
const users: any[] = [];

export const db = {
  user: {
    findUnique: async ({ where: { email } }: { where: { email: string } }) => {
      const user = users.find(user => user.email === email);
      return user ? { ...user } : null;
    },
    create: async ({ data }: { data: any }) => {
      const newUser = { ...data, id: String(users.length + 1) };
      users.push(newUser);
      return { ...newUser };
    },
  },
};

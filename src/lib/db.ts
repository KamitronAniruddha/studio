// In-memory user store for demonstration purposes.
// In a real application, you would replace this with a database connection.

// Use a global variable to preserve the user array across hot reloads in development.
declare global {
  var users: any[] | undefined;
}

const users = global.users ?? [];
if (process.env.NODE_ENV !== "production") {
  global.users = users;
}

export const db = {
  user: {
    findUnique: async ({ where }: { where: { email?: string; id?: string } }) => {
      let user = null;
      if (where.id) {
        user = users.find(u => u.id === where.id);
      } else if (where.email) {
        user = users.find(u => u.email === where.email);
      }
      return user ? { ...user } : null;
    },
    create: async ({ data }: { data: any }) => {
      const newUser = { ...data, id: String(users.length + 1) };
      users.push(newUser);
      return { ...newUser };
    },
  },
};

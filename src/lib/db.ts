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
    findUnique: async ({ where }: { where: { email?: string; id?: string; loginCode?: string; permanentLoginCode?: string } }) => {
      let user = null;
      if (where.id) {
        user = users.find(u => u.id === where.id);
      } else if (where.email) {
        user = users.find(u => u.email === where.email);
      } else if (where.loginCode) {
        user = users.find(u => u.loginCode === where.loginCode);
      } else if (where.permanentLoginCode) {
        user = users.find(u => u.permanentLoginCode === where.permanentLoginCode);
      }
      return user ? { ...user } : null;
    },
    create: async ({ data }: { data: any }) => {
      const newUser = { ...data, id: String(users.length + 1), permanentLoginCode: null };
      users.push(newUser);
      return { ...newUser };
    },
    update: async ({ where, data }: { where: { id: string }, data: any }) => {
      const userIndex = users.findIndex(u => u.id === where.id);
      if (userIndex === -1) {
        throw new Error('User not found');
      }
      users[userIndex] = { ...users[userIndex], ...data };
      return { ...users[userIndex] };
    }
  },
};

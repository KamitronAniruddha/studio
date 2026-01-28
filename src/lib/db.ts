// A simple in-memory database that persists across hot reloads in development

type User = {
    id: string;
    name: string;
    email: string;
    password: string;
    loginCode?: string | null;
    loginCodeExpires?: Date | null;
    permanentLoginCode?: string | null;
}

// In-memory store.
// We use a global variable to persist the data across hot reloads in development.
declare global {
  // eslint-disable-next-line no-var
  var __users: User[] | undefined;
}

const getInMemoryUsers = () => {
    if (process.env.NODE_ENV === 'production') {
        return [];
    }
    if (!global.__users) {
        global.__users = [];
    }
    return global.__users;
}

const users = getInMemoryUsers();

const findUser = (predicate: (user: User) => boolean) => {
    return users.find(predicate);
};

const createUser = (data: Omit<User, 'id'>) => {
    const newUser: User = {
        id: (Math.random() + 1).toString(36).substring(2),
        ...data,
    };
    users.push(newUser);
    return newUser;
};

const updateUser = (userId: string, data: Partial<Omit<User, 'id'>>) => {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        return null;
    }
    users[userIndex] = { ...users[userIndex], ...data };
    return users[userIndex];
};

// This mock db object mimics the Prisma client API for easier migration.
export const db = {
    user: {
        findUnique: async ({ where }: { where: { id?: string; email?: string; loginCode?: string; permanentLoginCode?: string } }) => {
            if (where.id) return findUser(u => u.id === where.id) || null;
            if (where.email) return findUser(u => u.email === where.email) || null;
            if (where.loginCode) return findUser(u => u.loginCode === where.loginCode) || null;
            if (where.permanentLoginCode) return findUser(u => u.permanentLoginCode === where.permanentLoginCode) || null;
            return null;
        },
        create: async ({ data }: { data: Omit<User, 'id'> }) => {
            return createUser(data);
        },
        update: async ({ where, data }: { where: { id: string }, data: Partial<Omit<User, 'id'>> }) => {
            return updateUser(where.id, data);
        }
    }
};

import { User, HelpRequest, RequestStatus, RequestCategory } from '../types';

const USERS_KEY = 'miricare_users';
const REQUESTS_KEY = 'miricare_requests';
const CURRENT_USER_KEY = 'miricare_current_user_id';

// Initialize with some dummy data if empty
const initData = () => {
  if (!localStorage.getItem(REQUESTS_KEY)) {
    const dummyRequests: HelpRequest[] = [
      {
        id: 'req_1',
        requesterId: 'user_xxx',
        requesterName: 'Siti Aminah',
        category: RequestCategory.FOOD,
        itemNeeded: 'Rice and Oil',
        description: 'We are a family of 5, currently out of rice for the week.',
        status: RequestStatus.OPEN,
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'req_2',
        requesterId: 'user_yyy',
        requesterName: 'John Doe',
        category: RequestCategory.EDUCATION,
        itemNeeded: 'Form 5 Biology Textbook',
        description: 'My son needs this book for his SPM preparation.',
        status: RequestStatus.OPEN,
        createdAt: new Date(Date.now() - 172800000).toISOString()
      },
      {
        id: 'req_3',
        requesterId: 'user_zzz',
        requesterName: 'Wong Wei',
        category: RequestCategory.ELECTRONICS,
        itemNeeded: 'Old Laptop for Studies',
        description: 'Need a basic laptop for online classes. Any condition is fine as long as it turns on.',
        status: RequestStatus.OPEN,
        createdAt: new Date(Date.now() - 200000000).toISOString()
      }
    ];
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(dummyRequests));
  }
};

initData();

export const authService = {
  login: (name: string, phone: string): User | null => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find((u: User) => u.name === name && u.phone === phone);
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, user.id);
      return user;
    }
    return null;
  },

  // New method for Google/Email login simulation
  findByEmail: (email: string): User | null => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find((u: User) => u.email === email);
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, user.id);
      return user;
    }
    return null;
  },

  register: (user: Omit<User, 'id' | 'points' | 'joinedDate'>): User => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const newUser: User = {
      ...user,
      id: `user_${Date.now()}`,
      points: 0,
      joinedDate: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, newUser.id);
    return newUser;
  },

  getCurrentUser: (): User | null => {
    const id = localStorage.getItem(CURRENT_USER_KEY);
    if (!id) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find((u: User) => u.id === id) || null;
  },

  getTopUsers: (): User[] => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.sort((a: User, b: User) => b.points - a.points).slice(0, 5);
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const dataService = {
  getRequests: (): HelpRequest[] => {
    return JSON.parse(localStorage.getItem(REQUESTS_KEY) || '[]');
  },

  getRequestById: (id: string): HelpRequest | undefined => {
    const requests = JSON.parse(localStorage.getItem(REQUESTS_KEY) || '[]');
    return requests.find((r: HelpRequest) => r.id === id);
  },

  getUserById: (userId: string): User | undefined => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find((u: User) => u.id === userId);
  },

  createRequest: (request: Omit<HelpRequest, 'id' | 'status' | 'createdAt'>): HelpRequest => {
    const requests = JSON.parse(localStorage.getItem(REQUESTS_KEY) || '[]');
    const newRequest: HelpRequest = {
      ...request,
      id: `req_${Date.now()}`,
      status: RequestStatus.OPEN,
      createdAt: new Date().toISOString()
    };
    requests.unshift(newRequest); // Add to top
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
    return newRequest;
  },

  fulfillRequest: (requestId: string, donorId: string): boolean => {
    const requests = JSON.parse(localStorage.getItem(REQUESTS_KEY) || '[]');
    const requestIndex = requests.findIndex((r: HelpRequest) => r.id === requestId);
    
    if (requestIndex === -1) return false;

    // Update Request
    requests[requestIndex].status = RequestStatus.FULFILLED;
    requests[requestIndex].fulfilledBy = donorId;
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));

    // Add Points to Donor
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const donorIndex = users.findIndex((u: User) => u.id === donorId);
    if (donorIndex !== -1) {
      users[donorIndex].points += 50; // Award 50 points
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    return true;
  }
};
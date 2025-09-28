import { User, Customer, Lead } from '../contexts/AppContext';

// Mock data
const mockUsers: User[] = [
  { id: '1', email: 'admin@crm.com', name: 'Admin User', role: 'admin' },
  { id: '2', email: 'user@crm.com', name: 'Regular User', role: 'user' },
];

const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1-555-0123',
    company: 'Acme Corp',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@techstart.com',
    phone: '+1-555-0456',
    company: 'TechStart Inc',
    createdAt: '2024-01-20T14:30:00Z',
  },
  {
    id: '3',
    name: 'Bob Johnson',
    email: 'bob@globaltech.com',
    phone: '+1-555-0789',
    company: 'Global Tech Solutions',
    createdAt: '2024-02-01T09:15:00Z',
  },
];

const mockLeads: Lead[] = [
  {
    id: '1',
    customerId: '1',
    title: 'Enterprise Software License',
    description: 'Looking for enterprise-grade software solution',
    status: 'New',
    value: 50000,
    createdAt: '2024-01-16T10:00:00Z',
  },
  {
    id: '2',
    customerId: '1',
    title: 'Support Package',
    description: 'Annual support and maintenance package',
    status: 'Contacted',
    value: 15000,
    createdAt: '2024-01-18T11:00:00Z',
  },
  {
    id: '3',
    customerId: '2',
    title: 'Cloud Migration',
    description: 'Migration to cloud infrastructure',
    status: 'Converted',
    value: 75000,
    createdAt: '2024-01-22T16:00:00Z',
  },
  {
    id: '4',
    customerId: '3',
    title: 'Consulting Services',
    description: 'IT consulting and strategy development',
    status: 'Lost',
    value: 25000,
    createdAt: '2024-02-02T13:30:00Z',
  },
];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Authentication API
export const authAPI = {
  async login(email: string, password: string): Promise<User> {
    await delay(1000);
    
    const user = mockUsers.find(u => u.email === email);
    if (!user || password !== 'password123') {
      throw new Error('Invalid credentials');
    }
    
    return user;
  },

  async register(email: string, password: string, name: string): Promise<User> {
    await delay(1000);
    
    // Check if user already exists
    if (mockUsers.find(u => u.email === email)) {
      throw new Error('User already exists');
    }
    
    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      role: 'user',
    };
    
    mockUsers.push(newUser);
    return newUser;
  },
};

// Customers API
export const customersAPI = {
  async getCustomers(search?: string): Promise<Customer[]> {
    await delay(500);
    
    let customers = [...mockCustomers];
    
    if (search) {
      customers = customers.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()) ||
        c.company.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    return customers;
  },

  async getCustomer(id: string): Promise<Customer> {
    await delay(300);
    
    const customer = mockCustomers.find(c => c.id === id);
    if (!customer) {
      throw new Error('Customer not found');
    }
    
    return customer;
  },

  async createCustomer(customer: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer> {
    await delay(800);
    
    const newCustomer: Customer = {
      ...customer,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    mockCustomers.push(newCustomer);
    return newCustomer;
  },

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer> {
    await delay(600);
    
    const index = mockCustomers.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Customer not found');
    }
    
    mockCustomers[index] = { ...mockCustomers[index], ...updates };
    return mockCustomers[index];
  },

  async deleteCustomer(id: string): Promise<void> {
    await delay(400);
    
    const index = mockCustomers.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Customer not found');
    }
    
    mockCustomers.splice(index, 1);
    // Also remove associated leads
    const leadIndices = mockLeads.map((lead, i) => lead.customerId === id ? i : -1).filter(i => i !== -1);
    leadIndices.reverse().forEach(i => mockLeads.splice(i, 1));
  },
};

// Leads API
export const leadsAPI = {
  async getLeads(customerId?: string): Promise<Lead[]> {
    await delay(400);
    
    let leads = [...mockLeads];
    
    if (customerId) {
      leads = leads.filter(l => l.customerId === customerId);
    }
    
    return leads;
  },

  async createLead(lead: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead> {
    await delay(600);
    
    const newLead: Lead = {
      ...lead,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    mockLeads.push(newLead);
    return newLead;
  },

  async updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
    await delay(500);
    
    const index = mockLeads.findIndex(l => l.id === id);
    if (index === -1) {
      throw new Error('Lead not found');
    }
    
    mockLeads[index] = { ...mockLeads[index], ...updates };
    return mockLeads[index];
  },

  async deleteLead(id: string): Promise<void> {
    await delay(300);
    
    const index = mockLeads.findIndex(l => l.id === id);
    if (index === -1) {
      throw new Error('Lead not found');
    }
    
    mockLeads.splice(index, 1);
  },
};
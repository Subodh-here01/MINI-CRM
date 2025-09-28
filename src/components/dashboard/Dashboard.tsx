import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useApp } from '../../contexts/AppContext';
import { customersAPI, leadsAPI } from '../../services/mockApi';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import {
  Users,
  TrendingUp,
  DollarSign,
  Target,
  Calendar,
  Building,
} from 'lucide-react';

export function Dashboard() {
  const { state, dispatch } = useApp();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [customers, leads] = await Promise.all([
        customersAPI.getCustomers(),
        leadsAPI.getLeads(),
      ]);
      dispatch({ type: 'SET_CUSTOMERS', payload: customers });
      dispatch({ type: 'SET_LEADS', payload: leads });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate statistics
  const stats = {
    totalCustomers: state.customers.length,
    totalLeads: state.leads.length,
    totalValue: state.leads.reduce((sum, lead) => sum + lead.value, 0),
    convertedLeads: state.leads.filter(lead => lead.status === 'Converted').length,
    conversionRate: state.leads.length > 0 
      ? (state.leads.filter(lead => lead.status === 'Converted').length / state.leads.length) * 100 
      : 0,
  };

  // Lead status distribution for pie chart
  const leadStatusData = [
    {
      name: 'New',
      value: state.leads.filter(lead => lead.status === 'New').length,
      color: '#3b82f6',
    },
    {
      name: 'Contacted',
      value: state.leads.filter(lead => lead.status === 'Contacted').length,
      color: '#f59e0b',
    },
    {
      name: 'Converted',
      value: state.leads.filter(lead => lead.status === 'Converted').length,
      color: '#10b981',
    },
    {
      name: 'Lost',
      value: state.leads.filter(lead => lead.status === 'Lost').length,
      color: '#ef4444',
    },
  ].filter(item => item.value > 0);

  // Lead value by status for bar chart
  const leadValueData = [
    {
      status: 'New',
      value: state.leads
        .filter(lead => lead.status === 'New')
        .reduce((sum, lead) => sum + lead.value, 0),
    },
    {
      status: 'Contacted',
      value: state.leads
        .filter(lead => lead.status === 'Contacted')
        .reduce((sum, lead) => sum + lead.value, 0),
    },
    {
      status: 'Converted',
      value: state.leads
        .filter(lead => lead.status === 'Converted')
        .reduce((sum, lead) => sum + lead.value, 0),
    },
    {
      status: 'Lost',
      value: state.leads
        .filter(lead => lead.status === 'Lost')
        .reduce((sum, lead) => sum + lead.value, 0),
    },
  ];

  // Monthly trend data (mock data for demonstration)
  const monthlyTrendData = [
    { month: 'Jan', leads: 8, value: 45000 },
    { month: 'Feb', leads: 12, value: 67000 },
    { month: 'Mar', leads: 15, value: 89000 },
    { month: 'Apr', leads: 18, value: 125000 },
    { month: 'May', leads: 22, value: 156000 },
    { month: 'Jun', leads: 25, value: 178000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1>Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {state.user?.name}!
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Customers</p>
                <p className="text-2xl font-semibold">{stats.totalCustomers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Leads</p>
                <p className="text-2xl font-semibold">{stats.totalLeads}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-semibold">{formatCurrency(stats.totalValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Target className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Conversion Rate</p>
                <p className="text-2xl font-semibold">{stats.conversionRate.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Lead Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Lead Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {leadStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={leadStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {leadStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No lead data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lead Value by Status */}
        <Card>
          <CardHeader>
            <CardTitle>Lead Value by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={leadValueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip
                formatter={(value, name) => [
                  name === 'value' ? formatCurrency(Number(value)) : value,
                  name === 'value' ? 'Lead Value' : 'Lead Count'
                ]}
              />
              <Bar yAxisId="left" dataKey="leads" fill="#10b981" name="leads" />
              <Line yAxisId="right" type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} name="value" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {state.customers.slice(0, 5).map((customer) => (
                <div key={customer.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Building className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{customer.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{customer.company}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {state.leads.slice(0, 5).map((lead) => (
                <div key={lead.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{lead.title}</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(lead.value)}</p>
                  </div>
                  <div className="text-right">
                    <div className={`inline-block px-2 py-1 rounded-full text-xs ${
                      lead.status === 'New' ? 'bg-blue-100 text-blue-800' :
                      lead.status === 'Contacted' ? 'bg-yellow-100 text-yellow-800' :
                      lead.status === 'Converted' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {lead.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
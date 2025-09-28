import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useApp } from '../../contexts/AppContext';
import { leadsAPI } from '../../services/mockApi';
import { ArrowLeft, Save } from 'lucide-react';

interface LeadFormProps {
  customerId: string;
  leadId?: string | null;
  onBack: () => void;
  onSave: () => void;
}

const leadStatuses = ['New', 'Contacted', 'Converted', 'Lost'] as const;

export function LeadForm({ customerId, leadId, onBack, onSave }: LeadFormProps) {
  const { state, dispatch } = useApp();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'New' as typeof leadStatuses[number],
    value: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!leadId;
  const customer = state.customers.find(c => c.id === customerId);

  useEffect(() => {
    if (isEditing && leadId) {
      const lead = state.leads.find(l => l.id === leadId);
      if (lead) {
        setFormData({
          title: lead.title,
          description: lead.description,
          status: lead.status,
          value: lead.value.toString(),
        });
      }
    }
  }, [leadId, state.leads, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const value = parseFloat(formData.value);
    if (isNaN(value) || value < 0) {
      setError('Please enter a valid positive number for the lead value');
      setIsLoading(false);
      return;
    }

    try {
      const leadData = {
        customerId,
        title: formData.title,
        description: formData.description,
        status: formData.status,
        value,
      };

      if (isEditing && leadId) {
        const updatedLead = await leadsAPI.updateLead(leadId, leadData);
        dispatch({ type: 'UPDATE_LEAD', payload: updatedLead });
      } else {
        const newLead = await leadsAPI.createLead(leadData);
        dispatch({ type: 'ADD_LEAD', payload: newLead });
      }
      onSave();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save lead');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1>{isEditing ? 'Edit Lead' : 'Add New Lead'}</h1>
          {customer && (
            <p className="text-muted-foreground text-sm">
              for {customer.name} at {customer.company}
            </p>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lead Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Lead Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Enter lead title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Describe the lead opportunity..."
                rows={4}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => handleChange('status', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {leadStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="value">Lead Value (USD) *</Label>
                <Input
                  id="value"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.value}
                  onChange={(e) => handleChange('value', e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={isLoading} className="flex-1 sm:flex-none">
                <Save className="w-4 h-4 mr-2" />
                {isLoading ? 'Saving...' : 'Save Lead'}
              </Button>
              <Button type="button" variant="outline" onClick={onBack}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
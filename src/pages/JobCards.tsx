import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { JobCard, Technician, JobStatus } from '@/types/database';
import { ArrowLeft, Plus, Car, User, AlertCircle, UserCheck } from 'lucide-react';

export default function JobCards() {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [jobCards, setJobCards] = useState<JobCard[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || role !== 'advisor')) {
      navigate('/dashboard');
      return;
    }

    if (user && role === 'advisor') {
      fetchJobCards();
      fetchTechnicians();
    }
  }, [user, role, authLoading, navigate]);

  const fetchJobCards = async () => {
    try {
      const { data, error } = await supabase
        .from('job_cards')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setJobCards((data as JobCard[]) || []);
    } catch (error) {
      console.error('Error fetching job cards:', error);
      toast.error('Failed to load job cards');
    } finally {
      setLoading(false);
    }
  };

  const fetchTechnicians = async () => {
    try {
      const { data, error } = await supabase.rpc('get_technicians');
      if (error) throw error;
      setTechnicians((data as Technician[]) || []);
    } catch (error) {
      console.error('Error fetching technicians:', error);
    }
  };

  const assignTechnician = async (jobCardId: string, technicianId: string) => {
    try {
      const { error } = await supabase
        .from('job_cards')
        .update({ assigned_to: technicianId })
        .eq('id', jobCardId);

      if (error) throw error;
      toast.success('Technician assigned successfully');
      fetchJobCards();
    } catch (error) {
      console.error('Error assigning technician:', error);
      toast.error('Failed to assign technician');
    }
  };

  const statusConfig: Record<JobStatus, { label: string; className: string }> = {
    pending: { label: 'Pending', className: 'bg-warning/20 text-warning-foreground border-warning/30' },
    in_progress: { label: 'In Progress', className: 'bg-info/20 text-info border-info/30' },
    completed: { label: 'Completed', className: 'bg-success/20 text-success border-success/30' },
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold">Job Cards</h1>
          </div>
          <Button onClick={() => navigate('/job-cards/create')} className="gap-2">
            <Plus className="w-4 h-4" />
            New Job Card
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {jobCards.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Job Cards Yet</h3>
              <p className="text-muted-foreground mb-4">Create your first job card to get started</p>
              <Button onClick={() => navigate('/job-cards/create')}>
                <Plus className="w-4 h-4 mr-2" />
                Create Job Card
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobCards.map((job, index) => (
              <Card 
                key={job.id} 
                className="hover:shadow-lg transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Car className="w-5 h-5 text-primary" />
                      {job.vehicle_number}
                    </CardTitle>
                    <Badge variant="outline" className={statusConfig[job.status].className}>
                      {statusConfig[job.status].label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Customer:</span>
                      <span className="font-medium">{job.customer_name}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Issue: </span>
                      <span>{job.issue}</span>
                    </div>
                    {job.completion_note && (
                      <div className="text-sm p-2 bg-success/10 rounded-lg">
                        <span className="text-muted-foreground">Note: </span>
                        <span>{job.completion_note}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-border">
                    <label className="text-sm text-muted-foreground mb-2 block">
                      <UserCheck className="w-4 h-4 inline mr-1" />
                      Assign Technician
                    </label>
                    <Select
                      value={job.assigned_to || ''}
                      onValueChange={(value) => assignTechnician(job.id, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select technician" />
                      </SelectTrigger>
                      <SelectContent>
                        {technicians.map((tech) => (
                          <SelectItem key={tech.user_id} value={tech.user_id}>
                            {tech.username}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Created: {new Date(job.created_at).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { JobCard, JobStatus } from '@/types/database';
import { ArrowLeft, Car, User, AlertCircle, CheckCircle, Clock, Play } from 'lucide-react';

export default function MyJobs() {
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [jobCards, setJobCards] = useState<JobCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!authLoading && (!user || role !== 'technician')) {
      navigate('/dashboard');
      return;
    }

    if (user && role === 'technician') {
      fetchMyJobs();
    }
  }, [user, role, authLoading, navigate]);

  const fetchMyJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('job_cards')
        .select('*')
        .eq('assigned_to', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const jobs = (data as JobCard[]) || [];
      setJobCards(jobs);
      
      // Initialize notes from existing completion notes
      const initialNotes: Record<string, string> = {};
      jobs.forEach(job => {
        if (job.completion_note) {
          initialNotes[job.id] = job.completion_note;
        }
      });
      setNotes(initialNotes);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to load your jobs');
    } finally {
      setLoading(false);
    }
  };

  const updateJobStatus = async (jobId: string, status: JobStatus) => {
    setUpdatingId(jobId);
    try {
      const updateData: { status: JobStatus; completion_note?: string } = { status };
      
      if (status === 'completed' && notes[jobId]) {
        updateData.completion_note = notes[jobId];
      }

      const { error } = await supabase
        .from('job_cards')
        .update(updateData)
        .eq('id', jobId);

      if (error) throw error;
      toast.success(`Job status updated to ${status.replace('_', ' ')}`);
      fetchMyJobs();
    } catch (error) {
      console.error('Error updating job:', error);
      toast.error('Failed to update job status');
    } finally {
      setUpdatingId(null);
    }
  };

  const saveNote = async (jobId: string) => {
    setUpdatingId(jobId);
    try {
      const { error } = await supabase
        .from('job_cards')
        .update({ completion_note: notes[jobId] })
        .eq('id', jobId);

      if (error) throw error;
      toast.success('Note saved successfully');
    } catch (error) {
      console.error('Error saving note:', error);
      toast.error('Failed to save note');
    } finally {
      setUpdatingId(null);
    }
  };

  const statusConfig: Record<JobStatus, { label: string; className: string; icon: React.ReactNode }> = {
    pending: { 
      label: 'Pending', 
      className: 'bg-warning/20 text-warning-foreground border-warning/30',
      icon: <Clock className="w-4 h-4" />
    },
    in_progress: { 
      label: 'In Progress', 
      className: 'bg-info/20 text-info border-info/30',
      icon: <Play className="w-4 h-4" />
    },
    completed: { 
      label: 'Completed', 
      className: 'bg-success/20 text-success border-success/30',
      icon: <CheckCircle className="w-4 h-4" />
    },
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
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">My Assigned Jobs</h1>
          <Badge variant="secondary" className="ml-auto">
            {jobCards.length} {jobCards.length === 1 ? 'job' : 'jobs'}
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {jobCards.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Jobs Assigned</h3>
              <p className="text-muted-foreground">
                You don't have any jobs assigned yet. Check back later!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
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
                      {statusConfig[job.status].icon}
                      <span className="ml-1">{statusConfig[job.status].label}</span>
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
                    <div className="text-sm p-3 bg-muted rounded-lg">
                      <span className="text-muted-foreground font-medium">Issue: </span>
                      <span>{job.issue}</span>
                    </div>
                  </div>

                  {/* Status Update */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Update Status</label>
                    <Select
                      value={job.status}
                      onValueChange={(value: JobStatus) => updateJobStatus(job.id, value)}
                      disabled={updatingId === job.id}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Completion Note */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Completion Note</label>
                    <Textarea
                      placeholder="Add notes about the work done..."
                      value={notes[job.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [job.id]: e.target.value })}
                      rows={3}
                    />
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => saveNote(job.id)}
                      disabled={updatingId === job.id || !notes[job.id]}
                    >
                      Save Note
                    </Button>
                  </div>

                  <div className="text-xs text-muted-foreground pt-2 border-t border-border">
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

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Wrench, 
  LogOut, 
  ClipboardList, 
  Plus, 
  Settings,
  User,
  Briefcase
} from 'lucide-react';
import { AppRole } from '@/types/database';

export default function Dashboard() {
  const { user, profile, role, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user || !profile || !role) {
    return null;
  }

  const roleLabels: Record<AppRole, string> = {
    advisor: 'Service Advisor',
    technician: 'Technician',
    cashier: 'Cashier',
    manager: 'Manager',
  };

  const roleColors: Record<AppRole, string> = {
    advisor: 'bg-info text-info-foreground',
    technician: 'bg-success text-success-foreground',
    cashier: 'bg-warning text-warning-foreground',
    manager: 'bg-primary text-primary-foreground',
  };

  const renderAdvisorActions = () => (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="hover:shadow-lg transition-shadow cursor-pointer group" onClick={() => navigate('/job-cards/create')}>
        <CardHeader className="pb-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Plus className="w-6 h-6 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          <CardTitle className="text-lg mb-1">Create Job Card</CardTitle>
          <CardDescription>Create a new service job card for a customer</CardDescription>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-shadow cursor-pointer group" onClick={() => navigate('/job-cards')}>
        <CardHeader className="pb-3">
          <div className="w-12 h-12 rounded-xl bg-info/10 flex items-center justify-center group-hover:bg-info/20 transition-colors">
            <ClipboardList className="w-6 h-6 text-info" />
          </div>
        </CardHeader>
        <CardContent>
          <CardTitle className="text-lg mb-1">View Job Cards</CardTitle>
          <CardDescription>View and manage all job cards</CardDescription>
        </CardContent>
      </Card>
    </div>
  );

  const renderTechnicianActions = () => (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="hover:shadow-lg transition-shadow cursor-pointer group" onClick={() => navigate('/my-jobs')}>
        <CardHeader className="pb-3">
          <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center group-hover:bg-success/20 transition-colors">
            <Briefcase className="w-6 h-6 text-success" />
          </div>
        </CardHeader>
        <CardContent>
          <CardTitle className="text-lg mb-1">My Assigned Jobs</CardTitle>
          <CardDescription>View and update your assigned job cards</CardDescription>
        </CardContent>
      </Card>
    </div>
  );

  const renderOtherRoleMessage = () => (
    <Card className="border-dashed">
      <CardContent className="py-8 text-center">
        <Settings className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">Role Under Development</h3>
        <p className="text-muted-foreground">
          The {roleLabels[role]} role functionality is coming soon!
        </p>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Wrench className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">AutoServe Pro</span>
          </div>
          <Button variant="ghost" onClick={handleSignOut} className="gap-2">
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
          {/* Welcome Card */}
          <Card className="bg-gradient-to-r from-card to-surface border-border/50">
            <CardContent className="py-8">
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
                  <User className="w-10 h-10 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold mb-2">
                    Welcome, {profile.username}!
                  </h1>
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge className={roleColors[role]}>
                      {roleLabels[role]}
                    </Badge>
                    <span className="text-muted-foreground text-sm">
                      {user.email}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions Section */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            {role === 'advisor' && renderAdvisorActions()}
            {role === 'technician' && renderTechnicianActions()}
            {(role === 'cashier' || role === 'manager') && renderOtherRoleMessage()}
          </div>
        </div>
      </main>
    </div>
  );
}

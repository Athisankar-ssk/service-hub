import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Wrench, ArrowRight, Shield, Users, ClipboardList } from 'lucide-react';

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
        <div className="container mx-auto px-4 py-20 relative">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-primary shadow-glow mb-6">
              <Wrench className="w-10 h-10 text-primary-foreground" />
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              <span className="text-gradient">AutoServe Pro</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Streamline your automotive service center with our powerful job card management system. 
              Track, assign, and complete service jobs efficiently.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                variant="hero" 
                size="xl" 
                onClick={() => navigate('/auth')}
                className="gap-2"
              >
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button 
                variant="outline" 
                size="xl" 
                onClick={() => navigate('/auth')}
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-20 bg-surface">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Everything you need to manage your service center
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-card p-8 rounded-2xl shadow-sm hover:shadow-lg transition-shadow animate-slide-up" style={{ animationDelay: '0ms' }}>
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <ClipboardList className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Job Card Management</h3>
              <p className="text-muted-foreground">
                Create, track, and manage service job cards with ease. Keep all vehicle service information organized.
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-sm hover:shadow-lg transition-shadow animate-slide-up" style={{ animationDelay: '100ms' }}>
              <div className="w-14 h-14 rounded-xl bg-success/10 flex items-center justify-center mb-4">
                <Users className="w-7 h-7 text-success" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Team Collaboration</h3>
              <p className="text-muted-foreground">
                Advisors assign jobs to technicians who can update progress in real-time. Everyone stays in sync.
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-sm hover:shadow-lg transition-shadow animate-slide-up" style={{ animationDelay: '200ms' }}>
              <div className="w-14 h-14 rounded-xl bg-info/10 flex items-center justify-center mb-4">
                <Shield className="w-7 h-7 text-info" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Role-Based Access</h3>
              <p className="text-muted-foreground">
                Secure access control ensures team members only see what they need. Advisors, technicians, and more.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} AutoServe Pro. Built for automotive service excellence.</p>
        </div>
      </footer>
    </div>
  );
}

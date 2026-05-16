import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MessageSquare, Users, Shield, Zap, ArrowRight, Star } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-secondary/10 blur-[100px] rounded-full"></div>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pt-24 pb-32 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-primary mb-8">
            <Zap size={16} /> <span>Trusted by 5,000+ students nationwide</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-8 leading-[1.1]">
            Empower Your <span className="gradient-text">Academic Journey.</span>
          </h1>
          <p className="text-xl md:text-2xl text-text-muted mb-12 leading-relaxed">
            Connect with senior mentors who've been in your shoes. Ask questions anonymously, master your domain, and build a lasting legacy for your campus.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link to="/login" className="btn btn-primary px-10 py-5 text-xl shadow-2xl">
              Get Started Now <ArrowRight size={22} />
            </Link>
            <Link to="/knowledge" className="btn btn-secondary px-10 py-5 text-xl">
              Browse FAQs
            </Link>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32">
          <FeatureCard 
            icon={<MessageSquare size={32} />} 
            title="Anonymous Doubts" 
            desc="Speak your mind without hesitation. Ask sensitive career or academic questions anonymously." 
            delay={0.2}
          />
          <FeatureCard 
            icon={<Users size={32} />} 
            title="Smart Matching" 
            desc="Our algorithm connects you with mentors from your department who excel in your specific domain." 
            delay={0.4}
          />
          <FeatureCard 
            icon={<Shield size={32} />} 
            title="Verified Guidance" 
            desc="Only top-performing seniors with proven expertise are eligible to become official mentors." 
            delay={0.6}
          />
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-24 bg-white/[0.02] border-y border-white/5">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap justify-center gap-12 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
            <span className="text-2xl font-bold italic">MIT Institute</span>
            <span className="text-2xl font-bold italic">Stanford Edu</span>
            <span className="text-2xl font-bold italic">IIT Tech Hub</span>
            <span className="text-2xl font-bold italic">Oxford Labs</span>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-6 py-32 text-center">
        <h2 className="text-4xl font-bold mb-20">Why Choose <span className="gradient-text">CampusConnect?</span></h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
          <StatItem value="24/7" label="Support Availability" />
          <StatItem value="15k+" label="Doubts Resolved" />
          <StatItem value="98%" label="Accuracy Rate" />
          <StatItem value="500+" label="Active Mentors" />
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 pb-32">
        <div className="glass-panel p-12 md:p-24 text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <Star className="absolute top-10 right-10 text-yellow-500 animate-pulse" size={40} />
          <h2 className="text-5xl font-bold mb-8 relative z-10">Ready to transform your learning?</h2>
          <p className="text-xl text-text-muted mb-12 max-w-2xl mx-auto relative z-10">Join the thousands of juniors who are accelerating their careers with direct guidance from their seniors.</p>
          <Link to="/login" className="btn btn-primary px-12 py-5 text-xl relative z-10">
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.6 }}
    viewport={{ once: true }}
    className="glass-panel p-10 hover:translate-y-[-10px] transition-all duration-500 hover:border-primary/50 group"
  >
    <div className="p-4 bg-primary/10 rounded-2xl text-primary w-fit mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
      {icon}
    </div>
    <h3 className="text-2xl font-bold mb-4">{title}</h3>
    <p className="text-text-muted leading-relaxed">{desc}</p>
  </motion.div>
);

const StatItem = ({ value, label }) => (
  <div>
    <p className="text-5xl font-black mb-2 gradient-text">{value}</p>
    <p className="text-text-muted font-medium uppercase tracking-widest text-sm">{label}</p>
  </div>
);

export default LandingPage;

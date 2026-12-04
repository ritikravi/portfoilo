import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiStar, HiAcademicCap, HiCalendar, HiDocumentDownload, HiExternalLink, HiCode, HiUsers, HiChartBar } from 'react-icons/hi';
const HiTrophy = HiStar;
import axios from 'axios';

export default function Achievements() {
  const [activeTab, setActiveTab] = useState('competitions');
  const [competitions, setCompetitions] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [workshops, setWorkshops] = useState([]);
  const [stats, setStats] = useState({});
  const [timeline, setTimeline] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [compRes, certRes, workshopRes, statsRes] = await Promise.all([
        axios.get('/api/achievements/competitions'),
        axios.get('/api/achievements/certifications'),
        axios.get('/api/achievements/workshops'),
        axios.get('/api/achievements/stats'),
      ]);
      setCompetitions(compRes.data);
      setCertifications(certRes.data);
      setWorkshops(workshopRes.data);
      setStats(statsRes.data);
      
      // Build timeline
      const allEvents = [
        ...compRes.data.map(c => ({ ...c, type: 'competition' })),
        ...certRes.data.map(c => ({ ...c, type: 'certification' })),
        ...workshopRes.data.map(w => ({ ...w, type: 'workshop' })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date));
      setTimeline(allEvents);
    } catch (error) {
      console.error('Error fetching achievements:', error);
    }
  };

  const tabs = [
    { id: 'competitions', label: 'Competitions', icon: HiTrophy },
    { id: 'certifications', label: 'Certifications', icon: HiAcademicCap },
    { id: 'timeline', label: 'Timeline', icon: HiCalendar },
    { id: 'workshops', label: 'Workshops', icon: HiUsers },
    { id: 'stats', label: 'Statistics', icon: HiChartBar },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] py-20 px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold mb-4 gradient-text">Achievements & Certifications</h1>
          <p className="text-[var(--muted)] text-lg">
            A comprehensive showcase of competitions, certifications, and accomplishments
          </p>
        </motion.div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
          {[
            { label: 'Hackathons', value: stats.totalCompetitions || 0, icon: HiTrophy },
            { label: 'Certifications', value: stats.totalCertifications || 0, icon: HiAcademicCap },
            { label: 'Projects', value: stats.totalProjects || 7, icon: HiCode },
            { label: 'Workshops', value: stats.totalWorkshops || 0, icon: HiUsers },
            { label: 'Technologies', value: stats.totalTechnologies || 25, icon: HiChartBar },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="bg-[var(--card)] p-6 rounded-xl text-center"
            >
              <stat.icon className="w-8 h-8 mx-auto mb-2 text-[var(--accent)]" />
              <div className="text-3xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm text-[var(--muted)]">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--card)] text-[var(--muted)] hover:text-[var(--fg)]'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'competitions' && <CompetitionsSection data={competitions} />}
          {activeTab === 'certifications' && <CertificationsSection data={certifications} />}
          {activeTab === 'timeline' && <TimelineSection data={timeline} />}
          {activeTab === 'workshops' && <WorkshopsSection data={workshops} />}
          {activeTab === 'stats' && <StatsSection stats={stats} />}
        </motion.div>
      </div>
    </div>
  );
}

// Competitions Section
function CompetitionsSection({ data }) {
  const [filter, setFilter] = useState('all');
  
  const filtered = filter === 'all' ? data : data.filter(c => c.result === filter);

  return (
    <div>
      <div className="flex gap-4 mb-6">
        {['all', 'winner', 'finalist', 'participant'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg capitalize ${
              filter === f ? 'bg-[var(--accent)] text-white' : 'bg-[var(--card)]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {filtered.map((comp, i) => (
          <motion.div
            key={comp._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[var(--card)] p-6 rounded-xl"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold mb-1">{comp.name}</h3>
                <p className="text-[var(--muted)] text-sm">{comp.organizer}</p>
              </div>
              {comp.result === 'winner' && (
                <HiTrophy className="w-8 h-8 text-yellow-500" />
              )}
            </div>
            
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex items-center gap-2 text-[var(--muted)]">
                <HiCalendar className="w-4 h-4" />
                {new Date(comp.date).toLocaleDateString()}
              </div>
              <div className="text-[var(--fg)]">
                <strong>Project:</strong> {comp.project}
              </div>
              <div className="text-[var(--accent)] font-semibold capitalize">
                {comp.result}
              </div>
            </div>

            <div className="flex gap-2">
              {comp.certificateUrl && (
                <a
                  href={comp.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] text-white rounded-lg text-sm hover:opacity-90"
                >
                  <HiDocumentDownload className="w-4 h-4" />
                  Certificate
                </a>
              )}
              {comp.githubUrl && (
                <a
                  href={comp.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-[var(--card-hover)] rounded-lg text-sm hover:bg-opacity-80"
                >
                  <HiExternalLink className="w-4 h-4" />
                  GitHub
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-[var(--muted)]">
          No competitions found for this filter.
        </div>
      )}
    </div>
  );
}

// Certifications Section
function CertificationsSection({ data }) {
  const [category, setCategory] = useState('all');
  
  const categories = ['all', 'technical', 'leadership', 'workshop'];
  const filtered = category === 'all' ? data : data.filter(c => c.category === category);

  return (
    <div>
      <div className="flex gap-4 mb-6">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-lg capitalize ${
              category === cat ? 'bg-[var(--accent)] text-white' : 'bg-[var(--card)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {filtered.map((cert, i) => (
          <motion.div
            key={cert._id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[var(--card)] rounded-xl overflow-hidden group"
          >
            {cert.thumbnailUrl && (
              <div className="h-48 bg-gradient-to-br from-[var(--accent)]/20 to-[var(--card)] relative overflow-hidden">
                <img
                  src={cert.thumbnailUrl}
                  alt={cert.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
            )}
            
            <div className="p-5">
              <h3 className="font-bold mb-1">{cert.title}</h3>
              <p className="text-sm text-[var(--muted)] mb-2">{cert.issuer}</p>
              <p className="text-xs text-[var(--muted)] mb-3">{new Date(cert.date).toLocaleDateString()}</p>
              
              {cert.skills && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {cert.skills.split(',').slice(0, 3).map((skill, i) => (
                    <span key={i} className="px-2 py-1 bg-[var(--accent)]/10 text-[var(--accent)] text-xs rounded">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                {cert.certificateUrl && (
                  <a
                    href={cert.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[var(--accent)] text-white rounded-lg text-sm hover:opacity-90"
                  >
                    <HiDocumentDownload className="w-4 h-4" />
                    Download
                  </a>
                )}
                {cert.verifyUrl && (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-3 py-2 bg-[var(--card-hover)] rounded-lg text-sm hover:bg-opacity-80"
                  >
                    <HiExternalLink className="w-4 h-4" />
                    Verify
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-[var(--muted)]">
          No certifications found for this category.
        </div>
      )}
    </div>
  );
}

// Timeline Section  
function TimelineSection({ data }) {
  return (
    <div className="max-w-4xl mx-auto">
      {data.map((event, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="relative pl-8 pb-8 border-l-2 border-[var(--accent)]/30"
        >
          <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-[var(--accent)] flex items-center justify-center">
            {event.type === 'competition' && <HiTrophy className="w-3 h-3 text-white" />}
            {event.type === 'certification' && <HiAcademicCap className="w-3 h-3 text-white" />}
            {event.type === 'workshop' && <HiUsers className="w-3 h-3 text-white" />}
          </div>
          
          <div className="bg-[var(--card)] p-5 rounded-xl">
            <div className="text-xs text-[var(--muted)] mb-2">
              {new Date(event.date).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <h3 className="font-bold mb-1">{event.name || event.title}</h3>
            <p className="text-sm text-[var(--muted)]">
              {event.organizer || event.issuer || event.venue}
            </p>
            <span className="inline-block mt-2 px-3 py-1 bg-[var(--accent)]/10 text-[var(--accent)] text-xs rounded-full capitalize">
              {event.type}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// Workshops Section
function WorkshopsSection({ data }) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {data.map((workshop, i) => (
        <motion.div
          key={workshop._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-[var(--card)] p-6 rounded-xl"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-[var(--accent)]/10 flex items-center justify-center flex-shrink-0">
              <HiUsers className="w-6 h-6 text-[var(--accent)]" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold mb-1">{workshop.title}</h3>
              <p className="text-sm text-[var(--muted)] mb-2">{workshop.venue}</p>
              <p className="text-xs text-[var(--muted)] mb-3">
                {new Date(workshop.date).toLocaleDateString()} · {workshop.attendees} attendees
              </p>
              <p className="text-sm mb-3">{workshop.description}</p>
              {workshop.topics && (
                <div className="flex flex-wrap gap-2">
                  {workshop.topics.split(',').map((topic, i) => (
                    <span key={i} className="px-2 py-1 bg-[var(--accent)]/10 text-xs rounded">
                      {topic.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ))}

      {data.length === 0 && (
        <div className="col-span-2 text-center py-12 text-[var(--muted)]">
          No workshops found.
        </div>
      )}
    </div>
  );
}

// Stats Section
function StatsSection({ stats }) {
  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="bg-[var(--card)] p-8 rounded-xl">
        <h3 className="text-2xl font-bold mb-6">Competition Statistics</h3>
        <div className="space-y-4">
          <StatBar label="Total Competitions" value={stats.totalCompetitions || 0} max={20} />
          <StatBar label="Wins & Placements" value={stats.totalWins || 0} max={10} color="yellow" />
          <StatBar label="Finalist" value={stats.totalFinalist || 0} max={10} color="blue" />
        </div>
      </div>

      <div className="bg-[var(--card)] p-8 rounded-xl">
        <h3 className="text-2xl font-bold mb-6">Skills Mastered</h3>
        <div className="space-y-4">
          <StatBar label="Programming Languages" value={6} max={10} />
          <StatBar label="Frameworks & Tools" value={15} max={20} />
          <StatBar label="Cloud & DevOps" value={8} max={15} />
        </div>
      </div>
    </div>
  );
}

function StatBar({ label, value, max, color = 'accent' }) {
  const percentage = (value / max) * 100;
  
  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-sm">{label}</span>
        <span className="text-sm font-bold">{value}</span>
      </div>
      <div className="h-2 bg-[var(--bg)] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-full bg-${color === 'yellow' ? 'yellow-500' : color === 'blue' ? 'blue-500' : '[var(--accent)]'}`}
          style={{ backgroundColor: color === 'accent' ? 'var(--accent)' : undefined }}
        />
      </div>
    </div>
  );
}

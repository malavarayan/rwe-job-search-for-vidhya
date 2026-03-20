import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Job } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Briefcase,
  MapPin,
  DollarSign,
  Calendar,
  ExternalLink,
  Building2,
  TrendingUp,
  Star,
  Send,
  MessageSquare,
  Eye,
  Filter,
  ArrowUpDown,
  Clock,
  Globe,
  Tag,
  SunMoon,
} from "lucide-react";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  new: { label: "New", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/40" },
  saved: { label: "Saved", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/40" },
  applied: { label: "Applied", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/40" },
  interview: { label: "Interview", color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-950/40" },
  rejected: { label: "Rejected", color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/40" },
};

const WORK_TYPE_COLORS: Record<string, string> = {
  Remote: "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300",
  Hybrid: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  "On-site": "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
};

function StatsCards({ stats }: { stats: any }) {
  const cards = [
    { label: "Total Jobs", value: stats.total, icon: Briefcase, accent: "text-slate-700 dark:text-slate-200" },
    { label: "New", value: stats.newCount, icon: Eye, accent: "text-blue-600 dark:text-blue-400" },
    { label: "Saved", value: stats.savedCount, icon: Star, accent: "text-amber-600 dark:text-amber-400" },
    { label: "Applied", value: stats.appliedCount, icon: Send, accent: "text-emerald-600 dark:text-emerald-400" },
    { label: "Interview", value: stats.interviewCount, icon: MessageSquare, accent: "text-purple-600 dark:text-purple-400" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" data-testid="stats-cards">
      {cards.map((c) => (
        <Card
          key={c.label}
          className="p-4 flex items-center gap-3 border border-border/60"
          data-testid={`stat-card-${c.label.toLowerCase()}`}
        >
          <div className={`${c.accent}`}>
            <c.icon size={20} strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums leading-none" style={{ fontVariantNumeric: "tabular-nums lining-nums" }}>
              {c.value}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{c.label}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}

function JobRow({
  job,
  onStatusChange,
  onSelect,
}: {
  job: Job;
  onStatusChange: (id: number, status: string) => void;
  onSelect: (job: Job) => void;
}) {
  const statusCfg = STATUS_CONFIG[job.status] || STATUS_CONFIG.new;
  const workTypeColor = WORK_TYPE_COLORS[job.workType] || "bg-gray-50 text-gray-700 dark:bg-gray-900 dark:text-gray-300";
  const daysAgo = Math.floor(
    (Date.now() - new Date(job.datePosted).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <tr
      className="border-b border-border/40 hover:bg-muted/30 transition-colors cursor-pointer group"
      onClick={() => onSelect(job)}
      data-testid={`job-row-${job.id}`}
    >
      <td className="py-3 px-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-sm leading-snug group-hover:text-primary transition-colors">
            {job.title}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Building2 size={11} /> {job.company}
          </span>
        </div>
      </td>
      <td className="py-3 px-4 hidden md:table-cell">
        <span className="text-sm text-muted-foreground flex items-center gap-1">
          <MapPin size={12} /> {job.location}
        </span>
      </td>
      <td className="py-3 px-4 hidden lg:table-cell">
        <span className="text-xs text-muted-foreground">{job.salary || "—"}</span>
      </td>
      <td className="py-3 px-4 hidden sm:table-cell">
        <span className={`text-xs px-2 py-0.5 rounded-full ${workTypeColor}`}>
          {job.workType}
        </span>
      </td>
      <td className="py-3 px-4 hidden xl:table-cell">
        <span className="text-xs text-muted-foreground">
          {daysAgo === 0 ? "Today" : daysAgo === 1 ? "1d ago" : `${daysAgo}d ago`}
        </span>
      </td>
      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
        <Select
          value={job.status}
          onValueChange={(val) => onStatusChange(job.id, val)}
        >
          <SelectTrigger
            className={`h-7 w-[100px] text-xs border-0 ${statusCfg.bg} ${statusCfg.color} font-medium`}
            data-testid={`status-select-${job.id}`}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <SelectItem key={key} value={key}>
                {cfg.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </td>
      <td className="py-3 px-2 hidden sm:table-cell">
        <span className="text-xs text-muted-foreground">{job.source}</span>
      </td>
    </tr>
  );
}

function JobDetail({
  job,
  open,
  onClose,
  onStatusChange,
  onNotesChange,
}: {
  job: Job | null;
  open: boolean;
  onClose: () => void;
  onStatusChange: (id: number, status: string) => void;
  onNotesChange: (id: number, notes: string) => void;
}) {
  const [notes, setNotes] = useState(job?.notes || "");

  if (!job) return null;

  const statusCfg = STATUS_CONFIG[job.status] || STATUS_CONFIG.new;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold leading-snug pr-6">
            {job.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Building2 size={14} />
            <span className="font-medium text-foreground">{job.company}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin size={13} /> {job.location}
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Globe size={13} /> {job.workType}
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <DollarSign size={13} /> {job.salary || "Not listed"}
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar size={13} /> {new Date(job.datePosted).toLocaleDateString()}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Status:</span>
            <Select
              value={job.status}
              onValueChange={(val) => onStatusChange(job.id, val)}
            >
              <SelectTrigger
                className={`h-7 w-[110px] text-xs border-0 ${statusCfg.bg} ${statusCfg.color} font-medium`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>
                    {cfg.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {job.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {job.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs font-normal"
              >
                {tag}
              </Badge>
            ))}
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">
              Notes
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => onNotesChange(job.id, notes)}
              placeholder="Add your notes..."
              className="text-sm min-h-[80px] resize-none"
              data-testid="job-notes"
            />
          </div>

          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            data-testid="job-link"
          >
            View on {job.source} <ExternalLink size={13} />
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-[72px] rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-10 w-full rounded-lg" />
      <div className="space-y-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded" />
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [filterSource, setFilterSource] = useState("all");
  const [filterWorkType, setFilterWorkType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortField, setSortField] = useState<"datePosted" | "company" | "salary">("datePosted");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isDark, setIsDark] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false
  );

  const toggleDark = () => {
    setIsDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  };

  // Initialize dark mode
  if (typeof window !== "undefined") {
    document.documentElement.classList.toggle("dark", isDark);
  }

  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      const res = await apiRequest("PATCH", `/api/jobs/${id}`, updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });

  const handleStatusChange = (id: number, status: string) => {
    updateMutation.mutate({ id, updates: { status } });
    if (selectedJob && selectedJob.id === id) {
      setSelectedJob({ ...selectedJob, status });
    }
  };

  const handleNotesChange = (id: number, notes: string) => {
    updateMutation.mutate({ id, updates: { notes } });
  };

  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (filterSource !== "all") {
      result = result.filter((j) => j.source === filterSource);
    }
    if (filterWorkType !== "all") {
      result = result.filter((j) => j.workType === filterWorkType);
    }
    if (filterStatus !== "all") {
      result = result.filter((j) => j.status === filterStatus);
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === "datePosted") {
        cmp = new Date(a.datePosted).getTime() - new Date(b.datePosted).getTime();
      } else if (sortField === "company") {
        cmp = a.company.localeCompare(b.company);
      } else if (sortField === "salary") {
        const extractMin = (s: string | null) => {
          if (!s) return 0;
          const match = s.match(/[\d,]+/);
          return match ? parseInt(match[0].replace(/,/g, "")) : 0;
        };
        cmp = extractMin(a.salary) - extractMin(b.salary);
      }
      return sortDir === "desc" ? -cmp : cmp;
    });

    return result;
  }, [jobs, search, filterSource, filterWorkType, filterStatus, sortField, sortDir]);

  const sources = useMemo(() => [...new Set(jobs.map((j) => j.source))], [jobs]);
  const workTypes = useMemo(() => [...new Set(jobs.map((j) => j.workType))], [jobs]);

  if (jobsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
          <LoadingSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-label="RWE Tracker" className="text-primary">
              <rect x="2" y="6" width="28" height="20" rx="3" stroke="currentColor" strokeWidth="2" />
              <path d="M8 14h6M8 18h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="22" cy="16" r="4" stroke="currentColor" strokeWidth="1.5" />
              <path d="M24.5 18.5L27 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div>
              <h1 className="text-sm font-semibold leading-none">RWE Job Search for Vidhya</h1>
              <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                March 2026 Job Search
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:inline">
              Updated {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={toggleDark}
              data-testid="theme-toggle"
              aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            >
              <SunMoon size={16} />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 space-y-4">
        {/* Stats */}
        {stats && <StatsCards stats={stats} />}

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              placeholder="Search jobs, companies, skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-sm"
              data-testid="search-input"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            <Select value={filterSource} onValueChange={setFilterSource}>
              <SelectTrigger className="h-9 w-[120px] text-xs" data-testid="filter-source">
                <Filter size={12} className="mr-1" />
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                {sources.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterWorkType} onValueChange={setFilterWorkType}>
              <SelectTrigger className="h-9 w-[120px] text-xs" data-testid="filter-worktype">
                <Globe size={12} className="mr-1" />
                <SelectValue placeholder="Work Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {workTypes.map((w) => (
                  <SelectItem key={w} value={w}>
                    {w}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-9 w-[120px] text-xs" data-testid="filter-status">
                <Tag size={12} className="mr-1" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>
                    {cfg.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={`${sortField}-${sortDir}`}
              onValueChange={(val) => {
                const [field, dir] = val.split("-") as [typeof sortField, typeof sortDir];
                setSortField(field);
                setSortDir(dir);
              }}
            >
              <SelectTrigger className="h-9 w-[140px] text-xs" data-testid="sort-select">
                <ArrowUpDown size={12} className="mr-1" />
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="datePosted-desc">Newest first</SelectItem>
                <SelectItem value="datePosted-asc">Oldest first</SelectItem>
                <SelectItem value="company-asc">Company A-Z</SelectItem>
                <SelectItem value="company-desc">Company Z-A</SelectItem>
                <SelectItem value="salary-desc">Salary high-low</SelectItem>
                <SelectItem value="salary-asc">Salary low-high</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <p className="text-xs text-muted-foreground">
          {filteredJobs.length} job{filteredJobs.length !== 1 ? "s" : ""} found
        </p>

        {/* Table */}
        <Card className="overflow-hidden border border-border/60">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="jobs-table">
              <thead>
                <tr className="border-b border-border/50 bg-muted/30">
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground">
                    Position
                  </th>
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground hidden md:table-cell">
                    Location
                  </th>
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground hidden lg:table-cell">
                    Salary
                  </th>
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                    Type
                  </th>
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground hidden xl:table-cell">
                    Posted
                  </th>
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left py-2.5 px-2 text-xs font-medium text-muted-foreground hidden sm:table-cell">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => (
                  <JobRow
                    key={job.id}
                    job={job}
                    onStatusChange={handleStatusChange}
                    onSelect={setSelectedJob}
                  />
                ))}
                {filteredJobs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-sm text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Search size={24} className="text-muted-foreground/50" />
                        <p>No jobs match your filters</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs"
                          onClick={() => {
                            setSearch("");
                            setFilterSource("all");
                            setFilterWorkType("all");
                            setFilterStatus("all");
                          }}
                          data-testid="clear-filters"
                        >
                          Clear filters
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>


      </main>

      {/* Job Detail Dialog */}
      <JobDetail
        job={selectedJob}
        open={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        onStatusChange={handleStatusChange}
        onNotesChange={handleNotesChange}
      />
    </div>
  );
}

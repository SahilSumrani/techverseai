import React, { useState, useEffect } from 'react';
import { useClerk } from '@clerk/react';
import {
  getStoredQueries,
  updateQueryStatus,
  deleteQuery,
  ContactQuery
} from '../services/queryService';
import {
  LogOut,
  Trash2,
  CheckCircle,
  Clock,
  MessageSquare,
  Search,
  Filter,
  RefreshCw,
  Phone,
  Mail,
  User,
  ShieldCheck,
  Calendar,
  LayoutDashboard,
  Users,
  ListTodo,
  WalletCards,
  Activity,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  createNotification, createPayroll, createTask, getTeamRole, listActivity, listMembers, listNotifications, setMemberRole, updateTask,
  listPayroll, listTasks, listWorkLogs, sendTeamInvite, subscribeToTeamChanges,
  sendTeamEmail, type PayrollRecord, type TeamActivityEvent, type TeamMember, type TeamNotification, type TeamRole, type TeamTask, type WorkLog
} from '../services/teamService';

const makeUsername = (fullName: string, members: TeamMember[]): string => {
  let base = fullName.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 23);
  if (base.length < 2) base = `employee_${base || 'team'}`;
  const used = new Set(members.map(member => member.username?.toLowerCase()).filter(Boolean));
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) {
    const ending = `_${suffix++}`;
    candidate = `${base.slice(0, 30 - ending.length)}${ending}`;
  }
  return candidate;
};

const ActivityList: React.FC<{ events: TeamActivityEvent[]; emptyText?: string }> = ({ events, emptyText = 'Team actions will show here as work happens.' }) => events.length === 0
  ? <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">{emptyText}</div>
  : <ol className="divide-y divide-slate-100">{events.map(event => <li key={event.id} className="flex gap-3 py-3 first:pt-1 last:pb-1"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700"><Activity className="h-4 w-4"/></span><div className="min-w-0 flex-1"><p className="text-sm text-slate-800"><span className="font-semibold">{event.actor_name}</span> {event.summary}</p><p className="mt-1 text-xs text-slate-400">{new Date(event.created_at).toLocaleString()}</p></div></li>)}</ol>;

const taskColumns = [
  { status: 'todo', label: 'To do' },
  { status: 'in_progress', label: 'In progress' },
  { status: 'review', label: 'In review' },
  { status: 'done', label: 'Completed' },
] as const;

export const AdminPage: React.FC = () => {
  const clerk = useClerk();
  const [queries, setQueries] = useState<ContactQuery[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedQuery, setSelectedQuery] = useState<ContactQuery | null>(null);
  const [teamRole, setTeamRole] = useState<TeamRole | null>(null);
  const [tab, setTab] = useState<'overview' | 'leads' | 'team' | 'tasks' | 'payroll' | 'activity'>('overview');
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<TeamTask[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [notifications, setNotifications] = useState<TeamNotification[]>([]);
  const [activity, setActivity] = useState<TeamActivityEvent[]>([]);
  const [teamBusy, setTeamBusy] = useState(false);
  const [teamMessage, setTeamMessage] = useState('');
  const [inviteForm, setInviteForm] = useState({ email: '', username: '', full_name: '', title: '', department: '' });
  const [usernameEdited, setUsernameEdited] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignee_id: '', priority: 'normal' as TeamTask['priority'], due_at: '' });
  const [payForm, setPayForm] = useState({ employee_id: '', period: new Date().toISOString().slice(0, 7) + '-01', amount: '', status: 'draft' as PayrollRecord['status'], note: '' });
  const [noticeForm, setNoticeForm] = useState({ recipient_id: '', title: '', body: '' });
  const [memberSearch, setMemberSearch] = useState('');
  const [leadPage, setLeadPage] = useState(1);
  const [leadSort, setLeadSort] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [activitySearch, setActivitySearch] = useState('');
  const [activityActor, setActivityActor] = useState('all');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const refreshTeam = async () => {
    const [nextRole, nextMembers, nextTasks, nextPayroll, nextLogs, nextNotifications, nextActivity] = await Promise.all([
      getTeamRole(), listMembers(), listTasks(), listPayroll(), listWorkLogs(), listNotifications(), listActivity()
    ]);
    if (nextRole === 'none' || nextRole === 'employee') throw new Error('This account is not an administrator.');
    setTeamRole(nextRole); setMembers(nextMembers); setTasks(nextTasks); setPayroll(nextPayroll); setLogs(nextLogs); setNotifications(nextNotifications); setActivity(nextActivity);
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [storedQueries] = await Promise.all([getStoredQueries(), refreshTeam()]);
        if (active) setQueries(storedQueries);
      } catch (error) {
        console.error('Could not load the admin workspace:', error);
        if (active) setTeamMessage('Some workspace information could not be loaded. Refresh to try again.');
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const teamChannel = subscribeToTeamChanges(() => {
      void Promise.all([refreshTeam(), getStoredQueries().then(setQueries)]).catch((error) => {
        console.error('Could not sync workspace updates:', error);
        setTeamMessage(error instanceof Error ? error.message : 'Live workspace sync failed.');
      });
    });
    return () => { void teamChannel.unsubscribe(); };
  }, []);

  const handleLogout = async () => {
    await clerk.signOut();
  };

  const handleStatusChange = async (id: string, status: 'new' | 'contacted' | 'resolved') => {
    try {
      const updated = await updateQueryStatus(id, status);
      setQueries(updated);
      if (selectedQuery && selectedQuery.id === id) {
        setSelectedQuery({ ...selectedQuery, status });
      }
    } catch (error) {
      console.error('Could not update the lead status:', error);
      window.alert('Could not update this inquiry. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this query?')) {
      try {
        const updated = await deleteQuery(id);
        setQueries(updated);
        if (selectedQuery && selectedQuery.id === id) {
          setSelectedQuery(null);
        }
      } catch (error) {
        console.error('Could not delete the lead:', error);
        window.alert('Could not delete this inquiry. Please try again.');
      }
    }
  };

  const refreshWorkspace = async () => {
    setTeamBusy(true);
    setTeamMessage('');
    try {
      const [nextQueries] = await Promise.all([getStoredQueries(), refreshTeam()]);
      setQueries(nextQueries);
      setTeamMessage('Workspace data is up to date.');
    } catch (error) {
      console.error('Could not refresh the full workspace:', error);
      setTeamMessage(error instanceof Error ? error.message : 'Could not refresh workspace data. Please try again.');
    } finally {
      setTeamBusy(false);
    }
  };

  const changeMemberRole = async (userId: string, role: Exclude<TeamRole, 'owner'>) => {
    setTeamBusy(true);
    setTeamMessage('');
    try {
      await setMemberRole(userId, role);
      await refreshTeam();
      setTeamMessage(`Team access updated to ${role}.`);
    } catch (error) {
      setTeamMessage(error instanceof Error ? error.message : 'Could not update team access.');
    } finally {
      setTeamBusy(false);
    }
  };

  const filteredQueries = queries.filter((q) => {
    const matchesSearch =
      q.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.phone.includes(searchTerm) ||
      q.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.message.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
  const sortedQueries = [...filteredQueries].sort((a, b) => leadSort === 'name' ? a.name.localeCompare(b.name) : leadSort === 'oldest' ? new Date(a.date).getTime() - new Date(b.date).getTime() : new Date(b.date).getTime() - new Date(a.date).getTime());
  const leadPageCount = Math.max(1, Math.ceil(sortedQueries.length / 10));
  const visibleQueries = sortedQueries.slice((Math.min(leadPage, leadPageCount) - 1) * 10, Math.min(leadPage, leadPageCount) * 10);
  const activityActors = [...new Set(activity.map(event => event.actor_name))].sort();
  const filteredActivity = activity.filter(event => (activityActor === 'all' || event.actor_name === activityActor) && `${event.actor_name} ${event.summary} ${event.event_type} ${event.entity_type}`.toLowerCase().includes(activitySearch.toLowerCase()));
  const moveTask = async (task: TeamTask, status: TeamTask['status']) => {
    if (task.status === status || teamBusy) return;
    setTeamBusy(true); setTeamMessage('');
    try {
      await updateTask(task.id, { status, progress: status === 'done' ? 100 : status === 'todo' ? 0 : task.progress });
      await refreshTeam();
      setTeamMessage('Task status updated.');
    } catch (error) {
      setTeamMessage(error instanceof Error ? error.message : 'Could not update task status.');
    } finally { setTeamBusy(false); }
  };

  const workload = members.filter((member) => member.active && member.role === 'employee').map((member) => ({
    name: member.full_name,
    openTasks: tasks.filter((task) => task.assignee_id === member.user_id && task.status !== 'done').length,
    hours: logs.filter((log) => log.employee_id === member.user_id).reduce((total, log) => total + log.minutes, 0) / 60,
  }));
  const maxOpenTasks = Math.max(1, ...workload.map((person) => person.openTasks));
  const filteredMembers = members.filter((member) => `${member.full_name} ${member.email} ${member.title} ${member.department} ${member.role}`.toLowerCase().includes(memberSearch.trim().toLowerCase()));
  const taskStages = [
    { label: 'To do', count: tasks.filter((task) => task.status === 'todo').length, tone: 'bg-slate-400' },
    { label: 'In progress', count: tasks.filter((task) => task.status === 'in_progress').length, tone: 'bg-blue-600' },
    { label: 'In review', count: tasks.filter((task) => task.status === 'review').length, tone: 'bg-violet-500' },
    { label: 'Completed', count: tasks.filter((task) => task.status === 'done').length, tone: 'bg-emerald-600' },
  ];
  const dashboardStats = [
    { label: 'Employees', value: members.filter(m => m.active && m.role === 'employee').length, icon: Users, iconBg: 'bg-blue-50', iconText: 'text-blue-700', note: 'Active team members' },
    { label: 'Admins', value: members.filter(m => m.active && m.role === 'admin').length, icon: ShieldCheck, iconBg: 'bg-violet-50', iconText: 'text-violet-700', note: 'Workspace managers' },
    { label: 'Open work', value: tasks.filter(t => t.status !== 'done').length, icon: ListTodo, iconBg: 'bg-amber-50', iconText: 'text-amber-700', note: 'Assignments in progress' },
    { label: 'Completed', value: tasks.filter(t => t.status === 'done').length, icon: CheckCircle, iconBg: 'bg-emerald-50', iconText: 'text-emerald-700', note: 'Finished assignments' },
    { label: 'Unread updates', value: notifications.filter(n => !n.read_at).length, icon: MessageSquare, iconBg: 'bg-sky-50', iconText: 'text-sky-700', note: 'Team notifications' },
  ];

  // Admin Dashboard Screen
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-poppins selection:bg-blue-100 selection:text-blue-900 dashboard-enter lg:pl-[264px]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-slate-200 bg-white lg:flex">
        <a href="/" className="flex h-[78px] items-center gap-3 border-b border-slate-100 px-6"><img src="/logo.png" alt="Techverse" className="h-10 w-10 rounded-xl border border-slate-100 bg-white p-1" /><span className="text-sm font-semibold tracking-tight text-slate-900">TechVerse AI<span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[.16em] text-slate-400">Workspace</span></span></a>
        <div className="px-5 pt-6"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">Workspace</p><span className="mt-3 inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-blue-700">{teamRole === 'owner' ? 'Owner access' : 'Admin access'}</span></div>
        <nav aria-label="Admin navigation" className="mt-5 flex-1 space-y-1 px-3">
          {([['overview','Overview',LayoutDashboard], ['activity','Activity',Activity], ['leads','Leads',MessageSquare], ['team','Team & access',Users], ['tasks','Tasks',ListTodo], ['payroll','Payroll',WalletCards]] as const).map(([key,label,Icon]) => <button key={key} onClick={() => setTab(key)} aria-current={tab===key?'page':undefined} className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition-all ${tab===key?'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100':'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}><Icon className={`h-[18px] w-[18px] ${tab===key?'text-blue-600':'text-slate-400 group-hover:text-slate-600'}`}/>{label}{key==='activity'&&activity.length>0&&<span className="ml-auto rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">{activity.length}</span>}{key==='leads'&&queries.filter(q=>q.status==='new').length>0&&<span className="ml-auto rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">{queries.filter(q=>q.status==='new').length}</span>}</button>)}
        </nav>
        <div className="border-t border-slate-100 p-4"><div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">{teamRole==='owner'?'O':'A'}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800">{teamRole==='owner'?'Workspace owner':'Workspace admin'}</p><p className="text-[10px] capitalize text-slate-500">{teamRole} account</p></div></div></div>
      </aside>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7"><div className="mx-auto flex h-[78px] max-w-[1500px] items-center justify-between"><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-blue-600 lg:hidden">TechVerse AI</p><h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">{tab==='overview'?'Workspace overview':tab==='activity'?'Team activity':tab==='leads'?'Customer leads':tab==='team'?'People & access':tab==='tasks'?'Work management':'Payroll records'}</h1></div><div className="flex items-center gap-2"><span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:flex"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"/>Live workspace</span><button onClick={() => void refreshWorkspace()} disabled={teamBusy} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60" title="Refresh workspace"><RefreshCw className={`h-4 w-4 ${teamBusy?'animate-spin':''}`} /><span className="hidden sm:inline">{teamBusy?'Updating…':'Refresh'}</span></button><button onClick={handleLogout} className="flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"><LogOut className="h-4 w-4"/><span className="hidden sm:inline">Sign out</span></button></div></div></header>
      <nav aria-label="Admin navigation" className="border-b border-slate-200 bg-white px-3 py-2 lg:hidden"><div className="flex gap-1 overflow-x-auto">{([['overview','Overview',LayoutDashboard], ['activity','Activity',Activity], ['leads','Leads',MessageSquare], ['team','Team',Users], ['tasks','Tasks',ListTodo], ['payroll','Payroll',WalletCards]] as const).map(([key,label,Icon])=><button key={key} onClick={()=>setTab(key)} aria-current={tab===key?'page':undefined} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${tab===key?'bg-blue-50 text-blue-700':'text-slate-500 hover:bg-slate-50'}`}><Icon className="h-4 w-4"/>{label}</button>)}</div></nav>

      {tab !== 'leads' && (
        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">Company workspace</p><h1 className="mt-1 text-3xl font-semibold text-slate-900">{tab === 'overview' ? 'Team overview' : tab === 'activity' ? 'Team activity' : tab === 'team' ? 'People & access' : tab === 'tasks' ? 'Work management' : 'Payroll records'}</h1><p className="mt-2 text-sm text-slate-500">{tab === 'overview' ? 'A live snapshot of team capacity and assigned work.' : tab === 'activity' ? 'Recent sign-ins, assignments, progress and team updates.' : 'Manage active staff, assignments, workload and private salary records.'}</p></div>
            <button onClick={() => void refreshWorkspace()} disabled={teamBusy} className="flex items-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"><RefreshCw className={`h-4 w-4 ${teamBusy?'animate-spin':''}`} /> {teamBusy ? 'Updating…' : 'Refresh'}</button>
          </div>
          {teamMessage && <div role="status" className="mb-5 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">{teamMessage}</div>}
          {!teamRole && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Apply <code>supabase/techverse_team_portal.sql</code> in Supabase SQL Editor to enable team tools. Admin login and leads remain available.</div>}
          {teamRole && <>
            {/* BoardUI stat-card pattern, adapted to this Vite/Tailwind 3 admin route. */}
            <section aria-label="Workspace summary" className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {dashboardStats.map(({ label, value, icon: Icon, iconBg, iconText, note }) => (
                <article key={label} className="group min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md sm:p-5">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}><Icon aria-hidden="true" className={`h-5 w-5 ${iconText}`} /></span>
                    <div className="min-w-0"><p className="truncate text-sm font-medium text-slate-600">{label}</p><p className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">{value}</p></div>
                  </div>
                  <p className="mt-3 truncate border-t border-slate-100 pt-3 text-xs text-slate-500">{note}</p>
                </article>
              ))}
            </section>
            {teamRole === 'owner' && <div className="mb-6 flex flex-col gap-2 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-slate-900">Owner control</p><p className="mt-1 text-sm text-slate-600">You keep owner access. Team admins can run daily work; change their access in the Team tab.</p></div><span className="w-fit rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">Full control</span></div>}
            {tab === 'activity' && <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-4"><h2 className="text-lg font-semibold text-slate-900">Team activity history</h2><p className="mt-1 text-sm text-slate-500">Search updates and filter by teammate.</p></div><div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]"><label className="sr-only" htmlFor="activity-search">Search activity</label><input id="activity-search" type="search" value={activitySearch} onChange={event=>setActivitySearch(event.target.value)} placeholder="Search activity" className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"/><label className="sr-only" htmlFor="activity-actor">Filter by teammate</label><select id="activity-actor" value={activityActor} onChange={event=>setActivityActor(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"><option value="all">All teammates</option>{activityActors.map(actor=><option key={actor} value={actor}>{actor}</option>)}</select></div><ActivityList events={filteredActivity} emptyText={activity.length ? 'No activity matches these filters.' : 'Team actions will show here as work happens.'}/></section>}
            {tab === 'overview' && <section className="mb-6 grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-slate-900">Team workload</h2><p className="mt-1 text-sm text-slate-500">Open assignments and logged hours by teammate.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">Live data</span></div>
                {workload.length ? <div className="mt-6 space-y-5">{workload.map(person=><div key={person.name}><div className="flex items-center justify-between gap-3 text-sm"><span className="font-medium text-slate-800">{person.name}</span><span className="text-slate-500">{person.openTasks} open · {person.hours.toFixed(1)} hrs</span></div><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="dashboard-chart-bar h-full rounded-full bg-blue-600" style={{width:`${person.openTasks ? Math.max(6, person.openTasks / maxOpenTasks * 100) : 0}%`}} /></div></div>)}</div> : <div className="mt-6 rounded-xl bg-slate-50 px-4 py-10 text-center"><p className="font-medium text-slate-700">No active teammates yet</p><p className="mt-1 text-sm text-slate-500">Team activity will appear here when people join and receive assignments.</p></div>}
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-semibold text-slate-900">Work status</h2><p className="mt-1 text-sm text-slate-500">Current task distribution.</p><div className="mt-6 space-y-5">{taskStages.map(stage=><div key={stage.label}><div className="flex justify-between text-sm"><span className="text-slate-600">{stage.label}</span><span className="font-medium text-slate-800">{stage.count}</span></div><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`dashboard-chart-bar h-full rounded-full ${stage.tone}`} style={{width:`${tasks.length ? stage.count / tasks.length * 100 : 0}%`}} /></div></div>)}</div>{tasks.length === 0 && <p className="mt-5 text-xs text-slate-400">Task bars will animate as assignments are added.</p>}</div>
            </section>}
            {tab === 'team' && <div className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <form id="team-invite-form" onSubmit={async e=>{e.preventDefault();setTeamBusy(true);setTeamMessage('');try{const inviteRoute=await sendTeamInvite(inviteForm.email,inviteForm.username,inviteForm.full_name,inviteForm.title,inviteForm.department);setInviteForm({email:'',username:'',full_name:'',title:'',department:''});setUsernameEdited(false);setTeamMessage(`Invitation sent. Workspace URL: ${window.location.origin}${inviteRoute}`);await refreshTeam();}catch(err){setTeamMessage(err instanceof Error?err.message:'Could not send the invitation. Please try again or contact support.');}finally{setTeamBusy(false);}}}>
                <h2 className="text-lg font-semibold text-slate-900">Invite a teammate</h2><p className="mt-1 text-sm text-slate-500">Send a private invitation. New team members get employee access after accepting it.</p>
                <label className="mt-4 block text-xs font-medium text-slate-600">Full name<input required type="text" autoComplete="name" value={inviteForm.full_name} onChange={e=>setInviteForm(form=>({...form,full_name:e.target.value,...(!usernameEdited?{username:makeUsername(e.target.value,members)}:{})}))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500" /></label>
                <label className="mt-4 block text-xs font-medium text-slate-600">Work email<input required type="email" autoComplete="email" value={inviteForm.email} onChange={e=>setInviteForm({...inviteForm,email:e.target.value})} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500" /></label>
                <label className="mt-4 block text-xs font-medium text-slate-600">Workspace username (optional)<input pattern="[a-z0-9][a-z0-9_-]{1,29}" title="Use 2–30 lowercase letters, numbers, underscores or hyphens." autoCapitalize="none" value={inviteForm.username} onChange={e=>{setUsernameEdited(true);setInviteForm({...inviteForm,username:e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g,'')});}} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500" /><span className="mt-1 block text-slate-500">Suggested from the name; edit it if needed. The link is made unique automatically.</span></label>
                <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="block text-xs font-medium text-slate-600">Job title (optional)<input type="text" value={inviteForm.title} onChange={e=>setInviteForm({...inviteForm,title:e.target.value})} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500" /></label><label className="block text-xs font-medium text-slate-600">Department (optional)<input type="text" value={inviteForm.department} onChange={e=>setInviteForm({...inviteForm,department:e.target.value})} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500" /></label></div>
                <button disabled={teamBusy} className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">Send invite</button>
                </form>
                <form className="mt-6 border-t border-slate-200 pt-5" onSubmit={async e=>{e.preventDefault();setTeamBusy(true);try{await createNotification(noticeForm.recipient_id,noticeForm.title,noticeForm.body);let emailSent=false;try{emailSent=await sendTeamEmail(noticeForm.recipient_id,noticeForm.title,noticeForm.body);}catch(emailError){console.error('Could not email employee update:',emailError);}setNoticeForm({recipient_id:'',title:'',body:''});setTeamMessage(emailSent?'In-app notification and email sent.':'In-app notification sent. Email needs verified Resend setup (RESEND_API_KEY and EMAIL_FROM).');await refreshTeam();}catch(err){setTeamMessage(err instanceof Error?err.message:'Could not send update.');}finally{setTeamBusy(false);}}}>
                  <h3 className="font-medium text-slate-900">Send an in-app update</h3><select required value={noticeForm.recipient_id} onChange={e=>setNoticeForm({...noticeForm,recipient_id:e.target.value})} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"><option value="">Choose a teammate</option>{members.filter(m=>m.active&&m.role==='employee').map(m=><option key={m.user_id} value={m.user_id}>{m.full_name} · {m.email}</option>)}</select><input required placeholder="Title" value={noticeForm.title} onChange={e=>setNoticeForm({...noticeForm,title:e.target.value})} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"/><textarea required placeholder="Message" rows={3} value={noticeForm.body} onChange={e=>setNoticeForm({...noticeForm,body:e.target.value})} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"/><button className="mt-3 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-900">Send notification</button>
                </form>
              </div>
              <div className="space-y-3"><label className="relative block"><Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400"/><input type="search" value={memberSearch} onChange={event=>setMemberSearch(event.target.value)} placeholder="Search name, email, team or role" aria-label="Search team members" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"/></label>{filteredMembers.map(member=><article key={member.user_id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-slate-900">{member.full_name}</h3><p className="mt-1 text-sm text-slate-500">{member.email}</p><p className="mt-2 text-xs text-slate-500">{[member.title,member.department].filter(Boolean).join(' · ')||'Role not set'}</p>{member.username&&<p className="mt-1 text-xs text-blue-700">/{member.role==='employee'?'employee':'admindashboard'}/{member.username}</p>}{!member.clerk_user_id&&member.invitation_status!=='pending'&&<button type="button" onClick={()=>{setInviteForm({email:member.email,username:member.username??'',full_name:member.full_name,title:member.title,department:member.department});setUsernameEdited(true);document.getElementById('team-invite-form')?.scrollIntoView({behavior:'smooth',block:'center'});}} className="mt-2 text-xs font-semibold text-blue-700 hover:text-blue-900">Prepare Clerk invite for this profile</button>}</div>{teamRole === 'owner' && member.role !== 'owner' ? <label className="text-xs font-medium text-slate-500">Access<select aria-label={`Access for ${member.full_name}`} value={member.role} disabled={teamBusy||!member.active} onChange={event=>void changeMemberRole(member.user_id,event.target.value as Exclude<TeamRole,'owner'>)} className="mt-1 block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm capitalize text-slate-800 disabled:opacity-60"><option value="employee">Employee</option><option value="admin">Admin</option></select></label> : <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${member.role==='owner'?'bg-blue-50 text-blue-800':'bg-violet-50 text-violet-700'}`}>{member.role} · {member.invitation_status==='pending'?'invited':member.active?'active':'inactive'}</span>}</div><div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500"><span>{tasks.filter(t=>t.assignee_id===member.user_id&&t.status!=='done').length} open assignments</span><span>{(logs.filter(l=>l.employee_id===member.user_id).reduce((s,l)=>s+l.minutes,0)/60).toFixed(1)} hours logged</span><a href={`mailto:${member.email}`} className="ml-auto font-medium text-blue-700">Email teammate</a></div></article>)}{members.length===0&&<div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">No team members have joined yet. Invite someone to start assigning work.</div>}{members.length>0&&filteredMembers.length===0&&<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No teammates match “{memberSearch}”.</div>}</div>
            </div>}
            {tab === 'tasks' && <div className="grid gap-5">
              <form onSubmit={async e=>{e.preventDefault();setTeamBusy(true);try{await createTask({...taskForm,due_at:taskForm.due_at||null});let emailSent=false;try{emailSent=await sendTeamEmail(taskForm.assignee_id,`New task: ${taskForm.title}`,`${taskForm.description||'A new task has been assigned to you.'}${taskForm.due_at?`\nDue date: ${taskForm.due_at}`:''}\nOpen your workspace: ${window.location.origin}/employee`);}catch(emailError){console.error('Could not email task assignment:',emailError);}setTaskForm({title:'',description:'',assignee_id:'',priority:'normal',due_at:''});setTeamMessage(emailSent?'Task assigned; employee received an in-app alert and email.':'Task assigned; in-app alert is ready. Email requires verified Resend configuration.');await refreshTeam();}catch(err){setTeamMessage(err instanceof Error?err.message:'Could not assign task.');}finally{setTeamBusy(false);}}} className="h-fit rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-semibold text-slate-900">Assign work</h2><input required placeholder="Task name" value={taskForm.title} onChange={e=>setTaskForm({...taskForm,title:e.target.value})} className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"/><textarea placeholder="What needs to be done?" rows={4} value={taskForm.description} onChange={e=>setTaskForm({...taskForm,description:e.target.value})} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"/><select required value={taskForm.assignee_id} onChange={e=>setTaskForm({...taskForm,assignee_id:e.target.value})} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"><option value="">Assign to</option>{members.filter(m=>m.active&&m.role==='employee').map(m=><option key={m.user_id} value={m.user_id}>{m.full_name}</option>)}</select><div className="mt-3 grid grid-cols-2 gap-3"><select value={taskForm.priority} onChange={e=>setTaskForm({...taskForm,priority:e.target.value as TeamTask['priority']})} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"><option value="low">Low priority</option><option value="normal">Normal priority</option><option value="high">High priority</option><option value="urgent">Urgent</option></select><input type="date" value={taskForm.due_at} onChange={e=>setTaskForm({...taskForm,due_at:e.target.value})} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"/></div><button disabled={teamBusy} className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">Assign task</button></form>
              <div className="min-w-0 xl:col-span-2">
                <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
                  {taskColumns.map(column => (
                    <section key={column.status} aria-label={column.label} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const task = tasks.find(item => item.id === draggedTaskId); setDraggedTaskId(null); if (task) void moveTask(task, column.status); }} className="min-h-48 rounded-2xl border border-slate-200 bg-slate-100/70 p-3">
                      <div className="mb-3 flex items-center justify-between px-1"><h2 className="text-sm font-semibold text-slate-800">{column.label}</h2><span className="text-xs tabular-nums text-slate-500">{tasks.filter(task => task.status === column.status).length}</span></div>
                      <div className="space-y-3">{tasks.filter(task => task.status === column.status).map(task => <article key={task.id} draggable={!teamBusy} onDragStart={() => setDraggedTaskId(task.id)} onDragEnd={() => setDraggedTaskId(null)} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-start justify-between gap-2"><h3 className="font-semibold text-slate-900">{task.title}</h3><span className="shrink-0 text-xs capitalize text-slate-500">{task.priority}</span></div>
                        {task.description && <p className="mt-2 line-clamp-3 text-sm text-slate-500">{task.description}</p>}
                        <p className="mt-3 text-xs text-slate-500">{members.find(member => member.user_id === task.assignee_id)?.full_name || 'Former member'}{task.due_at ? ` · Due ${task.due_at}` : ''}</p>
                        <div className="mt-3 flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-blue-600" style={{ width: `${task.progress}%` }}/></div><span className="text-xs text-slate-500">{task.progress}%</span></div>
                        <label className="mt-3 block text-xs text-slate-500">Move to<select aria-label={`Status for ${task.title}`} disabled={teamBusy} value={task.status} onChange={event => void moveTask(task, event.target.value as TeamTask['status'])} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 disabled:opacity-60">{taskColumns.map(option => <option key={option.status} value={option.status}>{option.label}</option>)}</select></label>
                      </article>)}{tasks.filter(task => task.status === column.status).length === 0 && <p className="px-1 py-8 text-center text-xs text-slate-400">No tasks</p>}</div>
                    </section>
                  ))}
                </div>
              </div>
            </div>}
            {tab === 'payroll' && <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
              <form onSubmit={async e=>{e.preventDefault();setTeamBusy(true);try{await createPayroll({...payForm,amount:Number(payForm.amount),currency:'INR'});setTeamMessage('Salary record saved. It is visible only to managers and that employee.');await refreshTeam();}catch(err){setTeamMessage(err instanceof Error?err.message:'Could not save payroll record.');}finally{setTeamBusy(false);}}} className="h-fit rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-semibold text-slate-900">Add salary record</h2><select required value={payForm.employee_id} onChange={e=>setPayForm({...payForm,employee_id:e.target.value})} className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"><option value="">Select employee</option>{members.filter(m=>m.active&&m.role==='employee').map(m=><option key={m.user_id} value={m.user_id}>{m.full_name}</option>)}</select><label className="mt-3 block text-xs text-slate-500">Salary month<input required type="month" value={payForm.period.slice(0,7)} onChange={e=>setPayForm({...payForm,period:`${e.target.value}-01`})} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"/></label><label className="mt-3 block text-xs text-slate-500">Amount (INR)<input required min="0" step="0.01" type="number" value={payForm.amount} onChange={e=>setPayForm({...payForm,amount:e.target.value})} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"/></label><select value={payForm.status} onChange={e=>setPayForm({...payForm,status:e.target.value as PayrollRecord['status']})} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"><option value="draft">Draft</option><option value="approved">Approved</option><option value="paid">Marked paid</option></select><textarea placeholder="Private note (optional)" value={payForm.note} onChange={e=>setPayForm({...payForm,note:e.target.value})} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"/><button className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Save record</button><p className="mt-3 text-xs text-slate-500">Records only: this does not transfer money or file taxes.</p></form>
              <div className="space-y-3">{payroll.map(record=><article key={record.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5"><div><p className="font-medium text-slate-900">{members.find(m=>m.user_id===record.employee_id)?.full_name||'Employee'}</p><p className="mt-1 text-sm text-slate-500">{record.period.slice(0,7)} · {record.status}{record.note?` · ${record.note}`:''}</p></div><strong className="text-lg text-slate-900">₹{Number(record.amount).toLocaleString('en-IN')}</strong></article>)}{payroll.length===0&&<div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">No salary records yet.</div>}</div>
            </div>}
          </>}
        </main>
      )}

      {/* Main Admin Dashboard Body */}
      {tab === 'leads' && <div className="flex-1 max-w-[1500px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Header & Stats */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Matter, sans-serif' }}>
              Customer Queries &amp; Leads
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              Manage and track incoming website leads from Contact forms and Prebuilt SaaS pages.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-center">
              <span className="text-xs text-slate-500 block">Total</span>
              <span className="text-lg font-bold text-slate-900">{queries.length}</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-center">
              <span className="text-xs text-amber-700 block">New</span>
              <span className="text-lg font-bold text-amber-700">
                {queries.filter((q) => q.status === 'new').length}
              </span>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-center">
              <span className="text-xs text-emerald-700 block">Resolved</span>
              <span className="text-lg font-bold text-emerald-700">
                {queries.filter((q) => q.status === 'resolved').length}
              </span>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, email, phone, message..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setLeadPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs text-slate-500 flex items-center gap-1 shrink-0">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </span>
            {['all', 'new', 'contacted', 'resolved'].map((st) => (
              <button
                key={st}
                onClick={() => { setStatusFilter(st); setLeadPage(1); }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize shrink-0 transition-all ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-50 text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Layout Grid: Queries List + Query Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Queries List */}
          <div className="lg:col-span-7 min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3"><p className="text-sm text-slate-600">{filteredQueries.length} matching leads</p><label className="text-xs text-slate-500">Sort <select value={leadSort} onChange={event => { setLeadSort(event.target.value as typeof leadSort); setLeadPage(1); }} className="ml-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-800"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name</option></select></label></div>
            {visibleQueries.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th scope="col" className="px-4 py-3">Contact</th><th scope="col" className="px-4 py-3">Subject</th><th scope="col" className="px-4 py-3">Status</th><th scope="col" className="px-4 py-3">Received</th></tr></thead><tbody className="divide-y divide-slate-100">{visibleQueries.map(query => <tr key={query.id} className={selectedQuery?.id === query.id ? 'bg-blue-50' : 'hover:bg-slate-50'}><td className="px-4 py-3"><button type="button" onClick={() => setSelectedQuery(query)} aria-label={`Open lead from ${query.name}`} className="text-left font-semibold text-slate-900 hover:text-blue-700">{query.name}</button><span className="block max-w-[180px] truncate text-xs text-slate-500">{query.email}</span></td><td className="max-w-[220px] truncate px-4 py-3 text-slate-700">{query.subject}</td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${query.status === 'new' ? 'bg-amber-50 text-amber-700' : query.status === 'contacted' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'}`}>{query.status}</span></td><td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{new Date(query.date).toLocaleDateString()}</td></tr>)}</tbody></table></div> : <p className="p-8 text-center text-sm text-slate-500">No leads match your search or filter.</p>}
            {leadPageCount > 1 && <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600"><span>Page {Math.min(leadPage, leadPageCount)} of {leadPageCount}</span><div className="flex gap-1"><button type="button" aria-label="Previous page" disabled={leadPage <= 1} onClick={() => setLeadPage(page => page - 1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40"><ChevronLeft className="h-4 w-4"/></button><button type="button" aria-label="Next page" disabled={leadPage >= leadPageCount} onClick={() => setLeadPage(page => page + 1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40"><ChevronRight className="h-4 w-4"/></button></div></div>}
          </div>

          {/* Detailed Inspector Modal/Panel */}
          <div className="lg:col-span-5 sticky top-24">
            {selectedQuery ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl space-y-6">
                <div className="flex justify-between items-start pb-4 border-b border-slate-200">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-1">{selectedQuery.name}</h3>
                    <p className="text-xs text-slate-500">ID: {selectedQuery.id}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(selectedQuery.id)}
                    className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors"
                    title="Delete Query"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Status Action Buttons */}
                <div>
                  <label className="text-xs text-slate-500 block mb-2 font-medium">Update Lead Status:</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleStatusChange(selectedQuery.id, 'new')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                        selectedQuery.status === 'new'
                          ? 'bg-amber-50 border-amber-500 text-amber-800 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>New</span>
                    </button>
                    <button
                      onClick={() => handleStatusChange(selectedQuery.id, 'contacted')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                        selectedQuery.status === 'contacted'
                          ? 'bg-blue-500/20 border-blue-500 text-blue-700 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Contacted</span>
                    </button>
                    <button
                      onClick={() => handleStatusChange(selectedQuery.id, 'resolved')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                        selectedQuery.status === 'resolved'
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Resolved</span>
                    </button>
                  </div>
                </div>

                {/* Customer Contact Details */}
                <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-200 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-blue-700" /> Phone:
                    </span>
                    <a href={`tel:${selectedQuery.phone}`} className="text-slate-900 font-medium hover:underline">
                      {selectedQuery.phone}
                    </a>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-blue-700" /> Email:
                    </span>
                    <a href={`mailto:${selectedQuery.email}`} className="text-slate-900 font-medium hover:underline">
                      {selectedQuery.email}
                    </a>
                  </div>
                  {selectedQuery.source && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-700" /> Source:
                      </span>
                      <span className="text-blue-700 font-medium">{selectedQuery.source}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-700" /> Submitted:
                    </span>
                    <span className="text-slate-600">
                      {new Date(selectedQuery.date).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Subject & Full Message */}
                <div>
                  <label className="text-xs text-slate-500 block mb-1 font-medium">Subject:</label>
                  <h4 className="text-sm font-semibold text-slate-900 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                    {selectedQuery.subject}
                  </h4>

                  <label className="text-xs text-slate-500 block mb-1 font-medium">Full Customer Message:</label>
                  <div className="p-4 bg-white rounded-xl border border-slate-200/60 text-slate-700 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {selectedQuery.message}
                  </div>
                </div>

                {/* Fast Quick Reply CTAs */}
                <div className="flex gap-3 pt-2">
                  <a
                    href={`https://wa.me/${selectedQuery.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl text-center shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    <span>WhatsApp Lead</span>
                  </a>
                  <a
                    href={`mailto:${selectedQuery.email}?subject=Re: ${encodeURIComponent(selectedQuery.subject)}`}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl text-center shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Send Email</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 flex flex-col items-center justify-center min-h-[350px]">
                <User className="w-12 h-12 text-slate-700 mb-3" />
                <h4 className="text-base font-medium text-slate-900 mb-1">Select a Query</h4>
                <p className="text-xs max-w-xs">Click on any inquiry from the left list to view full details and contact the user directly.</p>
              </div>
            )}
          </div>
        </div>
      </div>}
    </div>
  );
};

"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { apiClient, Client, DashboardStats, Report } from "@/lib/api"
import {
  actionRank,
  ActionCategory,
  buildLiveActions,
  buildMoneyBuckets,
  buildPipeline,
  buildReportReadyQueue,
  buildReviewSummary,
  formatCount,
  formatINR,
  formatScore,
  getLastRefreshedLabel,
  LIVE_ACTION_ROUTES,
  MoneyBucket,
  NormalizedAction,
  PipelineStage,
  portfolioSnapshot,
  ReportReadyRow,
  revenueHeadline,
  selectedTabFromQuery,
} from "./live-action-data"

const TABS: { id: ActionCategory; label: string }[] = [
  { id: "urgent", label: "Urgent" },
  { id: "revenue", label: "Revenue" },
  { id: "reports", label: "Reports" },
  { id: "locked-reports", label: "Locked Reports" },
  { id: "follow-up", label: "Follow-up" },
  { id: "movement", label: "Movement" },
  { id: "blocked", label: "Blocked" },
  { id: "growth", label: "Growth" },
]

function priorityLabel(priority: NormalizedAction["priority"]) {
  if (priority === "critical") return "Critical"
  if (priority === "high") return "Urgent"
  if (priority === "medium") return "Watch"
  return "Low"
}

function categoryLabel(category: ActionCategory) {
  if (category === "locked-reports") return "Locked Reports"
  if (category === "follow-up") return "Follow-up"
  if (category === "growth") return "Growth"
  return category[0].toUpperCase() + category.slice(1)
}

function arrow() {
  return <span aria-hidden="true" className="lac-arrow">-&gt;</span>
}

function RevenueAlertBar({ actions, onNavigate }: { actions: NormalizedAction[]; onNavigate: (route: string) => void }) {
  const headline = revenueHeadline(actions)
  return (
    <button className={headline.amount > 0 ? "lac-revenue-alert active" : "lac-revenue-alert"} onClick={() => onNavigate(headline.route)}>
      <div>
        <strong>{headline.text}</strong>
        <span>{headline.subtext}</span>
      </div>
      <span className="lac-alert-cta">{headline.cta} {arrow()}</span>
    </button>
  )
}

function ActionMetricCard({
  tone,
  title,
  value,
  label,
  breakdown,
  cta,
  route,
  onNavigate,
}: {
  tone: "red" | "green" | "blue" | "amber" | "violet"
  title: string
  value: string
  label: string
  breakdown: string
  cta: string
  route: string
  onNavigate: (route: string) => void
}) {
  return (
    <button className={`lac-action-metric ${tone}`} onClick={() => onNavigate(route)}>
      <span className="lac-action-metric-title">{title}</span>
      <strong>{value}</strong>
      <span className="lac-action-metric-label">{label}</span>
      <small>{breakdown}</small>
      <span className="lac-action-metric-cta">{cta} {arrow()}</span>
    </button>
  )
}

function ActionQueueTabs({ selected, counts, onSelect }: { selected: ActionCategory; counts: Record<ActionCategory, number>; onSelect: (tab: ActionCategory) => void }) {
  return (
    <div className="lac-queue-tabs">
      {TABS.map(tab => (
        <button key={tab.id} className={selected === tab.id ? "active" : ""} onClick={() => onSelect(tab.id)}>
          {tab.label}
          <span>{formatCount(counts[tab.id] || 0)}</span>
        </button>
      ))}
    </div>
  )
}

function EmptyActionState({ tab, onNavigate }: { tab: ActionCategory; onNavigate: (route: string) => void }) {
  return (
    <div className="lac-empty-state">
      <strong>No {categoryLabel(tab).toLowerCase()} actions right now.</strong>
      <span>Generate reports or refresh client data to activate this queue.</span>
      <button onClick={() => onNavigate(LIVE_ACTION_ROUTES.reports)}>Go to Reports {arrow()}</button>
    </div>
  )
}

function ActionQueueItem({
  action,
  isDone,
  onDone,
  onNavigate,
}: {
  action: NormalizedAction
  isDone: boolean
  onDone: (id: string) => void
  onNavigate: (route: string) => void
}) {
  return (
    <article className={isDone ? "lac-queue-item done" : "lac-queue-item"} onClick={() => onNavigate(action.route)}>
      <div className="lac-queue-main">
        <div className="lac-queue-topline">
          <span className={`lac-priority ${action.priority}`}>{priorityLabel(action.priority)}</span>
          <strong>{action.clientName || "Practice Action"}</strong>
          <span>{categoryLabel(action.category)}</span>
        </div>
        <h3>{action.trigger}</h3>
        <p>{action.impact}</p>
        <div className="lac-queue-meta">
          <span>Action: <b>{action.suggestedAction}</b></span>
          {action.revenueAmount ? <span>Opportunity: <b>{formatINR(action.revenueAmount)}</b></span> : null}
          {action.creditsRequired !== undefined ? <span>Credits: <b>{formatCount(action.creditsRequired)}</b></span> : null}
          {action.reportType ? <span>Report: <b>{action.reportType}</b></span> : null}
          {action.scoreFrom && action.scoreTo ? <span>Score: <b>{formatScore(action.scoreFrom)} -&gt; {formatScore(action.scoreTo)}</b></span> : null}
        </div>
      </div>
      <div className="lac-queue-actions" onClick={event => event.stopPropagation()}>
        <button className="lac-btn primary" onClick={() => onNavigate(action.route)}>{action.ctaLabel}</button>
        {action.secondaryRoute && action.secondaryLabel ? (
          <button className="lac-btn subtle" onClick={() => onNavigate(action.secondaryRoute!)}>{action.secondaryLabel}</button>
        ) : null}
        <button className="lac-btn ghost" onClick={() => onDone(action.id)}>{isDone ? "Done" : "Mark Done"}</button>
      </div>
    </article>
  )
}

function ActionQueue({
  actions,
  selectedTab,
  doneIds,
  onTabChange,
  onDone,
  onNavigate,
}: {
  actions: NormalizedAction[]
  selectedTab: ActionCategory
  doneIds: Set<string>
  onTabChange: (tab: ActionCategory) => void
  onDone: (id: string) => void
  onNavigate: (route: string) => void
}) {
  const counts = TABS.reduce((acc, tab) => {
    acc[tab.id] = actions.filter(action => action.category === tab.id && !doneIds.has(action.id)).length
    return acc
  }, {} as Record<ActionCategory, number>)
  const visible = actions
    .filter(action => action.category === selectedTab && !doneIds.has(action.id))
    .sort((a, b) => actionRank(a) - actionRank(b) || (b.revenueAmount || 0) - (a.revenueAmount || 0))

  return (
    <section className="lac-work-panel lac-queue-panel">
      <div className="lac-section-head">
        <div>
          <h2>Today's Action Queue</h2>
          <p>Ranked by urgency, revenue impact, locked reports, and follow-up priority.</p>
        </div>
      </div>
      <ActionQueueTabs selected={selectedTab} counts={counts} onSelect={onTabChange} />
      <div className="lac-queue-list">
        {visible.length ? visible.map(action => (
          <ActionQueueItem key={action.id} action={action} isDone={doneIds.has(action.id)} onDone={onDone} onNavigate={onNavigate} />
        )) : <EmptyActionState tab={selectedTab} onNavigate={onNavigate} />}
      </div>
    </section>
  )
}

function MoneyRadar({ buckets, onNavigate }: { buckets: MoneyBucket[]; onNavigate: (route: string) => void }) {
  const total = buckets.reduce((sum, bucket) => sum + bucket.amount, 0)
  return (
    <section className="lac-work-panel">
      <div className="lac-section-head compact">
        <div>
          <h2>CA Money Radar</h2>
          <p>Where advisory revenue is hiding this week.</p>
        </div>
      </div>
      {total === 0 ? (
        <div className="lac-money-empty">
          <strong>Revenue not visible yet</strong>
          <span>Unlock reports and consent to activate money radar.</span>
          <button onClick={() => onNavigate(LIVE_ACTION_ROUTES.reportsReady)}>Activate Reports</button>
        </div>
      ) : (
        <div className="lac-money-list">
          {buckets.map(bucket => (
            <button key={bucket.id} className="lac-money-bucket" onClick={() => onNavigate(bucket.route)}>
              <strong>{formatINR(bucket.amount)}</strong>
              <span>{bucket.count} {bucket.label.toLowerCase()}</span>
              <small>{bucket.description}</small>
              <em>{bucket.ctaLabel} {arrow()}</em>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function FollowUpPipeline({ stages, onNavigate }: { stages: PipelineStage[]; onNavigate: (route: string) => void }) {
  return (
    <section className="lac-work-panel">
      <div className="lac-section-head compact">
        <div>
          <h2>Follow-up Pipeline</h2>
          <p>Every stage has a next action.</p>
        </div>
      </div>
      <div className="lac-pipeline-list">
        {stages.map(stage => (
          <button key={stage.id} className="lac-pipeline-row" onClick={() => onNavigate(stage.route)}>
            <div>
              <strong>{stage.label}</strong>
              <span>{stage.meaning}</span>
            </div>
            <b>{formatCount(stage.count)}</b>
            <em>{stage.ctaLabel}</em>
          </button>
        ))}
      </div>
    </section>
  )
}

function ReportReadyQueue({ rows, onNavigate }: { rows: ReportReadyRow[]; onNavigate: (route: string) => void }) {
  return (
    <section className="lac-work-panel">
      <div className="lac-section-head compact">
        <div>
          <h2>Report Ready Queue</h2>
          <p>Preview is ready. Final PDF/share/export stays locked until credits are used.</p>
        </div>
      </div>
      {rows.length === 0 ? (
        <div className="lac-empty-state" style={{ margin: 14 }}>
          <strong>No locked ready reports.</strong>
          <span>Generate reports to create pitchable previews.</span>
          <button onClick={() => onNavigate(LIVE_ACTION_ROUTES.reports)}>Go to Reports {arrow()}</button>
        </div>
      ) : (
        <div className="lac-report-ready-list">
          {rows.map(row => (
            <article key={row.id} className="lac-report-ready-row">
              <button className="lac-report-ready-main" onClick={() => onNavigate(row.route)}>
                <strong>{row.client}</strong>
                <span>{row.clientSize} | {row.reportType}</span>
                <small>{row.creditsRequired} | Suggested fee {row.suggestedFee}</small>
                <em>{row.status}</em>
              </button>
              <div className="lac-report-ready-actions">
                <button className="lac-btn primary" onClick={() => onNavigate(row.route)}>Unlock Report</button>
                <button className="lac-btn subtle" onClick={() => onNavigate(row.pitchRoute)}>Send Pitch First</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function ClientMovementList({ actions, onNavigate }: { actions: NormalizedAction[]; onNavigate: (route: string) => void }) {
  const movement = actions.filter(action => action.category === "movement" && action.scoreFrom && action.scoreTo).slice(0, 5)
  return (
    <section className="lac-work-panel">
      <div className="lac-section-head">
        <div>
          <h2>Client Movement Worth Reporting</h2>
          <p>Score changes that give the CA a reason to call the client.</p>
        </div>
      </div>
      <div className="lac-movement-list-v2">
        {movement.length ? movement.map(action => {
          const improved = Number(action.scoreTo) > Number(action.scoreFrom)
          return (
            <button key={action.id} className="lac-movement-card" onClick={() => onNavigate(action.route)}>
              <span className={improved ? "lac-move-badge improved" : "lac-move-badge urgent"}>{improved ? "Improved" : action.priority === "critical" ? "Critical" : "Watch"}</span>
              <strong>{action.clientName}</strong>
              <b>{formatScore(action.scoreFrom)} -&gt; {formatScore(action.scoreTo)}</b>
              <small>{improved ? "healthy profile ready for pitch" : "unresolved mismatch or risk needs review"}</small>
              <em>{action.ctaLabel} {arrow()}</em>
            </button>
          )
        }) : <EmptyActionState tab="movement" onNavigate={onNavigate} />}
      </div>
    </section>
  )
}

function PartnerReviewSummary({
  summary,
  onNavigate,
}: {
  summary: string
  onNavigate: (route: string) => void
}) {
  const [copied, setCopied] = useState(false)

  const copySummary = async () => {
    try {
      await navigator.clipboard?.writeText(summary)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const downloadReview = () => {
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "vertibis-partner-review-summary.txt"
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="lac-work-panel">
      <div className="lac-section-head">
        <div>
          <h2>Partner Review Summary</h2>
          <p>Ready-to-share weekly operating note.</p>
        </div>
      </div>
      <div className="lac-review-box">{summary}</div>
      <div className="lac-review-actions">
        <button className="lac-btn primary" onClick={copySummary}>{copied ? "Copied" : "Copy Summary"}</button>
        <button className="lac-btn subtle" onClick={downloadReview}>Download Review</button>
        <button className="lac-btn ghost" onClick={() => onNavigate(LIVE_ACTION_ROUTES.pitch)}>Send to Team</button>
      </div>
    </section>
  )
}

function LiveActionSkeleton() {
  return (
    <div className="lac-v2">
      <div className="lac-skeleton wide" />
      <div className="lac-grid-5">{[1, 2, 3, 4, 5].map(item => <div key={item} className="lac-skeleton card" />)}</div>
      <div className="lac-skeleton panel" />
    </div>
  )
}

export default function LiveActionCenterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [selectedTab, setSelectedTab] = useState<ActionCategory>(() => selectedTabFromQuery(searchParams))
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set())
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null)
  const [period, setPeriod] = useState<"today" | "week">("today")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = async () => {
    setError("")
    setLoading(true)
    try {
      const [statsData, clientsData, reportsData] = await Promise.all([
        apiClient.getDashboardStats(),
        apiClient.getClientsWithLatestScores(),
        apiClient.getReports(),
      ])
      setStats(statsData)
      setClients(clientsData)
      setReports(reportsData)
      setLastRefreshed(new Date())
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to load Live Action Center.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    setSelectedTab(selectedTabFromQuery(searchParams))
  }, [searchParams])

  const actions = useMemo(() => buildLiveActions(clients, reports), [clients, reports])
  const openActions = actions.filter(action => !doneIds.has(action.id))
  const moneyBuckets = useMemo(() => buildMoneyBuckets(openActions), [openActions])
  const pipeline = useMemo(() => buildPipeline(openActions, reports), [openActions, reports])
  const reportReadyRows = useMemo(() => buildReportReadyQueue(clients, reports), [clients, reports])
  const summary = useMemo(() => buildReviewSummary(clients.length, Number(stats?.total_reports ?? reports.length), openActions), [clients.length, stats?.total_reports, reports.length, openActions])
  const snapshot = useMemo(() => portfolioSnapshot(clients, reports), [clients, reports])

  const urgentCount = openActions.filter(action => action.category === "urgent").length
  const followUps = openActions.filter(action => action.category === "follow-up").length
  const revenueAmount = openActions.reduce((sum, action) => sum + (action.revenueAmount || 0), 0)
  const revenueClients = new Set(openActions.filter(action => action.revenueAmount).map(action => action.clientId)).size
  const reportActions = openActions.filter(action => action.category === "reports")
  const lockedReportActions = openActions.filter(action => action.category === "locked-reports")
  const blockedActions = openActions.filter(action => action.category === "blocked")
  const growthActions = openActions.filter(action => action.category === "growth")

  const navigate = (route: string) => router.push(route)
  const setTab = (tab: ActionCategory) => {
    setSelectedTab(tab)
    router.replace(`/dashboard?tab=${tab}`, { scroll: false })
  }
  const markDone = (id: string) => setDoneIds(prev => new Set(prev).add(id))

  if (loading) return <LiveActionSkeleton />
  if (error) return <div className="lac-error"><strong>Unable to load Live Action Center.</strong><span>{error}</span><button onClick={load}>Retry</button></div>

  return (
    <LiveActionCenterView
      actions={openActions}
      selectedTab={selectedTab}
      doneIds={doneIds}
      stats={stats}
      clients={clients}
      reports={reports}
      period={period}
      moneyBuckets={moneyBuckets}
      pipeline={pipeline}
      summary={summary}
      snapshot={snapshot}
      lastRefreshed={lastRefreshed}
      urgentCount={urgentCount}
      followUps={followUps}
      revenueAmount={revenueAmount}
      revenueClients={revenueClients}
      reportActions={reportActions}
      lockedReportActions={lockedReportActions}
      blockedActions={blockedActions}
      growthActions={growthActions}
      reportReadyRows={reportReadyRows}
      onPeriodChange={setPeriod}
      onRefresh={load}
      onNavigate={navigate}
      onTabChange={setTab}
      onDone={markDone}
    />
  )
}

export function LiveActionCenterView({
  actions,
  selectedTab,
  doneIds,
  stats,
  clients,
  reports,
  period,
  moneyBuckets,
  pipeline,
  summary,
  snapshot,
  lastRefreshed,
  urgentCount,
  followUps,
  revenueAmount,
  revenueClients,
  reportActions,
  lockedReportActions,
  blockedActions,
  growthActions,
  reportReadyRows,
  onPeriodChange,
  onRefresh,
  onNavigate,
  onTabChange,
  onDone,
}: {
  actions: NormalizedAction[]
  selectedTab: ActionCategory
  doneIds: Set<string>
  stats: DashboardStats | null
  clients: Client[]
  reports: Report[]
  period: "today" | "week"
  moneyBuckets: MoneyBucket[]
  pipeline: PipelineStage[]
  summary: string
  snapshot: { label: string; value: string }[]
  lastRefreshed: Date | null
  urgentCount: number
  followUps: number
  revenueAmount: number
  revenueClients: number
  reportActions: NormalizedAction[]
  lockedReportActions: NormalizedAction[]
  blockedActions: NormalizedAction[]
  growthActions: NormalizedAction[]
  reportReadyRows: ReportReadyRow[]
  onPeriodChange: (period: "today" | "week") => void
  onRefresh: () => void
  onNavigate: (route: string) => void
  onTabChange: (tab: ActionCategory) => void
  onDone: (id: string) => void
}) {
  const readyCount = reportActions.length + lockedReportActions.length
  const unlockedReady = reportActions.length

  return (
    <div className="lac-v2">
      <RevenueAlertBar actions={actions} onNavigate={onNavigate} />

      <header className="lac-v2-header">
        <div>
          <h1>Live Action Center</h1>
          <p>Start with the highest-value client action. Every card opens the exact page needed to complete it.</p>
        </div>
        <div className="lac-header-tools">
          <div className="lac-period-toggle" role="tablist" aria-label="Action period">
            <button className={period === "today" ? "active" : ""} onClick={() => onPeriodChange("today")}>Today</button>
            <button className={period === "week" ? "active" : ""} onClick={() => onPeriodChange("week")}>This Week</button>
          </div>
          <span>Last refreshed {getLastRefreshedLabel(lastRefreshed)}</span>
          <button className="lac-refresh" onClick={onRefresh}>Refresh</button>
        </div>
      </header>

      <section className="lac-grid-5">
        <ActionMetricCard
          tone="red"
          title="Do Today"
          value={formatCount(urgentCount + followUps)}
          label="actions pending"
          breakdown={`${formatCount(urgentCount)} urgent risks · ${formatCount(followUps)} follow-ups`}
          cta="Start Queue"
          route={LIVE_ACTION_ROUTES.urgent}
          onNavigate={route => {
            onTabChange("urgent")
            onNavigate(route)
          }}
        />
        <ActionMetricCard
          tone="green"
          title="Revenue Radar"
          value={formatINR(revenueAmount)}
          label="visible advisory/report opportunity"
          breakdown={`${formatCount(revenueClients)} clients pitch-ready`}
          cta="View Revenue"
          route={LIVE_ACTION_ROUTES.revenue}
          onNavigate={onNavigate}
        />
        <ActionMetricCard
          tone="blue"
          title="Reports Ready"
          value={formatCount(readyCount)}
          label="reports ready"
          breakdown={`${formatCount(lockedReportActions.length)} locked | ${formatCount(unlockedReady)} unlocked`}
          cta="Unlock / Pitch Reports"
          route={LIVE_ACTION_ROUTES.reportsReady}
          onNavigate={onNavigate}
        />
        <ActionMetricCard
          tone="amber"
          title="Blocked Queue"
          value={formatCount(blockedActions.length)}
          label="consent/data blockers"
          breakdown={`${formatCount(blockedActions.length)} consent pending · 0 data incomplete`}
          cta="Clear Blockers"
          route={LIVE_ACTION_ROUTES.blocked}
          onNavigate={onNavigate}
        />
        <ActionMetricCard
          tone="violet"
          title="CA Growth Studio"
          value={formatCount(growthActions.length)}
          label="growth actions ready"
          breakdown="daily updates | social posts | client messages"
          cta="Open Growth Studio"
          route={LIVE_ACTION_ROUTES.growth}
          onNavigate={onNavigate}
        />
      </section>

      <main className="lac-work-grid">
        <ActionQueue actions={actions} selectedTab={selectedTab} doneIds={doneIds} onTabChange={onTabChange} onDone={onDone} onNavigate={onNavigate} />
        <aside className="lac-right-rail">
          <MoneyRadar buckets={moneyBuckets} onNavigate={onNavigate} />
          <ReportReadyQueue rows={reportReadyRows} onNavigate={onNavigate} />
          <FollowUpPipeline stages={pipeline} onNavigate={onNavigate} />
        </aside>
      </main>

      <section className="lac-lower-grid">
        <ClientMovementList actions={actions} onNavigate={onNavigate} />
        <PartnerReviewSummary summary={summary} onNavigate={onNavigate} />
      </section>

      <section className="lac-snapshot">
        <div>
          <h2>Portfolio Snapshot</h2>
          <p>Reference metrics only. The action queue above should drive the day.</p>
        </div>
        <div className="lac-snapshot-grid">
          {snapshot.map(item => <span key={item.label}><b>{item.value}</b>{item.label}</span>)}
          <span><b>{formatCount(Number(stats?.credits_remaining ?? 0))}</b>Credits available</span>
          <span><b>{formatCount(reports.length)}</b>Report records</span>
        </div>
      </section>
    </div>
  )
}

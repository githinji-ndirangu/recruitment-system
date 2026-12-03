/**
 * Module -> permission map shared by the router and the help centre, so a
 * deep link or a role-aware tutorial never disagrees with the sidebar.
 */
export const PAGE_PERMISSIONS = {
  dashboard: 'dashboard.view',
  jobs: 'job_opportunities.view',
  employers: 'employers.view',
  candidates: 'candidates.view',
  applications: 'applications.view',
  deployments: 'deployments.view',
  documents: 'documents.view',
  brokers: 'brokers.view',
  finance: 'finance.view',
  expenses: 'expenses.view',
  reports: 'reports.view',
  users: 'users.view',
  settings: 'settings.view',
}

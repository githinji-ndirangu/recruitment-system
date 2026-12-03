/**
 * Every tooltip string in one place, keyed by name, so the wording can be
 * edited without touching a page. Values are plain strings or
 * {title, text, list} for a bubble with a heading or bullet list.
 */

export const help = {
  // Matching and vacancies ---------------------------------------------------
  matchScore: {
    title: 'Match score',
    text: 'How well this candidate fits the opening. Each part adds points and the total is capped at 100.',
    list: [
      'Category match — 40',
      'Experience — up to 20, full marks at 5 years or more',
      'Qualification recorded — 10',
      'Preferred country includes the destination — 8',
      'Preferred category includes this category — 7',
      'Documents — up to 15, from the verified share',
    ],
  },
  scoreBreakdown: {
    title: 'Score breakdown',
    text: 'The points this candidate earned for each part of the score. The parts are added and capped at 100.',
  },
  matchedNotAllocated: {
    title: 'Matched is not allocated',
    text: 'A match on its own does not take a vacancy. Only Employer Approved, Processing, Ready for Deployment and Deployed count against the opening.',
  },
  totalVacancies: {
    text: 'The number of positions the foreign employer asked for on this job order.',
  },
  allocated: {
    text: 'Applications at Employer Approved, Processing, Ready for Deployment or Deployed. These are the ones using a vacancy; Matched, Applied, Shortlisted and Interview do not.',
  },
  vacanciesRemaining: {
    text: 'Total vacancies minus the applications in the allocation stages (Employer Approved, Processing, Ready for Deployment, Deployed). Never below zero.',
  },
  qualifiedAvailable: {
    text: 'Candidates in this job category who are not Placed, not already allocated to another opening, and who score at least 60 for this job.',
  },
  supplyBadge: {
    title: 'Supply',
    text: 'Compares qualified available candidates with the remaining vacancies.',
    list: [
      'Surplus — more qualified candidates than places',
      'Shortage — fewer candidates than places',
      'Balanced — the same number',
    ],
  },
  stageSelect: {
    text: 'Moving a candidate to Employer Approved or later uses one vacancy on this opening, and one candidate can only be allocated to one opening. A refused move comes back with the reason.',
  },

  // Documents ---------------------------------------------------------------
  docReadiness: {
    title: 'Document readiness',
    text: 'Verified documents divided by the configured document types. With five types configured and three verified, readiness is 60%. Only Verified counts.',
  },
  docFileLimits: {
    text: 'PDF, JPG or PNG up to 8 MB. Upload the file before setting the status to Uploaded, Under Review or Verified.',
  },
  docExpiry: {
    text: 'The date this document expires. Expired documents stop counting towards readiness.',
  },
  docStatus: {
    text: 'Missing, Uploaded, Under Review, Verified, Rejected or Expired. Only Verified counts towards readiness.',
  },

  // Money -------------------------------------------------------------------
  feeAgreed: {
    text: 'The total fee agreed with this candidate for the placement.',
  },
  feePaid: {
    text: 'Payments recorded against this candidate, with voided payments left out.',
  },
  feeOutstanding: {
    text: 'Agreed fee minus paid, never below zero. Worked out per candidate, so one candidate’s overpayment never hides another’s balance.',
  },
  totalCollected: {
    text: 'Every payment that has not been voided. Voiding a payment takes it out of this figure but keeps the row.',
  },
  expectedFees: {
    text: 'The agreed fee of every candidate added together, whether collected or not.',
  },
  financeTransactions: {
    text: 'The number of payments that have not been voided.',
  },
  paymentImmutable: {
    title: 'Payments are never edited',
    text: 'A payment cannot be changed or deleted. Void a wrong one with a reason: it stays in the ledger, stops counting towards totals, and the receipt shows it as voided.',
  },
  overpayment: {
    title: 'Overpayment',
    text: 'Set this to Yes only when the extra money is genuinely owed. Recording beyond the agreed fee needs finance edit rights, and the server refuses it otherwise with the shortfall spelled out.',
  },
  paymentRef: {
    text: 'The M-Pesa code, bank reference or receipt number that ties this payment to the money actually received.',
  },
  voidReason: {
    text: 'At least three characters. The reason is stored on the record and shown beside the voided amount in the ledger.',
  },
  commissionAmount: {
    text: 'Leave blank to auto-calculate from the broker’s own terms: their fixed amount, or their percentage of the candidate’s agreed fee.',
  },
  commissionPercentage: {
    text: 'The broker earns this percentage of the candidate’s agreed fee.',
  },
  commissionStatus: {
    title: 'Commission status',
    text: 'Derived automatically and cannot be typed in.',
    list: [
      'Pending — not approved yet',
      'Approved — approved, nothing paid',
      'Partially Paid — some money paid, below the amount',
      'Paid — paid total reaches the amount',
    ],
  },
  commissionBalance: {
    text: 'The commission amount minus the payments that have not been voided.',
  },
  commissionPayments: {
    text: 'Payments can only be recorded after the commission is approved. Voiding a payment re-derives the status.',
  },
  commissionTotals: {
    text: 'Earned is every commission amount, Paid is what has been paid out, and Outstanding is the difference. Voided commission payments are left out.',
  },
  commissionRulesNote: {
    title: 'Commission rules',
    text: 'These rules are stored for reference only. Commissions use each broker’s own terms — fixed or percentage — so adding or editing a rule does not change any commission.',
  },

  // Deployments -------------------------------------------------------------
  deployVisa: {
    text: 'Visa state for this worker. Ready to Fly and Deployed both require Issued.',
  },
  deployContract: {
    text: 'Contract state. Ready to Fly and Deployed both require Signed.',
  },
  deployFlight: {
    text: 'Flight arrangement. Ready to Fly and Deployed both require Booked.',
  },
  deployTravelDate: {
    text: 'The date the worker flies out. Deployed requires one, and it cannot be earlier than the application date.',
  },
  deployPreparing: {
    text: 'Deployment records still being prepared, before the visa, contract and flight are complete.',
  },
  deployStatus: {
    title: 'Deployment status',
    text: 'Changing the status also moves the application: Preparing to Processing, Ready to Fly to Ready for Deployment, Deployed to Deployed.',
  },
  readyToFly: {
    text: 'Allowed once the visa is Issued, the contract is Signed and the flight is Booked.',
  },
  deployedRule: {
    text: 'Allowed once the visa is Issued, the contract is Signed, the flight is Booked and a travel date is recorded.',
  },
  placedStatus: {
    text: 'Availability turns Placed when an application reaches Deployed, and back to Available when it leaves Deployed.',
  },

  // Forms with rules --------------------------------------------------------
  nationalId: {
    text: 'Must be unique. If the number is already on file, the error names the candidate who has it.',
  },
  phoneKenyan: {
    text: 'Kenyan mobile format: +254 or 0 first, then a 7xx or 1xx prefix, then three digits and three digits. Spaces are allowed, for example +254 712 345 678.',
  },
  commissionPercentMax: {
    text: 'A percentage commission cannot be more than 100% of the agreed fee.',
  },
  passwordRules: {
    text: 'At least 10 characters, with upper and lower case letters, a number and a symbol.',
  },
  photoLimits: {
    text: 'JPG, PNG or WebP up to 2 MB. The photo is stored on the private disk and shown through an authenticated link.',
  },
  photoDemo: {
    text: 'Demo mode keeps the photo in your browser, so it must be 150 KB or smaller.',
  },
  cvLimits: {
    text: 'PDF, DOC or DOCX up to 8 MB.',
  },
  jobVacancies: {
    text: 'Total positions on this order. Candidates at Employer Approved or later count against this number.',
  },
  jobStatus: {
    text: 'Only Open and In Progress count as active on the dashboard. Filled and Closed keep the order but stop counting.',
  },
  deleteJob: {
    text: 'In API mode the server refuses to delete an opening while it still has applications, payments, expenses, commissions or deployments. Demo mode deletes the opening together with its applications.',
  },
  availability: {
    text: 'Available, Available in 30 days, or Placed. Deployed sets Placed automatically and leaving Deployed sets Available again.',
  },
  brokerCommType: {
    text: 'Fixed pays the same amount per placement. Percentage pays a share of each candidate’s agreed fee.',
  },
  brokerCommValue: {
    text: 'A fixed amount in KES, or a percentage of the agreed fee. Percentages cannot exceed 100.',
  },

  // Access ------------------------------------------------------------------
  roleMatrix: {
    title: 'Module access by role',
    text: 'Every module and action a role may use. The Administrator always holds every permission. Save each role with its button at the bottom. In demo mode the grid is stored but not enforced: every module opens for everyone.',
  },
  roleAdmin: {
    text: 'Everything: every module, every action, including users, roles and settings.',
  },
  roleOperations: {
    text: 'Operational modules in full — job orders, employers, candidates, applications, deployments, documents and brokers. Dashboard and reports read-only. No finance, expenses, users or settings.',
  },
  roleFinance: {
    text: 'Finance & Payments and Expenses & Commissions in full. Read-only dashboard, candidates, job orders, brokers and reports.',
  },
  roleRecruiter: {
    text: 'Candidates, applications and documents (view, create, edit). Read-only dashboard, job orders and employers.',
  },
  userRole: {
    text: 'The role decides which modules and actions the user gets. Administrator holds everything.',
  },
  temporaryPassword: {
    text: 'Shown once after creating or resetting a user. The user must change it at first sign-in.',
  },

  // Reports and dashboard ---------------------------------------------------
  reportFilters: {
    text: 'Date filters narrow only the reports built from dated records: pipeline, deployments, collections, expenses, broker commissions and profitability. Finance reports appear only for roles that can open Finance & Payments.',
  },
  pipelineStages: {
    title: 'Pipeline stages',
    text: 'Every stage a candidate passes through, from the first match to travel. Allocation starts at Employer Approved.',
  },
}

/** Stage names exactly as the application uses them. */
export const stageHelp = {
  Matched: {
    text: 'A possible fit, usually created from Matching. No vacancy is used yet.',
  },
  Applied: {
    text: 'The candidate has applied for this opening. No vacancy is used yet.',
  },
  Shortlisted: {
    text: 'Chosen for the shortlist or employer review. No vacancy is used yet.',
  },
  Interview: {
    text: 'Interview arranged or completed. No vacancy is used yet.',
  },
  'Employer Approved': {
    text: 'The employer approved the candidate. This is the first stage that counts against the opening’s vacancies.',
  },
  Processing: {
    text: 'Visa, medical, attestation and travel paperwork under way; a deployment record is created. Counts against the vacancies.',
  },
  'Ready for Deployment': {
    text: 'Ready to fly: visa Issued, contract Signed, flight Booked. Counts against the vacancies.',
  },
  Deployed: {
    text: 'The worker has travelled. Counts against the vacancies and sets the candidate to Placed.',
  },
  'Rejected/Withdrawn': {
    text: 'The candidate withdrew or was rejected. Frees the vacancy again.',
  },
}

/** Document statuses, in the order the app lists them. */
export const docStatusHelp = {
  Missing: {
    text: 'Nothing recorded for this document type. It does not count towards readiness.',
  },
  Uploaded: {
    text: 'A file is on the candidate but has not been checked yet.',
  },
  'Under Review': {
    text: 'Someone on the team is checking the file.',
  },
  Verified: {
    text: 'Checked and accepted. Only Verified documents count towards readiness.',
  },
  Rejected: {
    text: 'Checked and refused. Upload a corrected file and set the status again.',
  },
  Expired: {
    text: 'Past its expiry date and no longer counts. Renew it and set it back to Verified.',
  },
}

/** Report names exactly as the server and the demo list them. */
export const reportHelp = {
  'Vacancies by country': {
    text: 'Total vacancies and what is still open, grouped by destination country.',
  },
  'Vacancies by job category': {
    text: 'Total vacancies and what is still open, grouped by job category.',
  },
  'Candidate distribution': {
    text: 'Candidates per job category, with how many are marked Available.',
  },
  'Surplus & shortages': {
    text: 'For each opening, the vacancies still open against the qualified available candidates.',
  },
  'Document readiness': {
    text: 'Each document type across all candidates: verified, in progress, and missing or with issues.',
  },
  'Recruitment pipeline': {
    text: 'How many applications sit in each stage for the filtered openings.',
  },
  'Successful deployments': {
    text: 'Deployed applications grouped by destination country.',
  },
  'Collections & outstanding': {
    text: 'The ten candidates with the largest outstanding balance, with the fee paid and still owed.',
  },
  'Recruitment expenses': {
    text: 'Expenses recorded, grouped by category. Voided expenses are left out.',
  },
  'Broker commissions': {
    text: 'Earned, paid and outstanding commission for every broker.',
  },
  'Recruitment profitability': {
    text: 'Per opening: payments received minus expenses minus commissions already paid.',
  },
}

/** Dashboard cards, keyed by the label shown on the card. */
export const kpiHelp = {
  'Total candidates': {
    text: 'Every candidate on file. The line underneath counts the ones whose availability is Available.',
  },
  'Active job openings': {
    text: 'Job orders with status Open or In Progress. The line underneath counts every order on file.',
  },
  'Available vacancies': {
    text: 'Remaining vacancies on the active openings, after everything in the allocation stages is subtracted.',
  },
  'In processing': {
    text: 'Applications at Employer Approved, Processing or Ready for Deployment.',
  },
  Deployments: {
    text: 'Applications at stage Deployed, meaning the worker has travelled.',
  },
  'Total collections': {
    text: 'Payments received, with voided payments left out. The line underneath counts them.',
  },
}

/** Role summaries taken from the live permission matrix in the API. */
export const roleHelp = {
  Administrator: help.roleAdmin,
  'Operations Officer': help.roleOperations,
  'Finance Officer': help.roleFinance,
  Recruiter: help.roleRecruiter,
}

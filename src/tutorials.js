/**
 * The Help & Tutorials page, as data. Every section has a stable id so the TOC,
 * search, deep links and the local "was this helpful?" memory can refer to it.
 *
 * Block types
 *   p        paragraph
 *   list     bullet list
 *   steps    numbered steps
 *   tip      green callout
 *   warning  amber callout
 *   link     "Go to this page" button (page = a route in permissions.js)
 *   defs     term / meaning pairs, used by the glossary
 *
 * `permission` on a section hides it in API mode when the signed-in role lacks
 * that view permission. Concepts, FAQ, roles and glossary have none, so they
 * stay visible to every user, as does everything in demo mode.
 */

export const TUTORIAL_GROUPS = [
  {
    id: 'getting-started',
    title: 'Getting started',
    intro: 'What this system does, the order work flows in, and how to move around it.',
    sections: [
      {
        id: 'what-is-irms',
        title: 'What IRMS is',
        blocks: [
          {t: 'p', text: 'IRMS is the International Recruitment Management System Safari Global staff use to place Kenyan workers with employers in Oman, Qatar, the UAE, Saudi Arabia, Kuwait and Bahrain.'},
          {t: 'p', text: 'It keeps the whole chain in one place: the employer and their job order, the candidate and their documents, matching and the pipeline, the visa, contract and flight, then the fees, commissions and expenses behind the placement.'},
          {t: 'tip', text: 'The sidebar only lists what your role can open. If a module is missing, ask an administrator rather than looking for a workaround.'},
        ],
      },
      {
        id: 'the-flow',
        title: 'The overall flow',
        blocks: [
          {t: 'p', text: 'Work moves in one direction. Each step feeds the next, so fixing something early saves work later.'},
          {
            t: 'steps',
            items: [
              'An employer signs an agreement — Foreign Employers.',
              'The employer sends a job order with vacancies, salary and requirements — Job Opportunities.',
              'A candidate is registered with their ID, phone, category, fee and documents — Candidates.',
              'Candidates are matched to the opening and ranked by match score — Applications & Matching.',
              'The chosen candidate moves through the pipeline, from Matched to Interview and Employer Approved.',
              'Documents are collected and verified, which raises document readiness.',
              'Visa, contract and flight are tracked on the deployment record.',
              'Ready for Deployment and Deployed finish the placement; the candidate becomes Placed.',
              'Fees are collected in Finance & Payments and broker commissions and costs are handled in Expenses & Commissions.',
            ],
          },
          {t: 'link', label: 'Open the Dashboard', page: 'dashboard'},
        ],
      },
      {
        id: 'navigation',
        title: 'Finding your way around',
        blocks: [
          {t: 'p', text: 'The sidebar is grouped into Overview, Recruitment, Operations, Management and Help. Collapse it with the arrow at the bottom; on a narrow window the menu button opens it as a drawer.'},
          {t: 'list', items: [
            'The search box at the top looks through candidates, job openings and employers. Arrow keys move through the results and Enter opens one.',
            'The bell lists notifications. “Mark all read” clears the count; a notification with “View” opens the record it talks about.',
            'The theme control switches between Light, Dark and System. The choice follows your account, and System follows the device.',
            'Your name at the top right opens Profile, Settings (when you have access) and Sign out.',
          ]},
          {t: 'tip', text: 'Small “?” icons sit next to figures and fields that have rules behind them. Hover or focus one to read it, and press Escape to dismiss.'},
        ],
      },
      {
        id: 'profile-password',
        title: 'Theme, profile and password',
        blocks: [
          {t: 'steps', items: [
            'Open Profile from your name menu.',
            'Change your name or phone number and save. The email on the account is fixed; ask an administrator if it is wrong.',
            'Pick a theme under Appearance. Light and Dark apply immediately; System follows the operating system.',
            'Choose a profile photo — JPG, PNG or WebP up to 2 MB.',
            'Use Change password to set a new one. At least 10 characters, with upper and lower case, a number and a symbol.',
          ]},
          {t: 'warning', text: 'Changing your password signs out your other sessions. If you were required to change a temporary password, the workspace opens only after you do.'},
        ],
      },
    ],
  },
  {
    id: 'guides',
    title: 'Step-by-step guides',
    intro: 'The tasks staff do most often, in the order they usually happen.',
    sections: [
      {
        id: 'add-employer-job',
        title: 'Add an employer and a job order',
        permission: 'employers.view',
        blocks: [
          {t: 'steps', items: [
            'Open Foreign Employers and choose Add employer.',
            'Fill in the company name, country, city, contact person, email and phone.',
            'Set the agreement status — Active once the contract is signed, Pending before that — and the agreement date.',
            'Save. Click the row to see the employer’s job orders and recruitment history.',
            'Open Job Opportunities and choose New opening.',
            'Pick the employer, category, destination country and city. Enter the total vacancies and monthly salary.',
            'Add the deadline, contract, benefits and the documents the employer requires, then save.',
          ]},
          {t: 'tip', text: 'The opening’s counters are not typed in: allocated and remaining vacancies come from the candidates in the allocation stages.'},
          {t: 'warning', text: 'In API mode, deleting an employer or opening is refused while applications, payments, expenses, commissions or deployments still point at it. Close the order instead. Demo mode deletes an opening together with its applications.'},
          {t: 'link', label: 'Open Job Opportunities', page: 'jobs'},
        ],
      },
      {
        id: 'register-candidate',
        title: 'Register a candidate and upload documents, photo and CV',
        permission: 'candidates.view',
        blocks: [
          {t: 'steps', items: [
            'Open Candidates and choose Register candidate.',
            'Capture the full name, gender, date of birth and national ID. The ID number must be unique and the error names the candidate who already has it.',
            'Add the phone in Kenyan format, for example +254 712 345 678, then the county, category and occupation.',
            'Record experience and qualifications; these feed the match score. Add preferred countries and categories.',
            'Set the referring broker if there is one, then save. The agreed fee is finance data, set by a Finance user on the candidate’s Financial Records tab.',
            'On the candidate’s page upload the photo (JPG, PNG or WebP up to 2 MB) and the CV (PDF, DOC or DOCX up to 8 MB).',
            'Open the Documents tab to upload each required document and set its status. PDF, JPG or PNG up to 8 MB.',
          ]},
          {t: 'tip', text: 'Only documents marked Verified count towards document readiness. A file that is only uploaded adds nothing yet.'},
          {t: 'link', label: 'Open Candidates', page: 'candidates'},
        ],
      },
      {
        id: 'match-candidates',
        title: 'Match candidates to a job',
        permission: 'applications.view',
        blocks: [
          {t: 'steps', items: [
            'Open Applications & Matching and choose the opening at the top.',
            'Check the five counters: total vacancies, allocated, remaining, qualified available and supply.',
            'Search by name, or tick “Include other categories” to widen the list. “Include unavailable” shows people already allocated or Placed.',
            'Read the match score and open the small chevron under it to see the points for each part.',
            'Choose Assign on a candidate. They start at the Matched stage, which does not use a vacancy.',
            'Use the stage menu in the Action column to move them on when the employer is interested.',
          ]},
          {t: 'tip', text: 'A high score is a hint, not a rule: the employer still approves the candidate, and that is the step that takes a vacancy.'},
          {t: 'link', label: 'Open Applications & Matching', page: 'applications'},
        ],
      },
      {
        id: 'pipeline',
        title: 'Move candidates through the pipeline',
        permission: 'applications.view',
        blocks: [
          {t: 'p', text: 'There are two ways to move a candidate, and both ask the server before anything changes.'},
          {t: 'list', items: [
            'Table — pick the stage from the dropdown in the Stage column.',
            'Kanban — drag the card into another column. The card shows a spinner while it waits, and flashes red if the server refuses.',
          ]},
          {t: 'warning', text: 'Employer Approved, Processing, Ready for Deployment and Deployed all use a vacancy, and a candidate can only be allocated to one opening at a time. A refused move explains itself in a toast.'},
          {t: 'tip', text: 'Moving back before Employer Approved frees the vacancy again, so a mistake early on costs nothing.'},
          {t: 'link', label: 'Open the pipeline', page: 'applications'},
        ],
      },
      {
        id: 'documents-matrix',
        title: 'Update document statuses from the matrix',
        permission: 'documents.view',
        blocks: [
          {t: 'steps', items: [
            'Open Documents to see every candidate against every configured document type.',
            'Use the search and the status filter to find gaps.',
            'Click a status chip to open that document.',
            'Upload or replace the file, set the status and, when it has one, the expiry date.',
            'Save. The readiness bar and the counters at the top update.',
          ]},
          {t: 'warning', text: 'A document set to Expired or Rejected stops counting towards readiness even if the file is still there.'},
          {t: 'link', label: 'Open Documents', page: 'documents'},
        ],
      },
      {
        id: 'deployments',
        title: 'Manage deployments',
        permission: 'deployments.view',
        blocks: [
          {t: 'steps', items: [
            'Move a candidate to Processing. A deployment record is created for them automatically.',
            'Open Deployments and edit the record.',
            'Set the visa as it progresses — Not Started, Applied, Issued or Rejected.',
            'Set the contract to Signed once it is signed, and the flight to Booked once it is booked.',
            'Enter the travel date. It cannot be earlier than the date the candidate applied.',
            'Set the status to Ready to Fly when the three are complete, then Deployed once the worker has travelled.',
          ]},
          {t: 'warning', text: 'Ready to Fly needs visa Issued, contract Signed and flight Booked. Deployed needs those three plus a travel date. Anything missing comes back as a message naming the gap.'},
          {t: 'tip', text: 'Deployed sets the candidate to Placed. Moving them back out of Deployed returns them to Available.'},
          {t: 'link', label: 'Open Deployments', page: 'deployments'},
        ],
      },
      {
        id: 'payments',
        title: 'Record a payment, print a receipt and void a mistake',
        permission: 'finance.view',
        blocks: [
          {t: 'steps', items: [
            'Open Finance & Payments and choose Record payment.',
            'Pick the candidate, the job opening the money belongs to, the fee type and the amount.',
            'Choose the method and enter the M-Pesa code, bank reference or receipt number, then the date.',
            'Save. The payment appears in the ledger and the candidate’s balance drops.',
            'Choose Receipt on the row and print it. The receipt uses the stored payment, your agency details and who recorded it.',
          ]},
          {t: 'warning', text: 'A payment is never edited or deleted. If it is wrong, void it with a reason: the row stays, the amount leaves every total, and the receipt shows it as voided.'},
          {t: 'p', text: 'A payment that would take the candidate past their agreed fee needs the Overpayment set to Yes and a user with finance edit rights. Otherwise the server refuses it and states the shortfall.'},
          {t: 'link', label: 'Open Finance & Payments', page: 'finance'},
        ],
      },
      {
        id: 'brokers',
        title: 'Manage brokers',
        permission: 'brokers.view',
        blocks: [
          {t: 'steps', items: [
            'Open Brokers & Referrals and choose Add broker.',
            'Capture the name, phone, county and status.',
            'Choose the commission type — Fixed, or Percentage of the candidate’s agreed fee — and the value. A percentage cannot exceed 100.',
            'Save, then click the row for referred candidates, placements, and how much has been earned, paid and is still outstanding.',
          ]},
          {t: 'tip', text: 'The broker’s terms are what the commission is calculated from later. Commission rules in Settings are reference only and are not applied.'},
          {t: 'link', label: 'Open Brokers & Referrals', page: 'brokers'},
        ],
      },
      {
        id: 'commissions',
        title: 'Record and pay broker commissions',
        permission: 'expenses.view',
        blocks: [
          {t: 'steps', items: [
            'Open Expenses & Commissions and switch to Commission Ledger.',
            'Choose Record commission: broker, candidate, job opening. Leave the amount blank to use the broker’s own terms.',
            'Approve the commission with the button on its row.',
            'Choose Pay, enter the amount and the payment details. The amount cannot exceed what is still owed.',
            'Use Payments to see every payment on that commission and to void one with a reason.',
          ]},
          {t: 'p', text: 'The status is worked out for you: Pending until approved, then Approved, Partially Paid once something has been paid, and Paid when the payments reach the amount.'},
          {t: 'warning', text: 'No payment can be recorded against a commission before it is approved, and voiding one recalculates the status immediately.'},
          {t: 'link', label: 'Open Expenses & Commissions', page: 'expenses'},
        ],
      },
      {
        id: 'expenses',
        title: 'Record expenses',
        permission: 'expenses.view',
        blocks: [
          {t: 'steps', items: [
            'Open Expenses & Commissions and choose Add expense.',
            'Pick the category — Medical, Attestation, Transport, Document Processing, Accommodation or Other — and describe what it was.',
            'Enter the amount and the date, and link the candidate or job opening when it belongs to one.',
            'Save. The expense shows in the ledger and in the running total.',
            'Correct a wrong expense with Edit while it is live. Once voided it stays in the ledger with its reason and stops counting.',
          ]},
          {t: 'warning', text: 'Voiding asks for a reason of at least three characters. It keeps the audit trail instead of removing the record.'},
          {t: 'link', label: 'Open Expenses & Commissions', page: 'expenses'},
        ],
      },
      {
        id: 'reports',
        title: 'Run reports and download CSV',
        permission: 'reports.view',
        blocks: [
          {t: 'steps', items: [
            'Open Reports & Analytics and choose a report from the list on the left.',
            'Narrow it with country, category and, where they apply, from and to dates.',
            'Read the chart and the table underneath. The table carries the exact figures.',
            'Choose Download CSV to save the rows for a spreadsheet.',
          ]},
          {t: 'p', text: 'Finance reports — collections, expenses, broker commissions and profitability — only appear for roles that can open Finance & Payments.'},
          {t: 'tip', text: 'Printing a report prints the table on white paper; the sidebar and filters stay off the page.'},
          {t: 'link', label: 'Open Reports & Analytics', page: 'reports'},
        ],
      },
      {
        id: 'users',
        title: 'Manage users, roles and permissions',
        permission: 'users.view',
        blocks: [
          {t: 'steps', items: [
            'Open Users & Permissions to see every account with its role, status and last sign-in.',
            'Add user: the temporary password is shown once, and the user must change it at first sign-in.',
            'Edit the name, email, phone or role; use the key to reset a password, and the shield to suspend or reactivate.',
            'Open the Roles & Permissions tab to grant or withdraw a module action. Save each role with the button under the grid.',
          ]},
          {t: 'warning', text: 'The Administrator role always holds every permission and cannot be edited down. Deleting a user soft-deletes the account so the history stays intact.'},
          {t: 'link', label: 'Open Users & Permissions', page: 'users'},
        ],
      },
      {
        id: 'search-notifications',
        title: 'Search and notifications',
        blocks: [
          {t: 'steps', items: [
            'Type at least two characters in the header search. Results group candidates, job openings and employers.',
            'Use the arrow keys to move and Enter to open one; Escape clears the box.',
            'Open the bell to read notifications. “Mark all read” clears the badge, and “View” jumps to the record.',
          ]},
          {t: 'tip', text: 'Search only returns categories your role can open, so nothing you are not allowed to see appears in the list.'},
        ],
      },
    ],
  },
  {
    id: 'concepts',
    title: 'Concepts',
    intro: 'The handful of rules that explain most of the numbers on the screen.',
    sections: [
      {
        id: 'vacancies',
        title: 'Vacancies versus allocation',
        blocks: [
          {t: 'p', text: 'A job order has a number of vacancies. A candidate only uses one of them from Employer Approved onwards. Matched, Applied, Shortlisted and Interview do not.'},
          {t: 'p', text: 'Remaining vacancies are the total minus every application in Employer Approved, Processing, Ready for Deployment and Deployed. The result never goes below zero.'},
          {t: 'p', text: 'A candidate can be allocated to one opening only. Two allocations at once are refused, and the message names the opening they are already on.'},
        ],
      },
      {
        id: 'match-score',
        title: 'The match score',
        blocks: [
          {t: 'p', text: 'The score is out of 100 and is made of six parts:'},
          {t: 'list', items: [
            'Category matches the opening — 40',
            'Experience — up to 20, full marks at 5 years',
            'Qualification recorded — 10',
            'Preferred country includes the destination — 8',
            'Preferred category includes this category — 7',
            'Documents — up to 15, from the verified share',
          ]},
          {t: 'p', text: 'The parts are added and capped at 100. “Qualified available” uses a score of 60 or more. Open the chevron under a score to see that candidate’s points.'},
        ],
      },
      {
        id: 'readiness',
        title: 'Document readiness',
        blocks: [
          {t: 'p', text: 'Readiness is the share of the configured document types that are Verified. With eight types configured and six verified, readiness is 75%.'},
          {t: 'p', text: 'The six statuses are Missing, Uploaded, Under Review, Verified, Rejected and Expired — only Verified counts. A rejected or expired file stays on record but adds nothing.'},
        ],
      },
      {
        id: 'stage-rules',
        title: 'Stage rules and refused moves',
        blocks: [
          {t: 'p', text: 'The server owns the rules, so a move is either accepted in full or refused with a reason. Nothing half-changes.'},
          {t: 'p', text: 'A move into Employer Approved or later is refused when either of these is true:'},
          {t: 'list', items: [
            'The opening has no remaining vacancy. The message says how many positions it has and that all are allocated.',
            'The candidate is already allocated to another opening. The message names that opening and its stage.',
          ]},
          {t: 'p', text: 'The same refusal appears as a 409 in the API. In the browser you see a toast and the stage control returns to where it was. Raise the vacancy count, move the other allocation back, or choose another candidate.'},
        ],
      },
      {
        id: 'placed',
        title: 'When a candidate is Placed',
        blocks: [
          {t: 'p', text: 'Reaching Deployed sets the candidate’s availability to Placed. Moving them out of Deployed sets it back to Available, unless another application of theirs is still Deployed.'},
          {t: 'p', text: 'Placed candidates stay out of the qualified pool and cannot be assigned to a new opening from Matching.'},
        ],
      },
      {
        id: 'commission-status',
        title: 'How a commission status is derived',
        blocks: [
          {t: 'p', text: 'Nobody types a commission status. It is calculated from approval and the payments behind the commission:'},
          {t: 'list', items: [
            'Pending — not approved yet',
            'Approved — approved, nothing paid',
            'Partially Paid — payments below the amount',
            'Paid — payments reach or pass the amount',
          ]},
          {t: 'p', text: 'Voiding a payment re-derives the status, so a commission can move back from Paid to Partially Paid.'},
        ],
      },
      {
        id: 'fees',
        title: 'Fees and outstanding balance',
        blocks: [
          {t: 'p', text: 'Each candidate has an agreed fee. Paid is the sum of their payments that are not voided, and the balance is the fee minus paid, never below zero.'},
          {t: 'p', text: 'Balances are worked out per candidate. One candidate’s overpayment never cancels another candidate’s debt, which is why the Finance totals cannot simply be netted off each other.'},
        ],
      },
    ],
  },
  {
    id: 'roles',
    title: 'Role guide',
    intro: 'What each role can open. The grid in Settings is the live source; demo mode shows every module to everyone.',
    sections: [
      {
        id: 'role-admin',
        title: 'Administrator',
        blocks: [
          {t: 'p', text: 'Everything: all thirteen modules and every action, including users, roles, reference lists and commission rules.'},
          {t: 'tip', text: 'This is the only role that can grant permissions to the others, and it cannot be edited down itself.'},
        ],
      },
      {
        id: 'role-operations',
        title: 'Operations Officer',
        blocks: [
          {t: 'p', text: 'The recruitment desk in full: job orders, employers, candidates, applications, deployments, documents and brokers, each with view, create, edit and delete.'},
          {t: 'p', text: 'Dashboard and reports are read-only. Finance, expenses, users and settings are not available.'},
        ],
      },
      {
        id: 'role-finance',
        title: 'Finance Officer',
        blocks: [
          {t: 'p', text: 'Finance & Payments and Expenses & Commissions in full, including overpayments, voids, approvals and commission payments.'},
          {t: 'p', text: 'Candidates, job orders, brokers, the dashboard and reports are read-only, so money can be checked against the work without changing it.'},
        ],
      },
      {
        id: 'role-recruiter',
        title: 'Recruiter',
        blocks: [
          {t: 'p', text: 'Candidates, applications and documents, with view, create and edit. Enough to register people, match them and keep their papers moving.'},
          {t: 'p', text: 'Dashboard, job orders and employers are read-only. Finance, expenses, deployments, brokers, reports, users and settings are not available.'},
        ],
      },
    ],
  },
  {
    id: 'faq',
    title: 'FAQ and troubleshooting',
    intro: 'The questions staff ask most, with the answer in their own words.',
    sections: [
      {
        id: 'faq-processing',
        title: 'Why can’t I move this candidate to Processing?',
        blocks: [
          {t: 'p', text: 'Processing is the first allocation stage that follows Employer Approved, and allocation stages use a vacancy. The move is refused when the opening has no remaining vacancy, or when the candidate is already allocated to another opening.'},
          {t: 'p', text: 'Open the opening’s counters: if remaining is zero, raise the vacancy count or move someone back to a pre-allocation stage. If the candidate is allocated elsewhere, finish or reverse that one first.'},
          {t: 'p', text: 'The refusal message repeats the exact reason, including the job title or the opening the candidate is already on.'},
        ],
      },
      {
        id: 'faq-missing-module',
        title: 'Why is a module missing from my menu?',
        blocks: [
          {t: 'p', text: 'The sidebar follows your role. A module you cannot view is hidden rather than shown and refused.'},
          {t: 'p', text: 'Ask an administrator to grant the module’s view permission in Settings → Roles & Permissions. Changes take effect the next time your session refreshes.'},
          {t: 'tip', text: 'In demo mode every module is visible, so a missing module there would be a different problem.'},
        ],
      },
      {
        id: 'faq-edit-payment',
        title: 'Why can’t I edit a payment?',
        blocks: [
          {t: 'p', text: 'Payments are deliberately immutable. A mistake is corrected by voiding it with a reason, which keeps the row, the amount and the audit trail.'},
          {t: 'p', text: 'A voided payment stops counting in collections, balances and reports, and its receipt prints as voided. Record a fresh payment for the correct amount.'},
        ],
      },
      {
        id: 'faq-account-locked',
        title: 'Why was my account locked?',
        blocks: [
          {t: 'p', text: 'Repeated wrong passwords lock the account for 15 minutes. Too many attempts in a short time also pause sign-in with “Too many login attempts”.'},
          {t: 'p', text: 'Wait for the lock to clear and sign in again, or ask an administrator to reset your password. A suspended account cannot sign in at all until it is reactivated.'},
        ],
      },
      {
        id: 'faq-session',
        title: 'My session expired',
        blocks: [
          {t: 'p', text: 'After 25 minutes of inactivity a warning appears; at 30 minutes you are signed out. Saved work is already on the server, so sign in again and carry on.'},
          {t: 'p', text: 'If the sign-in screen says your session expired, the server ended it first. That is normal after a long break or a password change elsewhere.'},
        ],
      },
      {
        id: 'faq-ready-to-fly',
        title: 'Why is Ready to Fly refusing my update?',
        blocks: [
          {t: 'p', text: 'Ready to Fly needs visa Issued, contract Signed and flight Booked. Deployed needs those three plus a travel date, and the travel date cannot be earlier than the application date.'},
          {t: 'p', text: 'The message lists exactly what is missing, so set those fields first and try again.'},
        ],
      },
    ],
  },
  {
    id: 'glossary',
    title: 'Glossary',
    intro: 'The words this workspace uses, in the sense it uses them.',
    sections: [
      {
        id: 'glossary-terms',
        title: 'Terms used in IRMS',
        blocks: [
          {t: 'defs', items: [
            ['Allocation', 'A candidate counted against an opening’s vacancies: Employer Approved, Processing, Ready for Deployment or Deployed.'],
            ['Attestation', 'Official certification of a document, usually by the destination country’s embassy or ministry.'],
            ['Broker', 'An agent who refers candidates and is paid a commission, fixed or a percentage of the agreed fee.'],
            ['Commission', 'What a broker earns from a placement. Approved before any money is paid, and its status is derived.'],
            ['Deployment', 'The record that tracks visa, contract, flight and travel date from Processing to Deployed.'],
            ['Document readiness', 'The percentage of configured document types that are Verified for a candidate.'],
            ['Expense', 'A recruitment cost such as medical, attestation, transport or accommodation. Voided rather than deleted.'],
            ['Job order', 'A foreign employer’s request for a number of workers in one category, with salary and requirements.'],
            ['Match score', 'A score out of 100 for how well a candidate fits an opening. A hint, not a decision.'],
            ['Medical', 'The medical examination and certificate a worker needs before travel.'],
            ['Outstanding', 'Agreed fee minus unvoided payments, per candidate and never below zero.'],
            ['Pipeline', 'The stages a candidate moves through, from Matched to Deployed or Rejected/Withdrawn.'],
            ['Placement', 'A completed deployment: the worker has travelled and the candidate is Placed.'],
            ['Placed', 'Candidate availability set automatically when an application reaches Deployed.'],
            ['Vacancy', 'One position on a job order. Used from Employer Approved onwards, never by a match alone.'],
            ['Void', 'Cancelling a payment or expense without deleting it, always with a reason.'],
          ]},
        ],
      },
    ],
  },
]

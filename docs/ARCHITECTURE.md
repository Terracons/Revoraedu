# Revora architecture

## Product and launch scope

Revora is a mobile-first study platform for Nigerian university students preparing for continuous assessment tests and semester exams. Start with one university, one department or shared course, and a few well-covered courses for the current semester. Support objective practice first and publish worked solutions and marking guides for theory and calculation questions.

## Product research

| Reference | Observed pattern | Revora design decision |
| --- | --- | --- |
| [Quizlet Learn](https://quizlet.com/features/learn) | Short adaptive sessions informed by earlier performance | Add a Review weak topics entry point once the student has enough answered questions |
| [Khan Academy dashboard](https://support.khanacademy.org/hc/en-us/articles/46935588089997-How-do-I-use-the-student-dashboard-in-Khan-Academy) | Learning queue, progress | Put today's tasks and course progress on the home screen |

These references describe product workflows. Revora uses its own layout, visual identity, content, and copy.

## Interface and navigation

| Route | Screen |
| --- | --- |
| /, /login, /onboarding | Explain the product, sign in, select university, department, level, semester, and registered courses, optionally set an exam date and study time |
| /dashboard | Continue last activity, today’s study tasks, My Courses, latest result |
| /courses/[slug] | Course overview, topic progress, past-question filters, study guides, and available mocks |
| /practice/[attemptId] | One question at a time, immediate feedback after answering, bookmark, and Explain this question |
| /library, /library/[slug] | Search textbooks and teacher notes by university, course, and topic. Open the reader and resume a chapter |
| /mocks | Mock catalog with duration, question count, subjects, and previous scores |
| /mocks/[attemptId] | Timer, question number grid, flag for review, save status, and submit confirmation |
| /results/[attemptId] | Score by topic, missed questions when released, approved explanations, and a weak-topic practice action |
| /study-plan | Weekly tasks with estimated study minutes, completion, and rescheduling |
| /admin | Draft, review, and publish guides, question imports, and mock configurations |

On desktop, put navigation in a left rail and today's plan beside the main course area. On mobile, use a bottom bar for Home, Courses, Library, Mocks, and Plan. Keep the timer and save status visible in the mock and place navigation controls within thumb reach. Use text plus color for answered, flagged, and unsaved states. Keep loading, empty, error, and reconnect states actionable. Test keyboard navigation, focus visibility, math legibility, and low-bandwidth use.

Dashboard reading order

    Continue studying
    Today’s plan
    My courses
    Recent results

## Reading-friendly palette

| Role | Color | Verified text contrast |
| --- | --- | --- |
| Page and reading background | Warm paper #FAF8F2 | 13.77:1 with primary text |
| Primary text | Dark slate #1E293B | 13.77:1 on warm paper |
| Secondary text | Slate #526070 | 6.05:1 on warm paper |
| Primary action | Deep teal #0F6257 | 7.23:1 with white labels |

Use teal for links, selected tabs, and primary actions. Keep reading surfaces quiet. Give students adjustable text size and comfortable line spacing. Pair status colors with labels and icons. These combinations were chosen for readability during long study sessions. Core text pairs exceed the WCAG AA 4.5:1 threshold for normal text. Check focus outlines and every interaction state during implementation. [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## Textbooks and teacher notes

- Make the Library available from the main navigation and surface matching resources inside each course. Filter by university, course code, semester, topic, and resource type. Each resource shows title, author or publisher, edition, chapter list, and file size where applicable.
- Publish Revora's teacher-reviewed notes as searchable, phone-friendly web chapters with worked examples, diagrams, and links to related questions. List approved textbooks as web chapters or accessible downloads where the rights permit. Link to a publisher's official page when Revora has permission only to reference a title. Mark permissions for hosting, downloading, and AI use independently, and store the source and edition.
- Let students bookmark a chapter and resume where they stopped. Serve text first, compress diagrams, and show download size before any transfer. Add explicit offline downloads for permitted chapters after testing on entry-level Android devices. Use object storage and a CDN for library files. Keep restricted objects private and issue short-lived links after checking access.
- Connect results to specific reading. A student who misses questions on simultaneous equations can open the linked teacher note, read a worked example, and try five related questions. Put that same activity in the weekly study plan.
- Map notes and chapters to the course outline used by the pilot university. Tag past papers by academic session, semester, and assessment type (CA test or final exam) where known. Pilot with students on small screens and intermittent data. Measure how easily they find their course code, resume reading, and complete linked practice. [GSMA Nigeria digital economy report](https://www.gsma.com/about-us/regions/sub-saharan-africa/wp-content/uploads/2024/05/NigeriaDigitalEconomy_R3_Web.pdf)

## Application stack

Use one Next.js App Router application on Node.js, with JavaScript (.js/.jsx), PostgreSQL, SQL migrations, a managed auth provider such as Supabase Auth. A pooled PostgreSQL connection works for Vercel previews and keeps the app portable to a VPS. Use object storage for question diagrams and approved textbook files. Keep app records keyed by internal IDs and map authenticated provider identities to them so a hosting move does not require changing the user identity system.

    Browser -> Next.js pages and Route Handlers -> PostgreSQL
                     |-> managed authentication
                     |-> object storage for diagrams and textbooks

Public pages can be pre-rendered. Authenticated pages fetch private data in Server Components with private, uncached responses. Use Client Components for answers, timer, navigation, and connection state. Route Handlers handle autosave and submission. Server Components call shared server modules directly. Validate all incoming payloads with runtime schemas. Limit the initial JavaScript bundle.

    app/              Pages, layouts, and API handlers
    components/       Shared UI and feature components
    lib/server/       Auth, queries, exam scoring, and AI adapter
    lib/validation/   Request schemas
    db/migrations/    Versioned SQL
    scripts/          Seeds and question import tooling

## Data and publishing

| Records | Purpose |
| --- | --- |
| users, enrollments | Auth identity mapping, role and course offering access |
| universities, departments, courses, course_offerings, topics | Catalog scoped by university, with offerings by academic session, semester, and level |
| question_versions, options, answer_keys | Versioned content with protected scoring keys, source, year and review status |
| study_guides | Published sections by course and topic |$
| library_resources, library_chapters, reading_progress | Editions, access and download permissions, course-outline mapping, and each student’s last reading position |
| mock_versions, mock_sections | Duration, scoring rules, and question selection configuration |
| attempts, attempt_items, attempt_answers | Owner, locked question versions and order, deadline, revisions and final result |
| topic_progress, study_plans, study_tasks | Progress summaries and weekly task recommendations |
| admin_audit | Publishing changes |

Index topic/year filters and student attempt history. Enforce unique enrollment and answer-per-attempt-item constraints, plus foreign keys tying submitted choices to the specific question version. Store timestamps in UTC and show them in the student's locale. Import questions as drafts and validate required metadata, duplicate entries, options, and answer keys. Track permission to publish source content. Review corrections and publish a new version so in-progress exams keep their original questions and scoring rules.

A course code can mean different things at different universities. Scope course codes to the university and attach past papers to the correct offering. Allow a shared course to serve multiple departments. Label shared textbooks separately from campus-specific lecture notes and past papers so students can see which material matches their class.

For theory and calculation questions, let students try the problem, then compare their work with a reviewed marking guide. Score objective questions automatically and report theory questions as self-reviewed. Keep the two statuses clear in results.

## Practice, mocks, and study plan

| Operation | Server behavior |
| --- | --- |
| POST /api/attempts | Authorize course access, create or resume the attempt, freeze question versions and order, return server time and deadline |
| GET /api/attempts/[id] | Check ownership and return questions and last acknowledged answers |
| PATCH /api/attempts/[id]/answers | Validate choices and attempt state, save only changes, deduplicate retries, reject stale edits, return acknowledged revision |
| POST /api/attempts/[id]/submit | Finalize transactionally, grade once, return the same result on retry |

The server checks the deadline on every save. The timer recalculates from the deadline on refresh. A local, attempt-scoped draft can survive a refresh and sync before the deadline, while the UI distinguishes pending changes from acknowledged answers. At expiry, grade the last acknowledged answers even if the browser is closed. Use a scheduled sweep plus on-access finalization, and lock each attempt during updates and grading so saves and submissions cannot race. Manual submission before expiry may include pending answers in the same transaction. Wait for the server response before showing a successful submission. Never return mock answer keys before review opens, including through the practice endpoints. Keep published mock-only material out of practice.

For a weekly plan, use upcoming CA and exam dates, available time, and recent incorrect answers grouped by topic. Give new students a balanced plan. Give students with enough practice a mix of guide reading, targeted questions, and mock review. Store completed tasks so updates to the plan preserve progress.

## Vercel testing and production launch

1. Local development uses a development database and seeded demo accounts, a few reviewed questions, and a mock. Test from sign-in through results using the seeded mock and reviewed explanations.
2. Connect the Git repository to Vercel and create Preview deployments from pull requests. Give previews their own database, auth configuration, and redirect URLs. Protect the preview and use sample data. Vercel Hobby is for eligible personal or non-commercial use. Choose a suitable paid plan if the project use requires it. [Vercel environments](https://vercel.com/docs/deployments/environments) and [Vercel plan terms](https://vercel.com/legal/terms)
3. Launch on your own domain using Vercel Production or a Node.js VPS. For a VPS, run the same app behind an HTTPS reverse proxy, run migrations once per release, use a supervised Node.js process, and keep encrypted backups off-server. Keep managed Postgres or restore into a VPS-hosted database and rehearse the restore and rollback before changing DNS. Configure the final auth callback URL. [Next.js self-hosting guide](https://nextjs.org/docs/app/guides/self-hosting)
4. Before onboarding real students, review content permissions and applicable student privacy requirements, including rules for minors where relevant, set retention and deletion procedures, and verify that every private endpoint enforces ownership or admin role. [Nigeria Data Protection Act](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf)

## Capacity and launch gates

Treat 2,500 concurrent exam sessions as an acceptance test on the intended production setup. A 4 GB VPS is a pilot candidate. Vercel Preview verifies functionality and gives teammates a URL to test. Capacity depends on the production plan, database and test results.

Model 2,500 simultaneous sessions with student think time. At one save per student per 30 seconds, plan for roughly 83 saves per second on average. Load-test login and start bursts, 250 submissions per second for a ten-second finish window, and a tighter finish spike if the product schedules a common deadline. Batch changed answers, stagger autosave timing, and keep transactions short. Run the test against isolated staging with production-equivalent infrastructure and seeded accounts. Track p95 save and submit latency, server errors, DB connection use, and lock waits. Initial targets are p95 saves below 750 ms, p95 submissions below 2 seconds, under 0.5% unexpected errors, and zero lost acknowledged answers or duplicate results. Exercise reconnect, timeout, expired attempts, replayed requests, and database restore. If capacity falls short, identify the bottleneck and retest after tuning or sizing up. [Grafana k6 API load testing](https://grafana.com/docs/k6/latest/testing-guides/api-load-testing/)

## Build order

1. Auth, course enrollment, dashboard, and one complete practice flow with a linked teacher note.
2. Admin publishing, timed mocks, saved attempts, and scored results.
3. Searchable Library with teacher notes and permitted textbooks, plus the weekly study plan.
4. Protected preview pilot, production-equivalent load test, then custom-domain launch.

## AI study companion

The server calls DeepSeek through OpenRouter when a signed-in student requests a study-guide summary, a worked example, or an explanation of a released answer. Requests contain the course material and, for answer review, the selected option. The API key stays on the server.

Configure OPENROUTER_API_KEY in the local .env.local file or the hosting environment. OPENROUTER_MODEL optionally overrides deepseek/deepseek-v3.2. Restart the server after changing its environment. Requests are limited to ten per student and 500 across the app per UTC day. Provider attempts count toward the limit. Scoring and study notes work independently of the provider.
